import React, { useState, useEffect } from 'react';
import { Sidebar, DashboardTab } from './Sidebar';
import { TopBar } from './TopBar';
import { OverviewCards } from './OverviewCards';
import { QuickActionsGrid } from './QuickActionsGrid';
import { AiAssistantSection } from './AiAssistantSection';
import { WeatherForecastCard } from './WeatherForecastCard';
import { SoilHealthOverview } from './SoilHealthOverview';
import { RecentActivity } from './RecentActivity';
import { ProfileSettingsModal } from './ProfileSettingsModal';
import { FarmerProfileFarmDetails } from './FarmerProfileFarmDetails';
import { WeatherIntelligencePage } from './WeatherIntelligencePage';
import { SoilHealthAnalysisPage } from './SoilHealthAnalysisPage';
import { CropRecommendationPage } from './CropRecommendationPage';
import {
  DiseaseDetectionView,
  FarmInsightsView,
  MyProfileView,
  SettingsView,
} from './DashboardSubViews';
import {
  ProfileCompletionReminderModal,
  IncompleteReminderType,
} from './ProfileCompletionReminderModal';
import { WeatherProvider } from '../../context/WeatherContext';
import { SoilProvider } from '../../context/SoilContext';
import { useAuth } from '../../context/AuthContext';
import { useLocationContext } from '../../context/LocationContext';
import { useLanguage } from '../../context/LanguageContext';
import { WeatherHeroBanner } from './WeatherHeroBanner';

