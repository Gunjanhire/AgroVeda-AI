import React, { useMemo, useState } from 'react';
import {
  Bell,
  Menu,
  Search,
  ChevronDown,
  AlertTriangle,
  CheckCircle2,
  Clock,
  User,
  Settings,
  LogOut,
  MapPin,
  ArrowRight,
  X,
  Sun,
  Moon,
  Languages,
  Check,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLocationContext } from '../../context/LocationContext';
import { useWeather } from '../../context/WeatherContext';
import { useSoil } from '../../context/SoilContext';
import { useTheme } from '../../context/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';
import { LANGUAGE_OPTIONS } from '../../i18n/translations';
import { DashboardTab, SIDEBAR_MENU_ITEMS } from './Sidebar';

interface TopBarProps {
  activeTab: DashboardTab;
  onSelectTab: (tab: DashboardTab) => void;
  onToggleMobileSidebar: () => void;
  onNavigateHome: () => void;
  isPersonalComplete: boolean;
  isFarmComplete: boolean;
}

interface RealNotificationItem {
  id: string;
  title: string;
  desc: string;
  category: string;
  type: 'warning' | 'info' | 'action';
  targetTab: DashboardTab;
}

export const TopBar: React.FC<TopBarProps> = ({
  activeTab,
  onSelectTab,
  onToggleMobileSidebar,
  onNavigateHome,
  isPersonalComplete,
  isFarmComplete,
}) => {
  const { user, profile, farmDetails, signOut } = useAuth();
  const { navLocationLabel, openLocationPicker } = useLocationContext();
  const { insights, weather } = useWeather();
  const { soilBookings } = useSoil();
  const { theme, toggleTheme } = useTheme();
  const { language, setLanguage, t, languageOption } = useLanguage();

  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [dismissedRead, setDismissedRead] = useState(false);

  const displayName =
    profile?.full_name ||
    user?.user_metadata?.full_name ||
    user?.user_metadata?.name ||
    user?.email?.split('@')[0] ||
    'Farmer';
  const displayEmail = profile?.email || user?.email || '';
  const avatarUrl =
    profile?.avatar_url || user?.user_metadata?.avatar_url || user?.user_metadata?.picture;

  const farmLocation =
    navLocationLabel ||
    (farmDetails?.district && farmDetails?.state
      ? `${farmDetails.district}, ${farmDetails.state}`
      : null);

  const initials =
    displayName
      .split(' ')
      .filter(Boolean)
      .map((n: string) => n[0])
      .join('')
      .substring(0, 2)
      .toUpperCase() || 'AV';

  // Build real, non-fabricated notifications from WeatherContext, SoilContext & Profile state
  const realNotifications = useMemo<RealNotificationItem[]>(() => {
    const items: RealNotificationItem[] = [];

    if (!isPersonalComplete) {
      items.push({
        id: 'profile-incomplete',
        title: 'Complete Personal Profile',
        desc: 'Add your full name and mobile number in My Profile.',
        category: t.dashboard.tabs['My Profile'],
        type: 'action',
        targetTab: 'My Profile',
      });
    }

    if (!isFarmComplete) {
      items.push({
        id: 'farm-incomplete',
        title: 'Add Farm Details',
        desc: 'Save your location and acreage in My Farm to unlock local insights.',
        category: t.dashboard.tabs['My Farm'],
        type: 'action',
        targetTab: 'My Farm',
      });
    }

    const pendingBookings = soilBookings.filter((b) => b.status === 'pending');
    if (pendingBookings.length > 0) {
      items.push({
        id: 'soil-booking-pending',
        title: `${pendingBookings.length} Soil Test Request${pendingBookings.length > 1 ? 's' : ''} Pending`,
        desc: `Latest booking ${pendingBookings[0].booking_id} is awaiting lab review.`,
        category: t.dashboard.tabs['Soil Analysis'],
        type: 'info',
        targetTab: 'Soil Analysis',
      });
    }

    insights
      .filter((ins) => ins.severity === 'warning' || ins.severity === 'caution')
      .slice(0, 2)
      .forEach((ins) => {
        items.push({
          id: `weather-${ins.id}`,
          title: ins.title,
          desc: ins.summary,
          category: t.dashboard.tabs['Weather Intelligence'],
          type: 'warning',
          targetTab: 'Weather Intelligence',
        });
      });

    return items;
  }, [isPersonalComplete, isFarmComplete, soilBookings, insights, t]);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const searchable = SIDEBAR_MENU_ITEMS.map((item) => ({
      tab: item.name,
      label: t.dashboard.tabs[item.name],
      icon: item.icon,
      subtitle: t.dashboard.tabSubtitles[item.name],
    }));
    return searchable.filter(
      (entry) =>
        entry.tab.toLowerCase().includes(q) ||
        entry.label.toLowerCase().includes(q) ||
        entry.subtitle.toLowerCase().includes(q)
    );
  }, [searchQuery, t]);

  const unreadCount = dismissedRead ? 0 : realNotifications.length;

  return (
    <header className="sticky top-0 z-30 bg-white/95 dark:bg-[#102219]/95 backdrop-blur-md border-b border-[#9CAF88]/25 px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between gap-4 transition-colors">
      {/* Left: Responsive Sidebar Toggle + Dynamic Page Title */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onToggleMobileSidebar}
          className="p-2 rounded-xl text-[#153226] dark:text-[#F7F5EF] hover:bg-[#F7F5EF] dark:hover:bg-[#1A3327] border border-[#9CAF88]/25 lg:hidden cursor-pointer shrink-0"
          aria-label="Toggle dashboard sidebar"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="min-w-0">
          <h1 className="text-lg sm:text-xl font-extrabold text-[#153226] dark:text-[#F7F5EF] tracking-tight truncate">
            {t.dashboard.tabs[activeTab]}
          </h1>
          <button
            type="button"
            onClick={() => openLocationPicker()}
            data-testid="topbar-location-button"
            title={farmLocation || t.nav.pickLocationTitle}
            className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#5B6777] dark:text-[#9CAF88] hover:text-[#153226] dark:hover:text-[#F7F5EF] mt-0.5 max-w-full transition-colors cursor-pointer group"
          >
            <MapPin className="w-3 h-3 text-[#E8412C] shrink-0" aria-hidden="true" />
            <span className="truncate max-w-[160px] sm:max-w-[240px] underline-offset-2 group-hover:underline">
              {farmLocation || t.dashboard.topbar.pickLocation}
            </span>
            {weather && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-bold text-[#315B3B] dark:text-[#C5EF45] tabular-nums shrink-0">
                  {weather.current.temperature}°C
                </span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Center / Right Search Input */}
      <div className="hidden md:block relative flex-1 max-w-sm">
        <div className="relative">
          <Search
            className="w-4 h-4 text-[#5B6777] dark:text-[#9CAF88] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="text"
            value={searchQuery}
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && searchResults.length > 0) {
                onSelectTab(searchResults[0].tab);
                setSearchQuery('');
                setSearchFocused(false);
              }
            }}
            placeholder={t.dashboard.topbar.searchPlaceholder}
            aria-label={t.dashboard.topbar.searchPlaceholder}
            className="w-full pl-9 pr-8 py-2 rounded-xl bg-[#F7F5EF] dark:bg-[#0B1913] border border-[#9CAF88]/30 text-xs sm:text-sm text-[#153226] dark:text-[#F7F5EF] placeholder-[#5B6777]/75 dark:placeholder-[#9CAF88]/65 focus:outline-hidden focus:ring-2 focus:ring-[#315B3B] dark:focus:ring-[#C5EF45] transition-all"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#5B6777] dark:text-[#9CAF88] hover:text-[#153226] dark:hover:text-[#F7F5EF] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Live Search Results Dropdown */}
        {searchFocused && searchQuery.trim().length > 0 && (
          <div className="absolute left-0 right-0 mt-2 bg-white dark:bg-[#142B20] rounded-2xl shadow-xl border border-[#9CAF88]/35 py-2 z-50">
            {searchResults.length > 0 ? (
              searchResults.map((res) => {
                const Icon = res.icon;
                return (
                  <button
                    key={res.tab}
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      onSelectTab(res.tab);
                      setSearchQuery('');
                      setSearchFocused(false);
                    }}
                    className="w-full px-3.5 py-2.5 text-left hover:bg-[#F7F5EF] dark:hover:bg-[#1B3729] flex items-center justify-between gap-2 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-8 h-8 rounded-lg bg-[#9CAF88]/20 text-[#315B3B] dark:text-[#C5EF45] flex items-center justify-center shrink-0">
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-[#153226] dark:text-[#F7F5EF] truncate">
                          {res.label}
                        </div>
                        <div className="text-[11px] text-[#5B6777] dark:text-[#9CAF88] truncate">
                          {res.subtitle}
                        </div>
                      </div>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-[#315B3B] dark:text-[#C5EF45] shrink-0" />
                  </button>
                );
              })
            ) : (
              <div className="px-4 py-3 text-xs text-[#5B6777] dark:text-[#9CAF88]">
                {t.dashboard.topbar.noSearchMatches} &ldquo;{searchQuery}&rdquo;.
              </div>
            )}
          </div>
        )}
      </div>

      {/* Right: Language Switcher, Theme Toggle, Notification Bell & Farmer Profile Menu */}
      <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
        {/* Language Switcher Dropdown */}
        <div className="relative">
          <button
            type="button"
            data-testid="topbar-language-toggle"
            onClick={() => {
              setLangMenuOpen((prev) => !prev);
              setNotificationsOpen(false);
              setProfileOpen(false);
            }}
            aria-label={t.languageMeta.selectLanguageLabel}
            aria-expanded={langMenuOpen}
            title={t.languageMeta.selectLanguageLabel}
            className="px-2.5 py-2.5 rounded-xl text-[#153226] dark:text-[#C5EF45] bg-[#F7F5EF] dark:bg-[#0B1913] hover:bg-[#9CAF88]/20 dark:hover:bg-[#1B3729] border border-[#9CAF88]/30 transition-colors cursor-pointer inline-flex items-center gap-1.5 text-xs font-bold"
          >
            <Languages className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">{languageOption.nativeLabel}</span>
            <span className="sm:hidden">{languageOption.shortCode}</span>
          </button>

          {langMenuOpen && (
            <div
              role="menu"
              aria-label={t.languageMeta.selectLanguageLabel}
              className="absolute right-0 mt-2 w-44 bg-white dark:bg-[#142B20] rounded-2xl shadow-xl border border-[#9CAF88]/35 py-1.5 z-50"
            >
              {LANGUAGE_OPTIONS.map((opt) => {
                const selected = opt.code === language;
                return (
                  <button
                    key={opt.code}
                    type="button"
                    role="menuitemradio"
                    aria-checked={selected}
                    data-testid={`topbar-lang-${opt.code}`}
                    onClick={() => {
                      setLanguage(opt.code);
                      setLangMenuOpen(false);
                    }}
                    className={`w-full px-3.5 py-2 text-left text-xs flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                      selected
                        ? 'bg-[#315B3B]/10 dark:bg-[#C5EF45]/15 text-[#153226] dark:text-[#C5EF45] font-bold'
                        : 'text-[#2D3748] dark:text-[#D5E0D6] hover:bg-[#F7F5EF] dark:hover:bg-[#1B3729]'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <span>{opt.nativeLabel}</span>
                      {opt.code !== 'en' && (
                        <span className="text-[10px] opacity-70">({opt.englishLabel})</span>
                      )}
                    </span>
                    {selected && <Check className="w-3.5 h-3.5 shrink-0" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <button
          type="button"
          data-testid="topbar-theme-toggle"
          onClick={toggleTheme}
          aria-label={theme === 'dark' ? t.nav.switchThemeLight : t.nav.switchThemeDark}
          title={theme === 'dark' ? t.nav.switchThemeLight : t.nav.switchThemeDark}
          className="p-2.5 rounded-xl text-[#153226] dark:text-[#C5EF45] bg-[#F7F5EF] dark:bg-[#0B1913] hover:bg-[#9CAF88]/20 dark:hover:bg-[#1B3729] border border-[#9CAF88]/30 transition-colors cursor-pointer"
        >
          {theme === 'dark' ? (
            <Sun className="w-4 h-4 sm:w-5 sm:h-5" />
          ) : (
            <Moon className="w-4 h-4 sm:w-5 sm:h-5" />
          )}
        </button>

        {/* Notifications Bell */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setNotificationsOpen(!notificationsOpen);
              setProfileOpen(false);
              setLangMenuOpen(false);
            }}
            className="p-2.5 rounded-xl text-[#153226] dark:text-[#F7F5EF] bg-[#F7F5EF] dark:bg-[#0B1913] hover:bg-[#9CAF88]/20 dark:hover:bg-[#1B3729] border border-[#9CAF88]/30 relative transition-colors cursor-pointer"
            aria-label={t.dashboard.topbar.notificationsTitle}
          >
            <Bell className="w-4 h-4 sm:w-5 sm:h-5" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#E8412C] text-white text-[10px] font-extrabold flex items-center justify-center tabular-nums ring-2 ring-white dark:ring-[#102219]">
                {unreadCount}
              </span>
            )}
          </button>

          {notificationsOpen && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white dark:bg-[#142B20] rounded-2xl shadow-xl border border-[#9CAF88]/35 py-3 z-50">
              <div className="px-4 pb-2.5 border-b border-[#9CAF88]/20 flex items-center justify-between">
                <span className="text-sm font-bold text-[#153226] dark:text-[#F7F5EF]">
                  {t.dashboard.topbar.notificationsTitle}
                </span>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={() => setDismissedRead(true)}
                    className="text-[11px] font-semibold text-[#315B3B] dark:text-[#C5EF45] hover:text-[#153226] dark:hover:text-[#D2F65A] cursor-pointer"
                  >
                    {t.dashboard.topbar.markReviewed}
                  </button>
                )}
              </div>

              <div className="divide-y divide-[#9CAF88]/15 max-h-80 overflow-y-auto">
                {realNotifications.length > 0 ? (
                  realNotifications.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setNotificationsOpen(false);
                        onSelectTab(item.targetTab);
                      }}
                      className="w-full text-left p-3.5 hover:bg-[#F7F5EF] dark:hover:bg-[#1B3729] transition-colors flex items-start gap-2.5 cursor-pointer"
                    >
                      {item.type === 'warning' ? (
                        <AlertTriangle className="w-4 h-4 text-[#E8412C] shrink-0 mt-0.5" />
                      ) : item.type === 'action' ? (
                        <Clock className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                      ) : (
                        <CheckCircle2 className="w-4 h-4 text-[#315B3B] dark:text-[#C5EF45] shrink-0 mt-0.5" />
                      )}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-[#153226] dark:text-[#F7F5EF] truncate">
                            {item.title}
                          </span>
                          <span className="text-[10px] font-semibold text-[#5B6777] dark:text-[#9CAF88] shrink-0">
                            {item.category}
                          </span>
                        </div>
                        <p className="text-[11px] text-[#5B6777] dark:text-[#D5E0D6]/80 mt-0.5 leading-snug">
                          {item.desc}
                        </p>
                      </div>
                    </button>
                  ))
                ) : (
                  <div className="p-5 text-center text-xs text-[#5B6777] dark:text-[#9CAF88]">
                    {t.dashboard.topbar.noAlerts}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Farmer Profile Dropdown */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setProfileOpen(!profileOpen);
              setNotificationsOpen(false);
              setLangMenuOpen(false);
            }}
            className="flex items-center gap-2.5 p-1 sm:px-2.5 sm:py-1.5 rounded-xl bg-[#F7F5EF] dark:bg-[#0B1913] hover:bg-[#9CAF88]/20 dark:hover:bg-[#1B3729] border border-[#9CAF88]/30 transition-colors cursor-pointer"
          >
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={displayName}
                referrerPolicy="no-referrer"
                className="w-8 h-8 rounded-full object-cover ring-2 ring-[#9CAF88]"
              />
            ) : (
              <div className="w-8 h-8 rounded-full bg-[#315B3B] text-white flex items-center justify-center font-bold text-xs ring-2 ring-[#9CAF88]">
                {initials}
              </div>
            )}
            <div className="hidden sm:block text-left">
              <span className="text-xs font-bold text-[#153226] dark:text-[#F7F5EF] block leading-tight truncate max-w-[130px]">
                {displayName}
              </span>
              <span className="text-[10px] text-[#5B6777] dark:text-[#9CAF88] block truncate max-w-[130px]">
                {displayEmail || t.dashboard.topbar.farmerFallback}
              </span>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-[#5B6777] dark:text-[#9CAF88] hidden sm:block" />
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-2 w-64 bg-white dark:bg-[#142B20] rounded-2xl shadow-xl border border-[#9CAF88]/35 py-2 z-50">
              <div className="px-4 py-2.5 border-b border-[#9CAF88]/15">
                <div className="text-xs font-bold text-[#153226] dark:text-[#F7F5EF] truncate">{displayName}</div>
                {displayEmail && (
                  <div className="text-[11px] text-[#5B6777] dark:text-[#9CAF88] truncate">{displayEmail}</div>
                )}
              </div>

              <div className="py-1">
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    onSelectTab('My Profile');
                  }}
                  className="w-full text-left px-4 py-2 text-xs font-semibold text-[#153226] dark:text-[#F7F5EF] hover:bg-[#F7F5EF] dark:hover:bg-[#1B3729] flex items-center gap-2 cursor-pointer"
                >
                  <User className="w-3.5 h-3.5 text-[#315B3B] dark:text-[#C5EF45]" />
                  <span>{t.dashboard.tabs['My Profile']}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    onSelectTab('Settings');
                  }}
                  className="w-full text-left px-4 py-2 text-xs font-semibold text-[#153226] dark:text-[#F7F5EF] hover:bg-[#F7F5EF] dark:hover:bg-[#1B3729] flex items-center gap-2 cursor-pointer"
                >
                  <Settings className="w-3.5 h-3.5 text-[#315B3B] dark:text-[#C5EF45]" />
                  <span>{t.dashboard.tabs.Settings}</span>
                </button>
              </div>

              <div className="pt-1 border-t border-[#9CAF88]/15">
                <button
                  type="button"
                  onClick={async () => {
                    setProfileOpen(false);
                    await signOut();
                    onNavigateHome();
                  }}
                  className="w-full text-left px-4 py-2 text-xs font-bold text-[#E8412C] hover:bg-red-50 dark:hover:bg-red-950/40 flex items-center gap-2 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>{t.dashboard.sidebar.logout}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
