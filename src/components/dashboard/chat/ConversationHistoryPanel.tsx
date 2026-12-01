import React, { useState } from 'react';
import {
  MessageSquarePlus,
  MessageSquare,
  Trash2,
  X,
  Clock,
  Eraser,
} from 'lucide-react';
import { ChatConversation } from '../../../services/aiChatService';

interface ConversationHistoryPanelProps {
  conversations: ChatConversation[];
  activeConversationId: string | null;
  hasActiveMessages: boolean;
  isSending: boolean;
  onNewChat: () => void;
  onSelectConversation: (conversationId: string) => void;
  onDeleteConversation: (conversationId: string) => void;
  onClearActiveConversation: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

function formatShortDate(iso: string): string {
  try {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return '';
    const now = new Date();
    const isSameDay =
      date.getFullYear() === now.getFullYear() &&
      date.getMonth() === now.getMonth() &&
      date.getDate() === now.getDate();

    if (isSameDay) {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }
    return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
  } catch {
    return '';
  }
}

export const ConversationHistoryPanel: React.FC<ConversationHistoryPanelProps> = ({
  conversations,
  activeConversationId,
  hasActiveMessages,
  isSending,
  onNewChat,
  onSelectConversation,
  onDeleteConversation,
  onClearActiveConversation,
  mobileOpen,
  onCloseMobile,
}) => {
  const [confirmingClear, setConfirmingClear] = useState(false);

  const handleConfirmClear = () => {
    setConfirmingClear(false);
    onClearActiveConversation();
  };

  const panelBody = (
    <div className="flex flex-col h-full bg-white dark:bg-[#142B20] border border-[#9CAF88]/30 rounded-2xl overflow-hidden">
      {/* Header + New Chat */}
      <div className="p-4 border-b border-[#9CAF88]/25 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-[0.14em] text-[#315B3B] dark:text-[#C5EF45]">
            Conversations
          </span>
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close conversation history"
            className="lg:hidden p-1.5 rounded-lg text-[#5B6777] dark:text-[#D5E0D6] hover:bg-[#F7F5EF] dark:hover:bg-[#0B1913] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            setConfirmingClear(false);
            onNewChat();
            onCloseMobile();
          }}
          disabled={isSending}
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#153226] hover:bg-[#315B3B] dark:bg-[#C5EF45] dark:hover:bg-[#D2F65A] text-white dark:text-[#153226] text-xs font-bold transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
        >
          <MessageSquarePlus className="w-4 h-4" aria-hidden="true" />
          <span>New Chat</span>
        </button>
      </div>

      {/* Previous Conversations List */}
      <div className="flex-1 overflow-y-auto p-3 space-y-1.5 min-h-[180px]">
        <div className="px-2 pb-1 text-[11px] font-semibold uppercase tracking-wider text-[#5B6777] dark:text-[#9CAF88]">
          Previous Conversations
        </div>

        {conversations.length === 0 ? (
          <div className="px-3 py-6 text-center rounded-xl bg-[#F7F5EF]/70 dark:bg-[#0B1913]/60 border border-dashed border-[#9CAF88]/30">
            <MessageSquare
              className="w-5 h-5 mx-auto text-[#9CAF88] mb-1.5"
              aria-hidden="true"
            />
            <p className="text-xs font-medium text-[#5B6777] dark:text-[#D5E0D6]/75">
              No saved chats yet
            </p>
            <p className="text-[11px] text-[#5B6777]/80 dark:text-[#D5E0D6]/55 mt-0.5">
              Start by asking a farming question.
            </p>
          </div>
        ) : (
          conversations.map((conv) => {
            const isActive = conv.id === activeConversationId;
            return (
              <div
                key={conv.id}
                className={`group flex items-start gap-2 rounded-xl px-3 py-2.5 transition-colors border ${
                  isActive
                    ? 'bg-[#F7F5EF] dark:bg-[#0B1913] border-[#315B3B]/35 dark:border-[#C5EF45]/40'
                    : 'bg-transparent border-transparent hover:bg-[#F7F5EF]/70 dark:hover:bg-[#0B1913]/50'
                }`}
              >
                <button
                  type="button"
                  disabled={isSending}
                  onClick={() => {
                    setConfirmingClear(false);
                    onSelectConversation(conv.id);
                    onCloseMobile();
                  }}
                  className="flex-1 min-w-0 text-left cursor-pointer disabled:cursor-not-allowed"
                >
                  <p
                    className={`text-xs font-semibold truncate ${
                      isActive
                        ? 'text-[#153226] dark:text-[#C5EF45]'
                        : 'text-[#1F2D24] dark:text-[#E5ECE6]'
                    }`}
                  >
                    {conv.title}
                  </p>
                  <div className="flex items-center gap-2 mt-1 text-[11px] text-[#5B6777] dark:text-[#D5E0D6]/65">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3 h-3" aria-hidden="true" />
                      {formatShortDate(conv.updatedAt)}
                    </span>
                    <span>·</span>
                    <span>
                      {conv.messages.length}{' '}
                      {conv.messages.length === 1 ? 'msg' : 'msgs'}
                    </span>
                  </div>
                </button>

                <button
                  type="button"
                  disabled={isSending}
                  onClick={() => onDeleteConversation(conv.id)}
                  aria-label={`Delete conversation ${conv.title}`}
                  title="Delete conversation"
                  className="p-1 rounded-lg text-[#5B6777] hover:text-[#E8412C] hover:bg-[#E8412C]/10 opacity-75 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 transition-all cursor-pointer disabled:opacity-30"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })
        )}
      </div>

      {/* Clear Active Conversation Footer */}
      {hasActiveMessages && (
        <div className="p-3 border-t border-[#9CAF88]/25 bg-[#F7F5EF]/60 dark:bg-[#0B1913]/60">
          {confirmingClear ? (
            <div className="space-y-2">
              <p className="text-[11px] font-semibold text-[#153226] dark:text-[#F7F5EF]">
                Clear all messages in this chat?
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleConfirmClear}
                  className="flex-1 px-2.5 py-1.5 rounded-lg bg-[#E8412C] hover:bg-[#cf3522] text-white text-[11px] font-bold transition-colors cursor-pointer"
                >
                  Yes, Clear
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmingClear(false)}
                  className="flex-1 px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#142B20] border border-[#9CAF88]/35 text-[#153226] dark:text-[#F7F5EF] text-[11px] font-semibold transition-colors cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              disabled={isSending}
              onClick={() => setConfirmingClear(true)}
              className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-[#E8412C]/30 text-[#E8412C] hover:bg-[#E8412C]/10 text-xs font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              <Eraser className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Clear Conversation</span>
            </button>
          )}
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside
        aria-label="Conversation history"
        className="hidden lg:block w-72 shrink-0 h-full"
      >
        {panelBody}
      </aside>

      {/* Mobile / Tablet slide-over drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label="Conversation history"
        >
          <div
            className="fixed inset-0 bg-[#0B1913]/55 backdrop-blur-xs"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 w-80 max-w-[85vw] h-full p-3">
            {panelBody}
          </div>
        </div>
      )}
    </>
  );
};
