/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { About } from './components/About';
import { SolutionsSection } from './components/SolutionsSection';
import { TechnologyInsights } from './components/TechnologyInsights';
import { HowItWorks } from './components/HowItWorks';
import { Contact } from './components/Contact';
import { FinalCtaSection } from './components/FinalCtaSection';
import { Footer } from './components/Footer';
import { GetStartedModal } from './components/GetStartedModal';
import { LoginModal } from './components/LoginModal';
import { LoginPage } from './components/auth/LoginPage';
import { RegisterPage } from './components/auth/RegisterPage';
import { DashboardPage } from './components/dashboard/DashboardPage';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LocationProvider } from './context/LocationContext';
import { ThemeProvider } from './context/ThemeContext';
import { LanguageProvider } from './context/LanguageContext';
import { LocationPickerModal } from './components/LocationPickerModal';
import { BrandLogo } from './components/BrandLogo';

function AppContent() {
  const { user, loading, authError } = useAuth();
  const [view, setView] = useState<'landing' | 'login' | 'register' | 'dashboard'>('landing');
  const [getStartedOpen, setGetStartedOpen] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);

  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.toLowerCase();
      // Handle Supabase OAuth callback tokens in hash or auth code in query
      if (window.location.hash.includes('access_token') || window.location.hash.includes('type=recovery')) {
        return;
      }
      if (window.location.search.includes('code=')) {
        return;
      }

      if (hash === '#login') {
        setView('login');
        window.scrollTo(0, 0);
      } else if (hash === '#register' || hash === '#signup') {
        setView('register');
        window.scrollTo(0, 0);
      } else if (hash === '#dashboard') {
        setView('dashboard');
        window.scrollTo(0, 0);
      } else {
        setView('landing');
      }
    };

    handleHashChange();
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // When user is authenticated, redirect away from login/register or after OAuth return
  useEffect(() => {
    if (!loading && user) {
      if (
        view === 'login' ||
        view === 'register' ||
        window.location.hash.includes('access_token') ||
        window.location.search.includes('code=')
      ) {
        setView('dashboard');
        window.location.hash = 'dashboard';
        window.scrollTo(0, 0);
      }
    }
  }, [user, loading, view]);

  // If an OAuth error is detected while unauthenticated, route to login page visibly
  useEffect(() => {
    if (authError && !user && view !== 'login') {
      setView('login');
      window.location.hash = 'login';
      window.scrollTo(0, 0);
    }
  }, [authError, user, view]);

  // Protect dashboard from unauthenticated users
  useEffect(() => {
    if (!loading && !user && view === 'dashboard') {
      setView('login');
      window.location.hash = 'login';
      window.scrollTo(0, 0);
    }
  }, [user, loading, view]);

  const handleOpenGetStarted = () => {
    if (user) {
      setView('dashboard');
      window.location.hash = 'dashboard';
    } else {
      setGetStartedOpen(true);
    }
  };

  const handleOpenLogin = () => {
    if (user) {
      setView('dashboard');
      window.location.hash = 'dashboard';
    } else {
      setView('login');
      window.location.hash = 'login';
    }
    window.scrollTo(0, 0);
  };

  const navigateToRegister = () => {
    setView('register');
    window.location.hash = 'register';
    window.scrollTo(0, 0);
  };

  const navigateToLogin = () => {
    setView('login');
    window.location.hash = 'login';
    window.scrollTo(0, 0);
  };

  const navigateToHome = () => {
    setView('landing');
    window.location.hash = '';
    window.scrollTo(0, 0);
  };

  const handleExploreSolutions = () => {
    const el = document.getElementById('solutions');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Initial loading state while restoring Supabase session
  if (loading) {
    return (
      <div className="min-h-screen bg-[#F7F5EF] dark:bg-[#0B1913] flex items-center justify-center p-4">
        <div className="flex flex-col items-center gap-3">
          <div className="animate-pulse">
            <BrandLogo variant="light" size="lg" showTagline />
          </div>
          <div className="w-4 h-4 border-2 border-[#315B3B] dark:border-[#C5EF45] border-t-transparent rounded-full animate-spin mt-1" />
        </div>
      </div>
    );
  }

  if (view === 'login') {
    return (
      <LoginPage
        onNavigateRegister={navigateToRegister}
        onNavigateHome={navigateToHome}
      />
    );
  }

  if (view === 'register') {
    return (
      <RegisterPage
        onNavigateLogin={navigateToLogin}
        onNavigateHome={navigateToHome}
      />
    );
  }

  if (view === 'dashboard' && user) {
    return (
      <DashboardPage
        onNavigateHome={navigateToHome}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F5EF] dark:bg-[#0B1913] text-[#153226] dark:text-[#F7F5EF] flex flex-col font-sans selection:bg-[#C5EF45]/40 selection:text-[#153226] dark:selection:text-[#F7F5EF] transition-colors duration-200">
      {/* 1. Floating Glass Navbar */}
      <Navbar
        onOpenGetStarted={handleOpenGetStarted}
        onOpenLogin={handleOpenLogin}
      />

      <main className="flex-1">
        {/* 2. Full-Screen Cinematic Wheat Hero */}
        <Hero
          onOpenGetStarted={handleOpenGetStarted}
          onExploreFeatures={handleExploreSolutions}
          onOpenLogin={handleOpenLogin}
        />

        {/* 3. About AgroVeda AI */}
        <About />

        {/* 4. AI-Powered Agricultural Solutions (Soil Health Analysis, Crop Recommendation, Plant Disease Detection, Weather Intelligence) */}
        <SolutionsSection
          onOpenDashboardOrLogin={handleOpenLogin}
          onOpenQuickSetup={handleOpenGetStarted}
        />

        {/* 5. Our Technology & Smart Farming Insights */}
        <TechnologyInsights
          onOpenGetStarted={handleOpenGetStarted}
          onOpenLogin={handleOpenLogin}
        />

        {/* 6. How It Works */}
        <HowItWorks
          onOpenGetStarted={handleOpenGetStarted}
          onOpenLogin={handleOpenLogin}
        />

        {/* 7. Contact Section */}
        <Contact />

        {/* 8. Final Call-to-Action */}
        <FinalCtaSection
          onOpenDashboardOrLogin={handleOpenLogin}
          onDiscoverSolutions={handleExploreSolutions}
        />
      </main>

      {/* 9. Footer */}
      <Footer
        onOpenDashboard={handleOpenLogin}
        onOpenLogin={navigateToLogin}
        onOpenRegister={navigateToRegister}
      />

      {/* Interactive Modals */}
      <GetStartedModal
        isOpen={getStartedOpen}
        onClose={() => setGetStartedOpen(false)}
      />

      <LoginModal
        isOpen={loginOpen}
        onClose={() => setLoginOpen(false)}
      />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <AuthProvider>
          <LocationProvider>
            <AppContent />
            <LocationPickerModal />
          </LocationProvider>
        </AuthProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}
