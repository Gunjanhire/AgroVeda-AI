import React from 'react';
import { useLanguage } from '../context/LanguageContext';

interface BrandLogoProps {
  variant?: 'light' | 'dark' | 'hero';
  size?: 'sm' | 'md' | 'lg';
  showTagline?: boolean;
  subtitle?: string;
  className?: string;
}

/**
 * AgroVeda AI brand emblem + wordmark.
 * Supports light surfaces (#F7F5EF/white), dark surfaces (#153226/#315B3B),
 * and hero glass surfaces (vibrant #C5EF45 lime mark + crisp white wordmark).
 */
export const BrandMark: React.FC<{
  variant?: 'light' | 'dark' | 'hero';
  size?: 'sm' | 'md' | 'lg';
}> = ({ variant = 'light', size = 'md' }) => {
  const boxSize =
    size === 'sm' ? 'w-8 h-8 rounded-lg' : size === 'lg' ? 'w-11 h-11 rounded-xl' : 'w-9 h-9 rounded-xl';
  const iconSize = size === 'sm' ? 'w-4 h-4' : size === 'lg' ? 'w-6 h-6' : 'w-5 h-5';

  const bgClass =
    variant === 'hero'
      ? 'bg-[#C5EF45] shadow-sm'
      : variant === 'dark'
        ? 'bg-[#C5EF45] border border-[#C5EF45]/40'
        : 'bg-[#315B3B] border border-[#315B3B] shadow-xs';

  const strokePrimary = variant === 'light' ? '#F7F5EF' : '#153226';
  const strokeAccent = variant === 'light' ? '#C5EF45' : '#315B3B';

  return (
    <span className={`${boxSize} ${bgClass} inline-flex items-center justify-center shrink-0`}>
      <svg
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={iconSize}
        aria-hidden="true"
      >
        {/* Stylized agricultural leaf & horizon */}
        <path
          d="M7 22C7 13.7 13.4 7.5 23.5 7C23.5 16.5 17.5 22.8 9.2 22.8"
          stroke={strokePrimary}
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Central vein / AI signal spine */}
        <path
          d="M7 25C11.2 20.5 15.6 15.8 20.5 11.5"
          stroke={strokeAccent}
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        {/* Precision AI telemetry node */}
        <circle cx="22.5" cy="9.5" r="2.5" fill="#E8412C" />
      </svg>
    </span>
  );
};

export const BrandLogo: React.FC<BrandLogoProps> = ({
  variant = 'light',
  size = 'md',
  showTagline = false,
  subtitle,
  className = '',
}) => {
  const titleSize =
    size === 'sm' ? 'text-base' : size === 'lg' ? 'text-2xl' : 'text-lg sm:text-xl';
  const primaryTextColor = variant === 'light' ? 'text-[#153226] dark:text-[#F7F5EF]' : 'text-white';
  const aiAccentColor =
    variant === 'hero'
      ? 'text-[#C5EF45]'
      : variant === 'dark'
        ? 'text-[#C5EF45]'
        : 'text-[#315B3B] dark:text-[#C5EF45]';
  const { t } = useLanguage();
  const subTextColor = variant === 'light' ? 'text-[#5B6777] dark:text-[#9CAF88]' : 'text-white/70';

  const resolvedSubtitle = subtitle ?? (showTagline ? t.brand.tagline : undefined);

  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <BrandMark variant={variant} size={size} />
      <span className="flex flex-col leading-tight">
        <span className={`font-extrabold tracking-tight whitespace-nowrap ${titleSize} ${primaryTextColor}`}>
          AgroVeda <span className={aiAccentColor}>AI</span>
        </span>
        {resolvedSubtitle && (
          <span className={`text-[10px] font-semibold tracking-wider uppercase ${subTextColor} mt-0.5 whitespace-nowrap`}>
            {resolvedSubtitle}
          </span>
        )}
      </span>
    </span>
  );
};
