import React, { useState } from 'react';
import {
  Copy,
  Check,
  RotateCcw,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';
import { BrandMark } from '../../BrandLogo';
import { ChatMessage } from '../../../services/aiChatService';
import { MarkdownRenderer } from './MarkdownRenderer';

interface ChatMessageBubbleProps {
  message: ChatMessage;
  userName: string;
  userAvatarUrl: string | null;
  isSending: boolean;
  canRegenerate: boolean;
  onRegenerate: (messageId: string) => void;
  onRetryError: (messageId: string, prompt: string) => void;
}

function formatMessageTime(iso: string): string {
  try {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return '';
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch {
    return '';
  }
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'F';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export const ChatMessageBubble: React.FC<ChatMessageBubbleProps> = ({
  message,
  userName,
  userAvatarUrl,
  isSending,
  canRegenerate,
  onRegenerate,
  onRetryError,
}) => {
  const [copied, setCopied] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);

  const isUser = message.role === 'user';
  const timeLabel = formatMessageTime(message.timestamp);

  const handleCopy = async () => {
    const textToCopy = message.error ? message.error : message.content;
    if (!textToCopy) return;
    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable
    }
  };

  if (isUser) {
    return (
      <div className="flex items-end justify-end gap-2.5 sm:gap-3">
        <div className="max-w-[85%] sm:max-w-[75%] flex flex-col items-end">
          <div className="rounded-2xl rounded-br-md bg-[#153226] dark:bg-[#234C37] text-[#F7F5EF] px-4 py-3 shadow-xs border border-[#9CAF88]/20">
            <p className="text-sm leading-relaxed whitespace-pre-wrap break-words">
              {message.content}
            </p>
          </div>
          {timeLabel && (
            <span className="mt-1 text-[11px] text-[#5B6777] dark:text-[#D5E0D6]/60 px-1">
              {timeLabel}
            </span>
          )}
        </div>

        {/* Farmer Avatar */}
        <div
          className="w-8 h-8 sm:w-9 sm:h-9 rounded-full overflow-hidden shrink-0 border border-[#9CAF88]/40 bg-[#9CAF88]/25 flex items-center justify-center text-[#153226] dark:text-[#F7F5EF] text-xs font-bold select-none"
          title={userName}
        >
          {userAvatarUrl && !avatarFailed ? (
            <img
              src={userAvatarUrl}
              alt={userName}
              onError={() => setAvatarFailed(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <span>{getInitials(userName)}</span>
          )}
        </div>
      </div>
    );
  }

  // Assistant error message bubble
  if (message.error) {
    return (
      <div className="flex items-start justify-start gap-2.5 sm:gap-3">
        <div className="shrink-0 mt-0.5" aria-hidden="true">
          <BrandMark variant="light" size="sm" />
        </div>

        <div className="max-w-[88%] sm:max-w-[78%] flex flex-col items-start">
          <div className="rounded-2xl rounded-tl-md bg-[#E8412C]/8 dark:bg-[#E8412C]/14 border border-[#E8412C]/35 px-4 py-3.5 text-[#153226] dark:text-[#F7F5EF]">
            <div className="flex items-start gap-2.5">
              <AlertCircle
                className="w-4 h-4 text-[#E8412C] shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div className="space-y-2">
                <p className="text-sm font-medium leading-relaxed text-[#7F1D14] dark:text-[#FFD6D0]">
                  {message.error}
                </p>
                {message.retryPrompt && (
                  <button
                    type="button"
                    disabled={isSending}
                    onClick={() => onRetryError(message.id, message.retryPrompt!)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#E8412C] hover:bg-[#cf3522] text-white text-xs font-bold transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Try Again</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {timeLabel && (
            <span className="mt-1 text-[11px] text-[#5B6777] dark:text-[#D5E0D6]/60 px-1">
              AgroVeda AI · {timeLabel}
            </span>
          )}
        </div>
      </div>
    );
  }

  // Standard Assistant Markdown response bubble
  return (
    <div className="flex items-start justify-start gap-2.5 sm:gap-3">
      <div className="shrink-0 mt-0.5" title="AgroVeda AI">
        <BrandMark variant="light" size="sm" />
      </div>

      <div className="max-w-[90%] sm:max-w-[82%] min-w-0 flex flex-col items-start">
        <div className="w-full rounded-2xl rounded-tl-md bg-white dark:bg-[#142B20] border border-[#9CAF88]/30 px-4 py-3.5 sm:px-5 sm:py-4 shadow-xs">
          <div className="flex items-center justify-between gap-2 mb-2 pb-2 border-b border-[#9CAF88]/20">
            <span className="text-xs font-bold text-[#153226] dark:text-[#C5EF45]">
              AgroVeda AI
            </span>
            {timeLabel && (
              <span className="text-[11px] text-[#5B6777] dark:text-[#D5E0D6]/60">
                {timeLabel}
              </span>
            )}
          </div>

          <MarkdownRenderer content={message.content} />
        </div>

        {/* Message Actions */}
        <div className="mt-1.5 flex flex-wrap items-center gap-1.5 px-1">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold text-[#5B6777] dark:text-[#D5E0D6]/75 hover:text-[#153226] dark:hover:text-white hover:bg-[#9CAF88]/15 transition-colors cursor-pointer"
            title="Copy response"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#315B3B] dark:text-[#C5EF45]" />
                <span className="text-[#315B3B] dark:text-[#C5EF45]">Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy</span>
              </>
            )}
          </button>

          {canRegenerate && (
            <button
              type="button"
              disabled={isSending}
              onClick={() => onRegenerate(message.id)}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold text-[#5B6777] dark:text-[#D5E0D6]/75 hover:text-[#153226] dark:hover:text-white hover:bg-[#9CAF88]/15 transition-colors disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
              title="Regenerate response"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Regenerate</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
