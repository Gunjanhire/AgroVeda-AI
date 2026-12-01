import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Bot,
  ArrowRight,
  Send,
  History,
  MessageSquarePlus,
  ChevronDown,
  ChevronUp,
  Sprout,
  FlaskConical,
  Bug,
  TrendingUp,
  CalendarDays,
  Layers,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useSoil } from '../../context/SoilContext';
import { useWeather } from '../../context/WeatherContext';
import { useLocationContext } from '../../context/LocationContext';
import { useLanguage } from '../../context/LanguageContext';
import { DashboardTab } from './Sidebar';
import { BrandMark } from '../BrandLogo';
import {
  ChatConversation,
  ChatMessage,
  FarmAssistantContextSnapshot,
  createClientId,
  deriveConversationTitle,
  loadUserConversations,
  saveUserConversations,
  sendChatMessage,
} from '../../services/aiChatService';
import { ConnectedFarmContextPanel } from './chat/ConnectedFarmContextPanel';
import { ConversationHistoryPanel } from './chat/ConversationHistoryPanel';
import { ChatMessageBubble } from './chat/ChatMessageBubble';

interface AiAssistantSectionProps {
  mode?: 'overview' | 'full';
  initialQuery?: string;
  onLaunchFullAssistant?: (query: string) => void;
  onSelectTab?: (tab: DashboardTab) => void;
}

const SUGGESTED_QUESTIONS: { text: string; icon: React.ElementType; category: string }[] = [
  {
    text: 'Which crops are suitable for my soil?',
    icon: Sprout,
    category: 'Crop Selection',
  },
  {
    text: 'How can I improve my soil fertility?',
    icon: Layers,
    category: 'Soil Health',
  },
  {
    text: 'What fertilizers should I use for my crop?',
    icon: FlaskConical,
    category: 'Nutrition',
  },
  {
    text: 'How can I identify plant diseases?',
    icon: Bug,
    category: 'Crop Protection',
  },
  {
    text: 'How can I improve my crop yield?',
    icon: TrendingUp,
    category: 'Yield Growth',
  },
  {
    text: 'What farming activities should I do this season?',
    icon: CalendarDays,
    category: 'Seasonal Guide',
  },
];

