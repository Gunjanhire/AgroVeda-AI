import React, { useEffect, useRef, useState } from 'react';
import {
  LayoutDashboard,
  Wheat,
  Sprout,
  ScanSearch,
  FlaskConical,
  CloudSun,
  Lightbulb,
  Bot,
  User,
  Settings,
  LogOut,
  Home,
  X,
  ChevronLeft,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { BrandMark } from '../BrandLogo';

export type DashboardTab =
  | 'Overview'
  | 'My Farm'
  | 'Crop Recommendation'
  | 'Disease Detection'
  | 'Soil Analysis'
  | 'Weather Intelligence'
  | 'Farm Insights'
  | 'AI Assistant'
  | 'My Profile'
  | 'Settings';

interface SidebarProps {
  activeTab: DashboardTab;
  onSelectTab: (tab: DashboardTab) => void;
  onNavigateHome: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
}

export const SIDEBAR_MENU_ITEMS: { name: DashboardTab; icon: React.ElementType }[] = [
  { name: 'Overview', icon: LayoutDashboard },
  { name: 'My Farm', icon: Wheat },
  { name: 'Crop Recommendation', icon: Sprout },
  { name: 'Disease Detection', icon: ScanSearch },
  { name: 'Soil Analysis', icon: FlaskConical },
  { name: 'Weather Intelligence', icon: CloudSun },
  { name: 'Farm Insights', icon: Lightbulb },
  { name: 'AI Assistant', icon: Bot },
  { name: 'My Profile', icon: User },
  { name: 'Settings', icon: Settings },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onSelectTab,
  onNavigateHome,
  mobileOpen,
  onCloseMobile,
  collapsed,
  onToggleCollapse,
}) => {
  const { signOut } = useAuth();
  const { t } = useLanguage();
  const [tooltipLabel, setTooltipLabel] = useState<string | null>(null);
  const tooltipRef = useRef<HTMLDivElement | null>(null);

  // Prevent background page scroll when mobile drawer is open & allow Escape to close
  useEffect(() => {
    if (!mobileOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCloseMobile();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [mobileOpen, onCloseMobile]);

  // Clear floating collapsed tooltip whenever sidebar expands
  useEffect(() => {
    if (!collapsed) {
      setTooltipLabel(null);
    }
  }, [collapsed]);

  const showCollapsedTooltip = (label: string, target: HTMLElement) => {
    if (!collapsed) return;
    const rect = target.getBoundingClientRect();
    const centerY = Math.round(rect.top + rect.height / 2);
    setTooltipLabel(label);
    requestAnimationFrame(() => {
      if (tooltipRef.current) {
        tooltipRef.current.style.top = `${centerY}px`;
      }
    });
  };

  const hideCollapsedTooltip = () => {
    setTooltipLabel(null);
  };

  return (
    <>
      {/* Mobile Semi-Transparent Blurred Backdrop */}
      {mobileOpen && (
        <div
          onClick={onCloseMobile}
          aria-hidden="true"
          data-testid="sidebar-mobile-backdrop"
          className="fixed inset-0 bg-[#153226]/55 z-40 lg:hidden backdrop-blur-sm transition-opacity duration-300"
        />
      )}

      {/* Fixed Translucent Frosted-Glass Forest-Green Sidebar */}
      <aside
        aria-label="Farmer Dashboard Navigation"
        data-collapsed={collapsed ? 'true' : 'false'}
        className={`fixed top-0 left-0 z-50 h-screen w-64 ${
          collapsed ? 'lg:w-[80px]' : 'lg:w-64'
        } bg-[rgba(49,91,59,0.78)] backdrop-blur-[18px] text-white flex flex-col justify-between transition-[transform,width] duration-300 ease-in-out border-r border-white/15 shadow-[8px_0_32px_rgba(13,32,24,0.18)] ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Dedicated Desktop Collapse / Expand Toggle Button near Top */}
        <button
          type="button"
          onClick={onToggleCollapse}
          aria-label={collapsed ? t.dashboard.sidebar.expand : t.dashboard.sidebar.collapse}
          aria-expanded={!collapsed}
          title={collapsed ? t.dashboard.sidebar.expand : t.dashboard.sidebar.collapse}
          data-testid="sidebar-collapse-toggle"
          className="hidden lg:inline-flex items-center justify-center absolute -right-3.5 top-6 z-20 w-7 h-7 rounded-full bg-[#315B3B]/95 hover:bg-[#C5EF45] text-white hover:text-[#153226] backdrop-blur-md border border-white/25 shadow-[0_4px_14px_rgba(13,32,24,0.28)] transition-all duration-300 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C5EF45]"
        >
          <ChevronLeft
            className={`w-4 h-4 transition-[transform,rotate] duration-300 ${
              collapsed ? 'rotate-180' : 'rotate-0'
            }`}
            aria-hidden="true"
          />
        </button>

        {/* Brand Header */}
        <div
          className={`px-4 py-4 border-b border-white/15 flex items-center bg-[#153226]/20 transition-all duration-300 ${
            collapsed ? 'justify-between lg:justify-center lg:px-2' : 'justify-between gap-2'
          }`}
        >
          <button
            type="button"
            onClick={() => {
              onNavigateHome();
              onCloseMobile();
            }}
            onMouseEnter={(e) => showCollapsedTooltip('AgroVeda AI — Home', e.currentTarget)}
            onMouseLeave={hideCollapsedTooltip}
            onFocus={(e) => showCollapsedTooltip('AgroVeda AI — Home', e.currentTarget)}
            onBlur={hideCollapsedTooltip}
            aria-label="Return to AgroVeda AI Homepage"
            title={collapsed ? 'AgroVeda AI' : 'Return to AgroVeda AI Homepage'}
            className={`flex items-center text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C5EF45] rounded-xl transition-all duration-300 ${
              collapsed ? 'lg:justify-center' : 'gap-2.5 min-w-0'
            }`}
          >
            <BrandMark variant="dark" size="sm" />
            <span
              className={`flex flex-col leading-tight overflow-hidden transition-all duration-300 ${
                collapsed ? 'lg:w-0 lg:opacity-0 lg:pointer-events-none' : 'w-auto opacity-100'
              }`}
            >
              <span className="font-extrabold tracking-tight whitespace-nowrap text-base text-white">
                AgroVeda <span className="text-[#C5EF45]">AI</span>
              </span>
              <span className="text-[10px] font-semibold tracking-wider uppercase text-white/75 mt-0.5 whitespace-nowrap">
                {t.brand.tagline}
              </span>
            </span>
          </button>

          <button
            type="button"
            onClick={onCloseMobile}
            className="p-1.5 rounded-lg text-white/85 hover:text-white hover:bg-white/15 lg:hidden cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C5EF45]"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Independent Scrollable Navigation Links */}
        <nav
          aria-label="Dashboard Modules"
          onScroll={hideCollapsedTooltip}
          className="flex-1 px-3 py-4 space-y-1.5 overflow-y-auto overflow-x-hidden"
        >
          {SIDEBAR_MENU_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.name;
            const label = t.dashboard.tabs[item.name];
            return (
              <button
                key={item.name}
                type="button"
                onClick={() => {
                  onSelectTab(item.name);
                  onCloseMobile();
                }}
                onMouseEnter={(e) => showCollapsedTooltip(label, e.currentTarget)}
                onMouseLeave={hideCollapsedTooltip}
                onFocus={(e) => showCollapsedTooltip(label, e.currentTarget)}
                onBlur={hideCollapsedTooltip}
                aria-current={isActive ? 'page' : undefined}
                aria-label={label}
                title={collapsed ? label : undefined}
                className={`group relative w-full flex items-center rounded-xl text-sm transition-all duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C5EF45] ${
                  collapsed
                    ? 'gap-3 px-3.5 py-2.5 lg:w-11 lg:h-11 lg:mx-auto lg:px-0 lg:py-0 lg:justify-center'
                    : 'gap-3 px-3.5 py-2.5 justify-start text-left'
                } ${
                  isActive
                    ? 'bg-[#9CAF88]/30 text-white font-bold border border-[#C5EF45]/45 shadow-[0_4px_16px_rgba(13,32,24,0.18)]'
                    : 'text-white/90 font-medium border border-transparent hover:text-white hover:bg-white/12 hover:border-white/15'
                }`}
              >
                {/* Subtle Lime Accent Indicator on Active Item */}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className={`rounded-full bg-[#C5EF45] shrink-0 transition-all duration-200 ${
                      collapsed
                        ? 'w-1 h-4 lg:absolute lg:left-0 lg:top-1/2 lg:-translate-y-1/2 lg:w-1 lg:h-5'
                        : 'w-1 h-4'
                    }`}
                  />
                )}

                <Icon
                  className={`w-[18px] h-[18px] shrink-0 transition-colors duration-200 ${
                    isActive
                      ? 'text-[#C5EF45]'
                      : 'text-[#C5EF45]/85 group-hover:text-[#C5EF45]'
                  }`}
                  aria-hidden="true"
                />

                <span
                  className={`truncate transition-opacity duration-200 ${
                    collapsed ? 'lg:sr-only' : ''
                  }`}
                >
                  {label}
                </span>
              </button>
            );
          })}
        </nav>

        {/* Bottom Actions: Homepage & Logout */}
        <div className="p-3 border-t border-white/15 space-y-1.5 bg-[#153226]/28">
          <button
            type="button"
            onClick={() => {
              onNavigateHome();
              onCloseMobile();
            }}
            onMouseEnter={(e) => showCollapsedTooltip(t.dashboard.sidebar.backToHome, e.currentTarget)}
            onMouseLeave={hideCollapsedTooltip}
            onFocus={(e) => showCollapsedTooltip(t.dashboard.sidebar.backToHome, e.currentTarget)}
            onBlur={hideCollapsedTooltip}
            aria-label={t.dashboard.sidebar.backToHome}
            title={collapsed ? t.dashboard.sidebar.backToHome : undefined}
            className={`w-full flex items-center text-xs font-semibold text-white/90 hover:text-white hover:bg-white/12 border border-transparent hover:border-white/15 rounded-xl transition-all duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C5EF45] ${
              collapsed
                ? 'gap-2.5 px-3.5 py-2.5 lg:w-11 lg:h-11 lg:mx-auto lg:px-0 lg:py-0 lg:justify-center'
                : 'gap-2.5 px-3.5 py-2.5'
            }`}
          >
            <Home className="w-4 h-4 text-[#C5EF45]/90 shrink-0" aria-hidden="true" />
            <span className={`truncate ${collapsed ? 'lg:sr-only' : ''}`}>
              {t.dashboard.sidebar.backToHome}
            </span>
          </button>

          <button
            type="button"
            onClick={async () => {
              onCloseMobile();
              await signOut();
              onNavigateHome();
            }}
            onMouseEnter={(e) => showCollapsedTooltip(t.dashboard.sidebar.logout, e.currentTarget)}
            onMouseLeave={hideCollapsedTooltip}
            onFocus={(e) => showCollapsedTooltip(t.dashboard.sidebar.logout, e.currentTarget)}
            onBlur={hideCollapsedTooltip}
            aria-label={t.dashboard.sidebar.logout}
            title={collapsed ? t.dashboard.sidebar.logout : undefined}
            className={`w-full flex items-center text-xs font-bold text-[#F7F5EF] bg-[#E8412C]/88 hover:bg-[#E8412C] border border-white/15 rounded-xl shadow-xs transition-all duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C5EF45] ${
              collapsed
                ? 'gap-2.5 px-3.5 py-2.5 lg:w-11 lg:h-11 lg:mx-auto lg:px-0 lg:py-0 lg:justify-center'
                : 'gap-2.5 px-3.5 py-2.5'
            }`}
          >
            <LogOut className="w-4 h-4 text-white shrink-0" aria-hidden="true" />
            <span className={collapsed ? 'lg:sr-only' : ''}>{t.dashboard.sidebar.logout}</span>
          </button>
        </div>

        {/* Unclipped Floating Glass Tooltip for Collapsed Desktop Mode */}
        {collapsed && tooltipLabel && (
          <div
            ref={tooltipRef}
            role="tooltip"
            data-testid="sidebar-collapsed-tooltip"
            className="hidden lg:flex items-center gap-2 fixed left-[90px] -translate-y-1/2 z-[60] px-3 py-1.5 rounded-xl bg-[#153226]/95 backdrop-blur-md text-white text-xs font-semibold whitespace-nowrap border border-white/20 shadow-[0_8px_24px_rgba(13,32,24,0.35)] pointer-events-none"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#C5EF45] shrink-0" aria-hidden="true" />
            <span>{tooltipLabel}</span>
          </div>
        )}
      </aside>
    </>
  );
};
