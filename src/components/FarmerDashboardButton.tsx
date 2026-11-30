import React from 'react';
import { Sprout, ArrowUpRight } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

interface FarmerDashboardButtonProps {
  onClick?: () => void;
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  className?: string;
}

/**
 * Primary AgroVeda AI entry point button for the Farmer Dashboard.
 * Features high-contrast lime green (#C5EF45) surface, dark forest (#153226) typography,
 * sprout agriculture icon, subtle ambient green glow, and lift animation on hover.
 */
export const FarmerDashboardButton: React.FC<FarmerDashboardButtonProps> = ({
  onClick,
  size = 'md',
  fullWidth = false,
  className = '',
}) => {
  const { t } = useLanguage();
  const sizeClasses =
    size === 'sm'
      ? 'px-4 py-2 text-xs gap-1.5'
      : size === 'lg'
        ? 'px-7 py-3.5 text-base gap-2.5'
        : 'px-6 py-3 text-sm gap-2';

  const iconSize = size === 'sm' ? 'w-3.5 h-3.5' : size === 'lg' ? 'w-5 h-5' : 'w-4 h-4';

  return (
    <a
      href="#dashboard"
      onClick={(e) => {
        if (onClick) {
          e.preventDefault();
          onClick();
        }
      }}
      className={`group relative inline-flex items-center justify-center rounded-full bg-[#C5EF45] hover:bg-[#D2F65A] text-[#153226] font-extrabold tracking-tight whitespace-nowrap shrink-0 cursor-pointer select-none border border-[#B2DE2F] shadow-[0_0_24px_rgba(197,239,69,0.42),0_8px_20px_-4px_rgba(21,50,38,0.28)] hover:shadow-[0_0_34px_rgba(197,239,69,0.72),0_12px_26px_-4px_rgba(21,50,38,0.34)] hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C5EF45] ${sizeClasses} ${
        fullWidth ? 'w-full' : ''
      } ${className}`}
    >
      <Sprout className={`${iconSize} text-[#153226] shrink-0`} aria-hidden="true" />
      <span>{t.brand.farmerDashboard}</span>
      <ArrowUpRight
        className={`${iconSize} text-[#153226] shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5`}
        aria-hidden="true"
      />
    </a>
  );
};