export const AiAssistantSection: React.FC<AiAssistantSectionProps> = ({
  mode = 'overview',
  initialQuery = '',
  onLaunchFullAssistant,
  onSelectTab,
}) => {
  const { user, profile, farmDetails } = useAuth();
  const { latestSoilTest } = useSoil();
  const { weather } = useWeather();
  const { activeLocation } = useLocationContext();
  const { t } = useLanguage();
  const ai = t.dashboard.aiAssistant;

  // Overview quick-launch input state
  const [overviewQuery, setOverviewQuery] = useState(initialQuery);

  // Full chatbot state (strictly isolated per authenticated user.id)
  const [conversations, setConversations] = useState<ChatConversation[]>(() =>
    loadUserConversations(user?.id)
  );
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [mobileHistoryOpen, setMobileHistoryOpen] = useState(false);
  const [showContextInChat, setShowContextInChat] = useState(false);

  const inFlightRef = useRef(false);
  const abortControllerRef = useRef<AbortController | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const lastConsumedInitialQueryRef = useRef<string>('');
  const activeUserIdRef = useRef<string | null>(user?.id ?? null);

  // Prepared structured context snapshot for future context-aware backend integration.
  // NOTE: Current FastAPI POST /api/chat accepts strictly { "message": string }.
  const farmContextSnapshot: FarmAssistantContextSnapshot = useMemo(
    () => ({
      farmerName: profile?.full_name?.trim() || null,
      farmLocation:
        farmDetails && (farmDetails.village || farmDetails.district || farmDetails.state)
          ? [farmDetails.village, farmDetails.district, farmDetails.state]
              .filter(Boolean)
              .join(', ')
          : activeLocation?.displayName || null,
      landAreaAcres:
        farmDetails && typeof farmDetails.land_area === 'number' && farmDetails.land_area > 0
          ? farmDetails.land_area
          : null,
      soilType: farmDetails?.soil_type?.trim() || null,
      irrigationMethod: farmDetails?.irrigation_method?.trim() || null,
      currentCrops: farmDetails?.current_crops?.trim() || null,
      weather: weather
        ? {
            temperatureC: weather.current.temperature,
            humidityPercent: weather.current.humidity,
            locationName: weather.location.shortName,
          }
        : null,
      latestSoilTest: latestSoilTest
        ? {
            sampleLabel: latestSoilTest.sample_label,
            testDate: latestSoilTest.test_date,
            nitrogen: latestSoilTest.nitrogen,
            phosphorus: latestSoilTest.phosphorus,
            potassium: latestSoilTest.potassium,
            soilPh: latestSoilTest.soil_ph,
            healthScore: latestSoilTest.health_score,
          }
        : null,
    }),
    [profile, farmDetails, activeLocation, weather, latestSoilTest]
  );

  // Keep reference to context snapshot ready for future backend enhancement
  void farmContextSnapshot;

  const farmerDisplayName =
    profile?.full_name?.trim() ||
    (typeof user?.user_metadata?.full_name === 'string'
      ? user.user_metadata.full_name.trim()
      : '') ||
    'Farmer';

  const farmerAvatarUrl =
    profile?.avatar_url ||
    (typeof user?.user_metadata?.avatar_url === 'string'
      ? user.user_metadata.avatar_url
      : null);

  // Reload and isolate conversation state whenever authenticated user changes
  useEffect(() => {
    const nextUserId = user?.id ?? null;
    if (activeUserIdRef.current !== nextUserId) {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
        abortControllerRef.current = null;
      }
      inFlightRef.current = false;
      setIsSending(false);
      activeUserIdRef.current = nextUserId;
      setConversations(loadUserConversations(nextUserId));
      setActiveConversationId(null);
      setDraft('');
      setShowContextInChat(false);
      lastConsumedInitialQueryRef.current = '';
    }
  }, [user?.id]);

  // Abort in-flight request if component unmounts
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  // Persist user's conversations cleanly under their own user_id
  const updateConversations = useCallback(
    (updater: (prev: ChatConversation[]) => ChatConversation[]) => {
      setConversations((prev) => {
        const next = updater(prev);
        if (user?.id) {
          saveUserConversations(user.id, next);
        }
        return next;
      });
    },
    [user?.id]
  );

  const activeConversation = useMemo(
    () => conversations.find((c) => c.id === activeConversationId) ?? null,
    [conversations, activeConversationId]
  );

  const activeMessages = activeConversation?.messages ?? [];
  const isChatActive = activeMessages.length > 0;

  // Auto-scroll to latest message or typing indicator
  useEffect(() => {
    if (mode !== 'full' || !isChatActive) return;
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [mode, isChatActive, activeMessages.length, isSending]);

  // Auto-resize multiline textarea smoothly
  const adjustTextareaHeight = useCallback(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 150)}px`;
  }, []);

  useEffect(() => {
    adjustTextareaHeight();
  }, [draft, adjustTextareaHeight]);

  const executePrompt = useCallback(
    async (
      rawText: string,
      options?: {
        targetConversationId?: string | null;
        replaceAssistantMessageId?: string;
        skipUserBubble?: boolean;
      }
    ) => {
      const cleaned = rawText.trim();
      if (!cleaned || inFlightRef.current) return;

      inFlightRef.current = true;
      setIsSending(true);

      const nowIso = new Date().toISOString();
      const ownerId = user?.id || 'session';
      let convId = options?.targetConversationId ?? activeConversationId;

      if (!convId) {
        convId = createClientId('conv');
        const newConv: ChatConversation = {
          id: convId,
          userId: ownerId,
          title: deriveConversationTitle(cleaned),
          messages: [],
          createdAt: nowIso,
          updatedAt: nowIso,
        };
        updateConversations((prev) => [newConv, ...prev]);
        setActiveConversationId(convId);
      }

      const resolvedConvId = convId;

      if (options?.replaceAssistantMessageId) {
        updateConversations((prev) =>
          prev.map((c) =>
            c.id === resolvedConvId
              ? {
                  ...c,
                  messages: c.messages.filter(
                    (m) => m.id !== options.replaceAssistantMessageId
                  ),
                  updatedAt: nowIso,
                }
              : c
          )
        );
      }

      if (!options?.skipUserBubble) {
        const userMsg: ChatMessage = {
          id: createClientId('msg'),
          role: 'user',
          content: cleaned,
          timestamp: nowIso,
        };
        updateConversations((prev) =>
          prev
            .map((c) =>
              c.id === resolvedConvId
                ? {
                    ...c,
                    title:
                      c.messages.length === 0 ? deriveConversationTitle(cleaned) : c.title,
                    messages: [...c.messages, userMsg],
                    updatedAt: nowIso,
                  }
                : c
            )
            .sort(
              (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
            )
        );
      }

      const controller = new AbortController();
      abortControllerRef.current = controller;

      const result = await sendChatMessage(cleaned, controller.signal);

      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
      }

      inFlightRef.current = false;
      setIsSending(false);

      // Ignore stale result if user logged out or switched account mid-request
      if (activeUserIdRef.current !== (user?.id ?? null)) {
        return;
      }

      if (!result.ok && result.code === 'CANCELLED') {
        return;
      }

      const responseTime = new Date().toISOString();
      const assistantMsg: ChatMessage = result.ok
        ? {
            id: createClientId('msg'),
            role: 'assistant',
            content: result.response,
            model: result.model ?? undefined,
            timestamp: responseTime,
          }
        : {
            id: createClientId('msg'),
            role: 'assistant',
            content: '',
            error: result.userMessage,
            errorCode: result.code,
            retryPrompt: cleaned,
            timestamp: responseTime,
          };

      updateConversations((prev) =>
        prev.map((c) =>
          c.id === resolvedConvId
            ? {
                ...c,
                messages: [...c.messages, assistantMsg],
                updatedAt: responseTime,
              }
            : c
        )
      );
    },
    [activeConversationId, updateConversations, user?.id]
  );

  // Auto-submit an initial query launched from Dashboard Overview (guarded against duplicate calls)
  useEffect(() => {
    if (mode !== 'full') return;
    const trimmedInitial = initialQuery.trim();
    if (!trimmedInitial) return;
    if (lastConsumedInitialQueryRef.current === trimmedInitial) return;

    lastConsumedInitialQueryRef.current = trimmedInitial;
    executePrompt(trimmedInitial, { targetConversationId: null });
  }, [mode, initialQuery, executePrompt]);

  const handleOverviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = overviewQuery.trim();
    if (!cleaned) return;

    if (onLaunchFullAssistant) {
      onLaunchFullAssistant(cleaned);
      setOverviewQuery('');
    }
  };

  const handleChatSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const cleaned = draft.trim();
    if (!cleaned || isSending) return;
    setDraft('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
    executePrompt(cleaned);
  };

  const handleTextareaKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleChatSubmit();
    }
  };

  const handleSuggestedClick = (questionText: string) => {
    if (isSending) return;
    executePrompt(questionText);
  };

  const handleNewChat = () => {
    if (isSending) return;
    setActiveConversationId(null);
    setDraft('');
    setShowContextInChat(false);
    setTimeout(() => textareaRef.current?.focus(), 50);
  };

  const handleDeleteConversation = (conversationId: string) => {
    if (isSending) return;
    updateConversations((prev) => prev.filter((c) => c.id !== conversationId));
    if (activeConversationId === conversationId) {
      setActiveConversationId(null);
      setShowContextInChat(false);
    }
  };

  const handleClearActiveConversation = () => {
    if (isSending || !activeConversationId) return;
    updateConversations((prev) => prev.filter((c) => c.id !== activeConversationId));
    setActiveConversationId(null);
    setShowContextInChat(false);
  };

  const handleRegenerate = (assistantMessageId: string) => {
    if (isSending || !activeConversation) return;
    const msgIdx = activeConversation.messages.findIndex((m) => m.id === assistantMessageId);
    if (msgIdx <= 0) return;

    // Locate the preceding farmer message
    let promptText = '';
    for (let i = msgIdx - 1; i >= 0; i -= 1) {
      if (activeConversation.messages[i].role === 'user') {
        promptText = activeConversation.messages[i].content;
        break;
      }
    }
    if (!promptText) return;

    executePrompt(promptText, {
      targetConversationId: activeConversation.id,
      replaceAssistantMessageId: assistantMessageId,
      skipUserBubble: true,
    });
  };

  const handleRetryError = (errorMessageId: string, prompt: string) => {
    if (isSending || !activeConversation) return;
    executePrompt(prompt, {
      targetConversationId: activeConversation.id,
      replaceAssistantMessageId: errorMessageId,
      skipUserBubble: true,
    });
  };

  // Preserve Overview Dashboard Banner untouched
  if (mode === 'overview') {
    return (
      <section
        aria-label="AI Farming Assistant"
        className="relative overflow-hidden rounded-3xl bg-[#315B3B] text-white p-6 sm:p-8 lg:p-10 shadow-[0_20px_44px_-16px_rgba(21,50,38,0.32)] border border-[#9CAF88]/25"
      >
        <div
          aria-hidden="true"
          className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-[#C5EF45]/10 blur-3xl pointer-events-none"
        />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-7">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#C5EF45] mb-2.5">
              <Bot className="w-4 h-4" aria-hidden="true" />
              <span>{ai.badge}</span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight leading-snug">
              {ai.title}
            </h2>

            <p className="text-sm sm:text-base text-[#F7F5EF]/85 mt-1.5 leading-relaxed">
              {ai.subtitle}
            </p>
          </div>

          <form
            onSubmit={handleOverviewSubmit}
            className="w-full lg:max-w-xl flex flex-col sm:flex-row items-stretch sm:items-center gap-3"
          >
            <input
              type="text"
              value={overviewQuery}
              onChange={(e) => setOverviewQuery(e.target.value)}
              placeholder={ai.placeholder}
              aria-label={ai.placeholder}
              className="flex-1 px-4 py-3.5 rounded-2xl bg-white/12 border border-white/25 text-white placeholder-white/70 text-sm focus:outline-hidden focus:ring-2 focus:ring-[#C5EF45] focus:bg-white/16 transition-all"
            />

            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-[#C5EF45] hover:bg-[#D2F65A] text-[#153226] text-sm font-extrabold tracking-tight shadow-[0_0_24px_rgba(197,239,69,0.4)] hover:-translate-y-0.5 transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>{ai.askBtn}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </form>
        </div>
      </section>
    );
  }

  // Full AgroVeda AI Assistant Chatbot Workspace
  return (
    <div className="flex flex-col gap-5">
      {/* Preserved Forest Green Hero Section */}
      <section
        aria-label="AgroVeda AI Assistant Header"
        className="relative overflow-hidden rounded-3xl bg-[#153226] bg-linear-to-r from-[#153226] via-[#224632] to-[#315B3B] text-white px-6 py-5 sm:px-8 sm:py-6 shadow-sm border border-[#9CAF88]/25"
      >
        <div
          aria-hidden="true"
          className="absolute -top-20 -right-16 w-64 h-64 rounded-full bg-[#C5EF45]/10 blur-3xl pointer-events-none"
        />

        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#C5EF45] mb-1.5">
              <Bot className="w-4 h-4" aria-hidden="true" />
              <span>AgroVeda AI Assistant</span>
            </div>
            <h2 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-white tracking-tight leading-snug">
              Your Smart Farming Companion
            </h2>
            <p className="text-xs sm:text-sm lg:text-base text-[#F7F5EF]/85 mt-1 max-w-2xl leading-relaxed">
              Get intelligent agricultural guidance powered by AgroVeda AI.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setMobileHistoryOpen(true)}
              className="lg:hidden inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/12 hover:bg-white/20 border border-white/20 text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              <History className="w-4 h-4" aria-hidden="true" />
              <span>Chats ({conversations.length})</span>
            </button>

            {isChatActive && (
              <>
                <button
                  type="button"
                  onClick={() => setShowContextInChat((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/12 hover:bg-white/20 border border-white/20 text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  <span>Farm Context</span>
                  {showContextInChat ? (
                    <ChevronUp className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5" />
                  )}
                </button>

                <button
                  type="button"
                  disabled={isSending}
                  onClick={handleNewChat}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#C5EF45] hover:bg-[#D2F65A] text-[#153226] text-xs font-extrabold transition-colors disabled:opacity-50 cursor-pointer"
                >
                  <MessageSquarePlus className="w-4 h-4" aria-hidden="true" />
                  <span>New Chat</span>
                </button>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Main 2-Column Conversational Workspace */}
      <div className="flex flex-col lg:flex-row gap-5 lg:h-[calc(100vh-250px)] lg:min-h-[600px] lg:max-h-[820px]">
        {/* Left Conversation History Panel */}
        <ConversationHistoryPanel
          conversations={conversations}
          activeConversationId={activeConversationId}
          hasActiveMessages={isChatActive}
          isSending={isSending}
          onNewChat={handleNewChat}
          onSelectConversation={(id) => {
            setActiveConversationId(id);
            setShowContextInChat(false);
          }}
          onDeleteConversation={handleDeleteConversation}
          onClearActiveConversation={handleClearActiveConversation}
          mobileOpen={mobileHistoryOpen}
          onCloseMobile={() => setMobileHistoryOpen(false)}
        />

        {/* Right Primary Chat Container */}
        <div className="flex-1 min-w-0 flex flex-col rounded-2xl bg-[#F7F5EF] dark:bg-[#0B1913] border border-[#9CAF88]/30 overflow-hidden shadow-xs min-h-[540px] lg:min-h-0">
          {/* Expandable Connected Farm Context Drawer during Active Chat */}
          {isChatActive && showContextInChat && (
            <div className="p-4 border-b border-[#9CAF88]/25 bg-[#F7F5EF] dark:bg-[#0E2018]">
              <ConnectedFarmContextPanel onSelectTab={onSelectTab} compact />
            </div>
          )}

          {/* Scrollable Body: Welcome Screen OR Active Chat Messages */}
          <div className="flex-1 overflow-y-auto px-4 py-5 sm:px-6 sm:py-6">
            {!isChatActive ? (
              <div className="max-w-3xl mx-auto space-y-6">
                {/* AgroVeda AI Assistant Welcome Identity */}
                <div className="rounded-2xl bg-white dark:bg-[#142B20] border border-[#9CAF88]/30 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center gap-4">
                  <div className="shrink-0">
                    <BrandMark variant="light" size="lg" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-lg sm:text-xl font-extrabold text-[#153226] dark:text-white tracking-tight">
                      Welcome to AgroVeda AI
                    </h3>
                    <p className="text-xs sm:text-sm text-[#5B6777] dark:text-[#D5E0D6]/80 mt-1 leading-relaxed">
                      Ask practical questions about crop selection, soil fertility, fertilizer
                      schedules, pest and disease management, irrigation planning, or seasonal
                      farming activities.
                    </p>
                  </div>
                </div>

                {/* Suggested Agricultural Questions */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between px-0.5">
                    <h4 className="text-xs font-bold uppercase tracking-[0.14em] text-[#315B3B] dark:text-[#C5EF45]">
                      Suggested Agricultural Questions
                    </h4>
                    <span className="text-[11px] text-[#5B6777] dark:text-[#D5E0D6]/65">
                      Click any question to ask
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {SUGGESTED_QUESTIONS.map((item) => {
                      const Icon = item.icon;
                      return (
                        <button
                          key={item.text}
                          type="button"
                          disabled={isSending}
                          onClick={() => handleSuggestedClick(item.text)}
                          className="group text-left p-4 rounded-2xl bg-white dark:bg-[#142B20] hover:bg-[#153226] dark:hover:bg-[#1E3B2C] border border-[#9CAF88]/30 hover:border-[#153226] dark:hover:border-[#C5EF45]/40 transition-all duration-200 flex items-start gap-3 shadow-2xs disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                        >
                          <div className="w-9 h-9 rounded-xl bg-[#9CAF88]/20 group-hover:bg-[#C5EF45]/20 text-[#315B3B] dark:text-[#C5EF45] group-hover:text-[#C5EF45] flex items-center justify-center shrink-0 transition-colors">
                            <Icon className="w-4 h-4" aria-hidden="true" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <span className="block text-[10px] font-bold uppercase tracking-wider text-[#5B6777] dark:text-[#9CAF88] group-hover:text-[#C5EF45]/90 mb-0.5 transition-colors">
                              {item.category}
                            </span>
                            <span className="block text-xs sm:text-sm font-semibold text-[#153226] dark:text-[#F7F5EF] group-hover:text-white leading-snug transition-colors">
                              {item.text}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Connected Farm Context */}
                <ConnectedFarmContextPanel onSelectTab={onSelectTab} />
              </div>
            ) : (
              <div className="max-w-3xl mx-auto space-y-5">
                {activeMessages.map((msg, idx) => {
                  const isAssistant = msg.role === 'assistant';
                  const hasPrecedingUserMessage =
                    isAssistant &&
                    activeMessages.slice(0, idx).some((m) => m.role === 'user');

                  return (
                    <ChatMessageBubble
                      key={msg.id}
                      message={msg}
                      userName={farmerDisplayName}
                      userAvatarUrl={farmerAvatarUrl}
                      isSending={isSending}
                      canRegenerate={isAssistant && !msg.error && hasPrecedingUserMessage}
                      onRegenerate={handleRegenerate}
                      onRetryError={handleRetryError}
                    />
                  );
                })}

                {/* Typing Indicator while waiting for FastAPI / Gemini */}
                {isSending && (
                  <div
                    className="flex items-start justify-start gap-2.5 sm:gap-3"
                    role="status"
                    aria-live="polite"
                  >
                    <div className="shrink-0 mt-0.5" aria-hidden="true">
                      <BrandMark variant="light" size="sm" />
                    </div>
                    <div className="rounded-2xl rounded-tl-md bg-white dark:bg-[#142B20] border border-[#9CAF88]/30 px-4 py-3.5 shadow-xs">
                      <div className="flex items-center gap-2.5">
                        <span className="text-xs font-semibold text-[#315B3B] dark:text-[#C5EF45]">
                          AgroVeda AI is thinking
                        </span>
                        <span className="inline-flex items-center gap-1" aria-hidden="true">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#315B3B] dark:bg-[#C5EF45] animate-bounce [animation-delay:-0.25s]" />
                          <span className="w-1.5 h-1.5 rounded-full bg-[#315B3B] dark:bg-[#C5EF45] animate-bounce [animation-delay:-0.12s]" />
                          <span className="w-1.5 h-1.5 rounded-full bg-[#315B3B] dark:bg-[#C5EF45] animate-bounce" />
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>
            )}
          </div>

          {/* Sticky Bottom Chat Input Area */}
          <div className="sticky bottom-0 z-10 bg-white dark:bg-[#142B20] border-t border-[#9CAF88]/30 px-4 py-3.5 sm:px-6">
            <form
              onSubmit={handleChatSubmit}
              className="max-w-3xl mx-auto flex items-end gap-2.5 sm:gap-3"
            >
              <div className="flex-1 min-w-0">
                <label htmlFor="agroveda-chat-input" className="sr-only">
                  Ask AgroVeda AI a farming question
                </label>
                <textarea
                  id="agroveda-chat-input"
                  ref={textareaRef}
                  rows={1}
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={handleTextareaKeyDown}
                  disabled={isSending}
                  placeholder="Ask about crops, soil fertility, fertilizers, pests, or seasonal planning..."
                  className="w-full resize-none rounded-2xl bg-[#F7F5EF] dark:bg-[#0B1913] border border-[#9CAF88]/40 focus:border-[#315B3B] dark:focus:border-[#C5EF45] focus:outline-hidden focus:ring-2 focus:ring-[#9CAF88]/35 px-4 py-3 text-sm text-[#153226] dark:text-[#F7F5EF] placeholder-[#5B6777]/75 dark:placeholder-[#D5E0D6]/50 leading-relaxed max-h-[150px] overflow-y-auto disabled:opacity-65 transition-all"
                />
              </div>

              <button
                type="submit"
                disabled={isSending || draft.trim().length === 0}
                aria-label="Send message"
                className="inline-flex items-center justify-center gap-2 px-4 sm:px-5 py-3 rounded-2xl bg-[#153226] hover:bg-[#315B3B] dark:bg-[#C5EF45] dark:hover:bg-[#D2F65A] text-white dark:text-[#153226] text-sm font-bold shadow-xs transition-all disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer shrink-0 h-[46px]"
              >
                <Send className="w-4 h-4" aria-hidden="true" />
                <span className="hidden sm:inline">Send</span>
              </button>
            </form>

            <div className="max-w-3xl mx-auto mt-1.5 flex items-center justify-between text-[11px] text-[#5B6777] dark:text-[#D5E0D6]/60 px-1">
              <span>Press Enter to send · Shift + Enter for a new line</span>
              <span className="hidden sm:inline">
                Guidance is advisory; verify local agronomy guidelines
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