interface DashboardPageProps {
  onNavigateHome: () => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ onNavigateHome }) => {
  const {
    user,
    profile,
    farmDetails,
    loading,
    loadingProfile,
    loadingFarmDetails,
    initialDataLoaded,
  } = useAuth();
  const { activeLocation, navLocationLabel } = useLocationContext();
  const { t } = useLanguage();

  const [activeTab, setActiveTab] = useState<DashboardTab>('Overview');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(() => {
    try {
      return localStorage.getItem('agroveda_sidebar_collapsed') === 'true';
    } catch {
      return false;
    }
  });
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [reminderModalOpen, setReminderModalOpen] = useState(false);
  const [pendingAiQuery, setPendingAiQuery] = useState('');

  const handleToggleSidebarCollapse = () => {
    setSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('agroveda_sidebar_collapsed', String(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  // Compute completeness of personal profile (requires full_name & valid 10-digit mobile)
  const isPersonalComplete = Boolean(
    profile &&
      profile.full_name &&
      profile.full_name.trim().length >= 2 &&
      profile.mobile &&
      profile.mobile.trim().length >= 10
  );

  // Compute completeness of farm details (requires state, district, village, and positive land area)
  const isFarmComplete = Boolean(
    farmDetails &&
      farmDetails.state &&
      farmDetails.district &&
      farmDetails.village &&
      farmDetails.land_area &&
      Number(farmDetails.land_area) > 0
  );

  const reminderType: IncompleteReminderType = !isPersonalComplete
    ? 'personal_incomplete'
    : 'farm_incomplete';

  // Evaluate profile completeness reminder only after full auth & profile data checks finish
  useEffect(() => {
    if (!user || loading || loadingProfile || loadingFarmDetails || !initialDataLoaded) {
      setReminderModalOpen(false);
      return;
    }

    if (isPersonalComplete && isFarmComplete) {
      setReminderModalOpen(false);
      return;
    }

    const isDismissed =
      sessionStorage.getItem(`krishimitra_reminder_dismissed_${user.id}`) === 'true';
    if (isDismissed) {
      setReminderModalOpen(false);
      return;
    }

    setReminderModalOpen(true);
  }, [
    user,
    loading,
    loadingProfile,
    loadingFarmDetails,
    initialDataLoaded,
    isPersonalComplete,
    isFarmComplete,
  ]);

  const handleCloseReminder = () => {
    if (user?.id) {
      sessionStorage.setItem(`krishimitra_reminder_dismissed_${user.id}`, 'true');
    }
    setReminderModalOpen(false);
  };

  const handleCompleteProfileReminder = () => {
    if (user?.id) {
      sessionStorage.setItem(`krishimitra_reminder_dismissed_${user.id}`, 'true');
    }
    setReminderModalOpen(false);

    if (!isPersonalComplete) {
      setProfileModalOpen(true);
    } else if (!isFarmComplete) {
      setActiveTab('My Farm');
    }
  };

  // Compute authenticated farmer profile display values
  const farmerName =
    profile?.full_name ||
    user?.user_metadata?.full_name ||
    user?.user_metadata?.name ||
    user?.email?.split('@')[0] ||
    'Farmer';
  const farmLocation =
    farmDetails?.district && farmDetails?.state
      ? `${farmDetails.village ? `${farmDetails.village}, ` : ''}${farmDetails.district}, ${farmDetails.state}`
      : activeLocation?.displayName || navLocationLabel || null;

  const handleLaunchAiAssistant = (question: string) => {
    setPendingAiQuery(question);
    setActiveTab('AI Assistant');
  };

  return (
    <WeatherProvider>
      <SoilProvider>
        <div className="min-h-screen bg-[#F7F5EF] dark:bg-[#0B1913] font-sans text-[#2D3748] dark:text-[#F7F5EF] transition-colors duration-200">
          {/* Fixed Left Frosted-Glass Forest-Green Sidebar */}
          <Sidebar
            activeTab={activeTab}
            onSelectTab={(tab) => {
              setActiveTab(tab);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onNavigateHome={onNavigateHome}
            mobileOpen={mobileSidebarOpen}
            onCloseMobile={() => setMobileSidebarOpen(false)}
            collapsed={sidebarCollapsed}
            onToggleCollapse={handleToggleSidebarCollapse}
          />

          {/* Responsive Main Content Area Offset by Sidebar Width on Desktop */}
          <div
            className={`${
              sidebarCollapsed ? 'lg:pl-[80px]' : 'lg:pl-64'
            } flex flex-col min-h-screen min-w-0 transition-[padding] duration-300 ease-in-out`}
          >
            {/* Top Navigation Bar */}
            <TopBar
              activeTab={activeTab}
              onSelectTab={(tab) => setActiveTab(tab)}
              onToggleMobileSidebar={() => setMobileSidebarOpen(!mobileSidebarOpen)}
              onNavigateHome={onNavigateHome}
              isPersonalComplete={isPersonalComplete}
              isFarmComplete={isFarmComplete}
            />

            {/* Main Viewport */}
            <main className="flex-1 p-4 sm:p-6 lg:p-8 space-y-7 max-w-7xl w-full mx-auto">
              {activeTab === 'My Farm' ? (
                <FarmerProfileFarmDetails
                  onBackToDashboard={() => setActiveTab('Overview')}
                  onOpenProfileSettings={() => setProfileModalOpen(true)}
                />
              ) : activeTab === 'Weather Intelligence' ? (
                <WeatherIntelligencePage
                  onBackToDashboard={() => setActiveTab('Overview')}
                  onNavigateToMyFarm={() => setActiveTab('My Farm')}
                />
              ) : activeTab === 'Soil Analysis' ? (
                <SoilHealthAnalysisPage
                  onBackToDashboard={() => setActiveTab('Overview')}
                />
              ) : activeTab === 'Crop Recommendation' ? (
                <CropRecommendationPage
                  onBackToDashboard={() => setActiveTab('Overview')}
                  onSelectTab={(tab) => setActiveTab(tab)}
                />
              ) : activeTab === 'Disease Detection' ? (
                <DiseaseDetectionView
                  onBackToOverview={() => setActiveTab('Overview')}
                  onSelectTab={(tab) => setActiveTab(tab)}
                />
              ) : activeTab === 'Farm Insights' ? (
                <FarmInsightsView
                  onBackToOverview={() => setActiveTab('Overview')}
                  onSelectTab={(tab) => setActiveTab(tab)}
                />
              ) : activeTab === 'AI Assistant' ? (
                <AiAssistantSection
                  mode="full"
                  initialQuery={pendingAiQuery}
                  onSelectTab={(tab) => setActiveTab(tab)}
                />
              ) : activeTab === 'My Profile' ? (
                <MyProfileView
                  onBackToOverview={() => setActiveTab('Overview')}
                  onSelectTab={(tab) => setActiveTab(tab)}
                />
              ) : activeTab === 'Settings' ? (
                <SettingsView
                  onBackToOverview={() => setActiveTab('Overview')}
                  onSelectTab={(tab) => setActiveTab(tab)}
                  onOpenProfileModal={() => setProfileModalOpen(true)}
                />
              ) : (
                /* OVERVIEW DASHBOARD HOME */
                <>
                  {/* Personalized Dynamically Animated Weather Hero Banner */}
                  <WeatherHeroBanner
                    farmerName={farmerName}
                    farmLocation={farmLocation}
                    onNavigateToMyFarm={() => setActiveTab('My Farm')}
                    onOpenWeatherPage={() => setActiveTab('Weather Intelligence')}
                  />

                  {/* Farm Overview Cards (Real Database & Live Weather Values) */}
                  <section aria-label="Farm Overview Cards">
                    <OverviewCards onSelectTab={(tab) => setActiveTab(tab)} />
                  </section>

                  {/* Quick Actions Grid */}
                  <QuickActionsGrid onSelectTab={(tab) => setActiveTab(tab)} />

                  {/* AI Farming Assistant Highlighted Companion */}
                  <AiAssistantSection
                    mode="overview"
                    onLaunchFullAssistant={handleLaunchAiAssistant}
                  />

                  {/* Existing Live Weather & Soil Diagnostics Modules */}
                  <section aria-label="Weather Forecast Summary">
                    <WeatherForecastCard
                      onOpenWeatherPage={() => setActiveTab('Weather Intelligence')}
                      onNavigateToMyFarm={() => setActiveTab('My Farm')}
                    />
                  </section>

                  <section aria-label="Soil Health Summary">
                    <SoilHealthOverview
                      onOpenSoilDetail={() => setActiveTab('Soil Analysis')}
                    />
                  </section>

                  {/* Real Farmer Recent Activity */}
                  <section aria-label="Recent Activity">
                    <RecentActivity onSelectTab={(tab) => setActiveTab(tab)} />
                  </section>
                </>
              )}
            </main>

            {/* Quiet Dashboard Footer */}
            <footer className="mt-auto py-5 px-6 lg:px-8 border-t border-[#9CAF88]/25 bg-white dark:bg-[#102219] text-xs text-[#5B6777] dark:text-[#9CAF88] flex flex-col sm:flex-row items-center justify-between gap-3 transition-colors">
              <div className="flex items-center gap-2">
                <span className="font-bold text-[#153226] dark:text-[#F7F5EF]">AgroVeda AI</span>
                <span aria-hidden="true">·</span>
                <span>{t.brand.tagline}</span>
              </div>
              <div>
                {t.dashboard.footerCopy}
              </div>
            </footer>
          </div>

          {/* Farmer Personal Profile Settings Modal */}
          <ProfileSettingsModal
            isOpen={profileModalOpen}
            onClose={() => setProfileModalOpen(false)}
          />

          {/* Incomplete Profile & Farm Details Reminder Modal */}
          <ProfileCompletionReminderModal
            isOpen={reminderModalOpen}
            onClose={handleCloseReminder}
            onCompleteProfile={handleCompleteProfileReminder}
            reminderType={reminderType}
            profile={profile}
            farmDetails={farmDetails}
          />
        </div>
      </SoilProvider>
    </WeatherProvider>
  );
};
