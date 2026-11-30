import { DashboardTab } from '../components/dashboard/Sidebar';

export type AppLanguage = 'en' | 'hi' | 'mr';

export const LANGUAGE_OPTIONS: {
  code: AppLanguage;
  nativeLabel: string;
  englishLabel: string;
  shortCode: string;
}[] = [
  { code: 'en', nativeLabel: 'English', englishLabel: 'English', shortCode: 'EN' },
  { code: 'hi', nativeLabel: 'हिन्दी', englishLabel: 'Hindi', shortCode: 'हिं' },
  { code: 'mr', nativeLabel: 'मराठी', englishLabel: 'Marathi', shortCode: 'म' },
];

export interface TranslationBundle {
  languageMeta: {
    popupTitle: string;
    popupDescription: string;
    selectLanguageLabel: string;
    dismissLabel: string;
  };
  brand: {
    tagline: string;
    farmerDashboard: string;
    exploreFarmerDashboard: string;
    quickFarmSetup: string;
  };
  nav: {
    home: string;
    about: string;
    solutions: string;
    technology: string;
    howItWorks: string;
    contact: string;
    switchThemeLight: string;
    switchThemeDark: string;
    setLocation: string;
    pickLocationTitle: string;
  };
  hero: {
    headlineStart: string;
    headlineAccent: string;
    description: string;
    exploreSolutions: string;
    discoverAgroveda: string;
    scroll: string;
  };
  about: {
    eyebrow: string;
    headingStart: string;
    headingAccent: string;
    lead: string;
    missionTitle: string;
    missionDesc: string;
    visionTitle: string;
    visionDesc: string;
    cta: string;
    imageCaption: string;
    soilStewardship: string;
  };
  solutions: {
    eyebrow: string;
    headingStart: string;
    headingAccent: string;
    subheading: string;
    exploreSolution: string;
    items: {
      id: string;
      title: string;
      category: string;
      availability: string;
      description: string;
    }[];
  };
  technology: {
    eyebrow: string;
    headingStart: string;
    headingAccent: string;
    platformLabel: string;
    tabs: {
      soil: {
        label: string;
        title: string;
        summary: string;
        points: string[];
        footnote: string;
      };
      weather: {
        label: string;
        title: string;
        summary: string;
        points: string[];
        footnote: string;
      };
      crop: {
        label: string;
        title: string;
        summary: string;
        points: string[];
        footnote: string;
      };
    };
  };
  howItWorks: {
    eyebrow: string;
    headingStart: string;
    headingAccent: string;
    subheading: string;
    journeyLabel: string;
    steps: {
      stepNumber: string;
      label: string;
      subtitle: string;
      title: string;
      description: string;
    }[];
    bannerEyebrow: string;
    bannerTitle: string;
    bannerDesc: string;
  };
  contact: {
    eyebrow: string;
    headingStart: string;
    headingAccent: string;
    subheading: string;
    channelsTitle: string;
    helplineLabel: string;
    helplineHours: string;
    emailLabel: string;
    emailSub: string;
    centerLabel: string;
    centerName: string;
    centerAddress: string;
    multilingualTitle: string;
    multilingualDesc: string;
    formTitle: string;
    formSubtitle: string;
    fullName: string;
    mobileNumber: string;
    state: string;
    primaryCrop: string;
    landArea: string;
    messageLabel: string;
    messagePlaceholder: string;
    submitBtn: string;
    receivedTitle: string;
    receivedDesc: string;
    anotherQueryBtn: string;
  };
  finalCta: {
    eyebrow: string;
    headingStart: string;
    headingAccent: string;
    description: string;
    discoverSolutions: string;
  };
  footer: {
    description: string;
    builtFor: string;
    quickLinks: string;
    aiSolutions: string;
    getStarted: string;
    createAccount: string;
    signIn: string;
    copyright: string;
    privacyPolicy: string;
    termsConditions: string;
    close: string;
    privacyParagraphs: string[];
    termsParagraphs: string[];
    solutionLinks: { label: string; href: string }[];
  };
  dashboard: {
    tabs: Record<DashboardTab, string>;
    tabSubtitles: Record<DashboardTab, string>;
    sidebar: {
      backToHome: string;
      logout: string;
      collapse: string;
      expand: string;
    };
    topbar: {
      searchPlaceholder: string;
      noSearchMatches: string;
      notificationsTitle: string;
      markReviewed: string;
      noAlerts: string;
      farmerFallback: string;
      languageLabel: string;
      pickLocation: string;
    };
    hero: {
      welcomeEyebrow: string;
      subtitle: string;
      setupMyFarm: string;
      loadingWeather: string;
      todaysWeather: string;
      addLocationPrompt: string;
      addLocationBtn: string;
      weatherUnavailable: string;
      retry: string;
      humidity: string;
      wind: string;
      rainChance: string;
      forecastBtn: string;
      registeredFarmFallback: string;
    };
    overviewCards: {
      myCrops: string;
      cropSingular: string;
      cropPlural: string;
      noCropsSaved: string;
      addCropsPrompt: string;
      soilTypePending: string;
      manage: string;
      setUp: string;
      farmArea: string;
      acres: string;
      locationSaved: string;
      areaNotConfigured: string;
      registerAreaPrompt: string;
      irrigationPending: string;
      editFarm: string;
      addArea: string;
      weatherToday: string;
      locationNeeded: string;
      weatherUnavailable: string;
      pickLocationPrompt: string;
      liveOpenMeteo: string;
      forecast: string;
      activeFarmAlerts: string;
      criticalAttention: string;
      warning: string;
      allClear: string;
      noAlertsDetail: string;
      fromLiveChecks: string;
      monitoringActive: string;
      inspect: string;
    };
    quickActions: {
      title: string;
      subtitle: string;
      items: {
        title: string;
        description: string;
        actionLabel: string;
        targetTab: DashboardTab;
      }[];
    };
    aiAssistant: {
      badge: string;
      companionBadge: string;
      title: string;
      subtitle: string;
      fullSubtitle: string;
      placeholder: string;
      askBtn: string;
      connectedContext: string;
      farmLocationWeather: string;
      savedCropsAcreage: string;
      latestSoilRecord: string;
      notSavedInMyFarm: string;
      noCropsSaved: string;
      noSoilReport: string;
      yourQuestion: string;
      pendingTitle: string;
      pendingDesc: string;
      openSoilAnalysis: string;
      openWeatherIntel: string;
    };
    weatherCard: {
      loading: string;
      noLocationTitle: string;
      noLocationDesc: string;
      goToMyFarm: string;
      searchLocationTitle: string;
      selectNearbyTitle: string;
      retry: string;
      highLow: string;
      humidity: string;
      wind: string;
      fullWeather: string;
      hourlyTitle: string;
      dailyTitle: string;
      chartSubtitle: string;
      todayHourlyBtn: string;
      sevenDayBtn: string;
      generalAdvisoryPrefix: string;
      viewAllInsights: string;
    };
    soilOverview: {
      loading: string;
      summaryTitle: string;
      noReportRecorded: string;
      enterResultsBtn: string;
      analyzeCardTitle: string;
      analyzeCardDesc: string;
      openSoilAnalysisBtn: string;
      latestAssessmentTitle: string;
      measured: string;
      score: string;
      fullAnalysis: string;
      notMeasured: string;
      macronutrientTitle: string;
      viewReportHistory: string;
    };
    recentActivity: {
      title: string;
      subtitle: string;
      recentItemSingular: string;
      recentItemPlural: string;
      loading: string;
      emptyTitle: string;
      emptyDesc: string;
      setUpMyFarm: string;
      addSoilTest: string;
    };
    subViews: {
      backToOverview: string;
      cropRecTitle: string;
      cropRecSubtitle: string;
      savedFarmProfile: string;
      noFarmProfile: string;
      completeMyFarm: string;
      latestSoilData: string;
      noSoilTest: string;
      enterSoilResults: string;
      liveWeatherContext: string;
      weatherNotLoaded: string;
      openWeatherIntel: string;
      cropEngineTitle: string;
      cropEngineDesc: string;
      updateFarmProfile: string;
      diseaseTitle: string;
      diseaseSubtitle: string;
      selectLeafPhoto: string;
      photoFormatHint: string;
      visionStatusTitle: string;
      visionStatusDesc: string;
      kvkTip: string;
      farmInsightsTitle: string;
      farmInsightsSubtitle: string;
      weatherAdvisoriesTitle: string;
      fullWeatherLink: string;
      weatherAdvisoriesEmpty: string;
      soilRecTitle: string;
      fullSoilLink: string;
      soilRecEmpty: string;
      myProfileTitle: string;
      myProfileSubtitle: string;
      fullNameLabel: string;
      mobileLabel: string;
      mobilePlaceholder: string;
      savedFarmLabel: string;
      notConfiguredYet: string;
      editFarmDetailsLink: string;
      saving: string;
      saveProfileChanges: string;
      profileUpdatedSuccess: string;
      settingsTitle: string;
      settingsSubtitle: string;
      websiteThemeTitle: string;
      websiteThemeDesc: string;
      themeLight: string;
      themeDark: string;
      languageTitle: string;
      languageDesc: string;
      accountInfoTitle: string;
      accountInfoDesc: string;
      editProfileBtn: string;
      farmLocationTitle: string;
      farmLocationDesc: string;
      openMyFarmBtn: string;
    };
    footerCopy: string;
  };
}

export const TRANSLATIONS: Record<AppLanguage, TranslationBundle> = {
  en: {
    languageMeta: {
      popupTitle: 'Language Updated to English',
      popupDescription: 'AgroVeda AI website and dashboard text is now displayed in English.',
      selectLanguageLabel: 'Select Website Language',
      dismissLabel: 'Dismiss notification',
    },
    brand: {
      tagline: 'Smarter Farming. Better Tomorrow.',
      farmerDashboard: 'Farmer Dashboard',
      exploreFarmerDashboard: 'Explore Farmer Dashboard',
      quickFarmSetup: 'Quick Farm Setup',
    },
    nav: {
      home: 'Home',
      about: 'About Us',
      solutions: 'AI Solutions',
      technology: 'Our Technology',
      howItWorks: 'How AgroVeda Works',
      contact: 'Contact Us',
      switchThemeLight: 'Switch to light theme',
      switchThemeDark: 'Switch to dark theme',
      setLocation: 'Set Location',
      pickLocationTitle: 'Select location on map or live GPS',
    },
    hero: {
      headlineStart: 'Smart Agriculture for a',
      headlineAccent: 'Better Tomorrow',
      description:
        'Empowering farmers with AI-driven crop intelligence, soil analysis, smart recommendations and real-time agricultural insights.',
      exploreSolutions: 'Explore Solutions',
      discoverAgroveda: 'Discover AgroVeda',
      scroll: 'Scroll',
    },
    about: {
      eyebrow: 'ABOUT AGROVEDA AI',
      headingStart: 'Where Agricultural Wisdom Meets',
      headingAccent: 'Artificial Intelligence.',
      lead: 'AgroVeda AI brings together agricultural knowledge and modern artificial intelligence to help farmers make informed, data-driven farming decisions.',
      missionTitle: 'Our Mission',
      missionDesc:
        'To make intelligent agricultural insights accessible to farmers and support smarter, more sustainable farming practices.',
      visionTitle: 'Our Vision',
      visionDesc:
        'To contribute to a future where every farmer can make confident decisions through accessible technology, agricultural knowledge and AI-powered insights.',
      cta: 'Explore AI Solutions',
      imageCaption: 'Rooted in real agricultural fields, guided by modern intelligence.',
      soilStewardship: 'Field & Soil Stewardship',
    },
    solutions: {
      eyebrow: 'OUR INTELLIGENCE, YOUR ADVANTAGE',
      headingStart: 'Everything Your Farm Needs.',
      headingAccent: 'Powered by AI.',
      subheading:
        'Discover intelligent agricultural tools designed to help farmers make smarter decisions, improve productivity and grow sustainably.',
      exploreSolution: 'Explore Solution',
      items: [
        {
          id: 'ai-crop-disease-detection',
          title: 'AI Crop Disease Detection',
          category: 'Plant Health Screening',
          availability: 'Technology Preview',
          description:
            'Identify plant diseases using crop leaf images and receive actionable recommendations.',
        },
        {
          id: 'smart-crop-recommendation',
          title: 'Smart Crop Recommendation',
          category: 'Seasonal Planning',
          availability: 'Interactive Tool',
          description:
            'Get suitable crop suggestions based on soil conditions, location and environmental factors.',
        },
        {
          id: 'soil-health-analysis',
          title: 'Soil Health Analysis',
          category: 'Nutrient Diagnostics',
          availability: 'Available in Dashboard',
          description: 'Understand soil health, nutrient levels and fertilizer requirements.',
        },
        {
          id: 'weather-intelligence',
          title: 'Weather Intelligence',
          category: 'Micro-Climate Forecasts',
          availability: 'Available in Dashboard',
          description: 'Access weather insights, forecasts and agricultural alerts.',
        },
        {
          id: 'smart-farming-insights',
          title: 'Smart Farming Insights',
          category: 'Field Intelligence',
          availability: 'Platform Insights',
          description: 'Explore data-driven farming insights and intelligent recommendations.',
        },
      ],
    },
    technology: {
      eyebrow: 'Our Technology & Smart Farming Insights',
      headingStart: 'Real Field Data Turned Into',
      headingAccent: 'Clear Decisions',
      platformLabel: 'AgroVeda AI Platform',
      tabs: {
        soil: {
          label: 'Soil Diagnostics',
          title: 'Laboratory-Grounded Soil Health Analysis',
          summary:
            'AgroVeda AI never substitutes simulated numbers for real laboratory data. Enter Nitrogen, Phosphorus, Potassium, pH, Organic Carbon, and EC from your Soil Health Card—or request a soil lab test booking right from your dashboard.',
          points: [
            'Classifies NPK availability, acidity, alkalinity, and salinity ranges',
            'Distinguishes measured lab readings from missing or optional parameters',
            'Preserves historical test reports per user for season-by-season comparison',
          ],
          footnote:
            'General agronomic guidance · Always confirm major soil treatments with local experts',
        },
        weather: {
          label: 'Weather Intelligence',
          title: 'Geocoded Micro-Climate & Field Advisories',
          summary:
            'Powered by Open-Meteo meteorological and geocoding APIs, Weather Intelligence reads your saved state, district, and village automatically—translating temperature, wind, and 7-day rain probabilities into practical farm timing.',
          points: [
            'Live temperature, humidity, wind gusts, rainfall, and 7-day forecast',
            'Rule-based advisories for irrigation scheduling and foliar spray windows',
            'Manual location fallback available whenever village lookup needs refinement',
          ],
          footnote: 'General agricultural advisories · Designed alongside standard regional meteorology',
        },
        crop: {
          label: 'Crop & Disease AI',
          title: 'Seasonal Crop Matching & Preventive Screening',
          summary:
            'Unify soil texture, water access, and seasonal windows to evaluate suitable crops while keeping watch over humidity-driven disease conditions like rust and late blight.',
          points: [
            'Matches Kharif, Rabi, and Zaid varieties to soil and irrigation methods',
            'Flags high-humidity disease pressure windows before visible crop damage',
            'Stores personalized farm profile parameters securely per authenticated account',
          ],
          footnote: 'Tailored to your saved Farm Details · Private under row-level security',
        },
      },
    },
    howItWorks: {
      eyebrow: 'SIMPLE. SMART. SUSTAINABLE.',
      headingStart: 'Your Farming Journey,',
      headingAccent: 'Made Smarter.',
      subheading:
        'From understanding your farm to making confident decisions, AgroVeda AI helps you at every step.',
      journeyLabel: 'AgroVeda Journey',
      steps: [
        {
          stepNumber: '01',
          label: 'STEP 01',
          subtitle: 'Farm Onboarding',
          title: 'Create Your Farm Profile',
          description:
            'Farmers provide their location, soil details, crop information and farming requirements.',
        },
        {
          stepNumber: '02',
          label: 'STEP 02',
          subtitle: 'Unified Intelligence',
          title: 'Get AI-Powered Insights',
          description:
            'AgroVeda provides relevant crop recommendations, soil insights, disease analysis and weather information through its available AI features.',
        },
        {
          stepNumber: '03',
          label: 'STEP 03',
          subtitle: 'Confident Action',
          title: 'Make Smarter Decisions',
          description: 'Farmers use personalized insights to make informed agricultural decisions.',
        },
      ],
      bannerEyebrow: 'READY FOR YOUR FARM',
      bannerTitle: 'Start Your Smarter Farming Journey Today',
      bannerDesc:
        'Open your Farmer Dashboard to manage your farm profile, view local weather insights, and analyze soil health in one workspace.',
    },
    contact: {
      eyebrow: 'Contact Us',
      headingStart: 'Connect With',
      headingAccent: 'AgroVeda Agronomists',
      subheading:
        'Questions about setting up your farm profile, soil laboratory testing, or regional crop advisories? Send us a note.',
      channelsTitle: 'Official Farmer Support Channels',
      helplineLabel: 'Toll-Free Farmer Helpline',
      helplineHours: 'Mon – Sat · 6:00 AM – 9:00 PM IST',
      emailLabel: 'Advisory & Support Email',
      emailSub: 'Dedicated agronomist follow-up',
      centerLabel: 'AgriTech Research Center',
      centerName: 'Pusa Agricultural Complex',
      centerAddress: 'ICAR Road, New Delhi 110012, India',
      multilingualTitle: 'Multilingual Farmer Support',
      multilingualDesc:
        'Support available across Hindi, Marathi, Punjabi, Telugu, Tamil, Gujarati, Bengali, and English for field onboarding and soil report interpretation.',
      formTitle: 'Request Farm Advisory',
      formSubtitle:
        'Share your region and primary crop so we can connect you with relevant guidance.',
      fullName: 'Full Name *',
      mobileNumber: 'Mobile Number *',
      state: 'State',
      primaryCrop: 'Primary Crop',
      landArea: 'Land Area (Acres)',
      messageLabel: 'Farming Question or Message',
      messagePlaceholder: 'Share your soil condition, crop stage, or question...',
      submitBtn: 'Send Advisory Request',
      receivedTitle: 'Inquiry Received',
      receivedDesc:
        'Thank you for reaching out to AgroVeda AI. Our agricultural support team will review your farm context and respond shortly.',
      anotherQueryBtn: 'Submit Another Query',
    },
    finalCta: {
      eyebrow: 'AGROVEDA AI PLATFORM',
      headingStart: 'Your Farm Deserves',
      headingAccent: 'Smarter Decisions.',
      description:
        'Take the next step towards smarter farming with AI-powered agricultural insights from AgroVeda.',
      discoverSolutions: 'Discover Our Solutions',
    },
    footer: {
      description:
        'Bringing agricultural knowledge and artificial intelligence together for a smarter farming future.',
      builtFor: 'Built for modern precision agriculture',
      quickLinks: 'Quick Links',
      aiSolutions: 'AI Solutions',
      getStarted: 'Get Started',
      createAccount: 'Create Account',
      signIn: 'Sign In',
      copyright: 'Copyright © 2026 AgroVeda AI. All rights reserved.',
      privacyPolicy: 'Privacy Policy',
      termsConditions: 'Terms & Conditions',
      close: 'Close',
      privacyParagraphs: [
        'AgroVeda AI stores your account profile, farm location details, soil laboratory entries, and soil test booking requests securely per authenticated user account.',
        'Farm coordinates are used solely to fetch local agricultural weather forecasts and provide personalized insights inside your private Farmer Dashboard.',
      ],
      termsParagraphs: [
        'Insights displayed across AgroVeda AI—including weather advisories, nutrient evaluations, and crop suggestions—are general agricultural guidance and do not replace certified laboratory testing or local agronomy consultation.',
        'By creating an AgroVeda AI account, you agree to use the platform responsibly for agricultural planning and record keeping.',
      ],
      solutionLinks: [
        { label: 'Crop Recommendation', href: '#smart-crop-recommendation' },
        { label: 'Disease Detection', href: '#ai-crop-disease-detection' },
        { label: 'Soil Health Analysis', href: '#soil-health-analysis' },
        { label: 'Weather Intelligence', href: '#weather-intelligence' },
        { label: 'Smart Farming Insights', href: '#smart-farming-insights' },
      ],
    },
    dashboard: {
      tabs: {
        Overview: 'Overview',
        'My Farm': 'My Farm',
        'Crop Recommendation': 'Crop Recommendation',
        'Disease Detection': 'Disease Detection',
        'Soil Analysis': 'Soil Analysis',
        'Weather Intelligence': 'Weather Intelligence',
        'Farm Insights': 'Farm Insights',
        'AI Assistant': 'AI Assistant',
        'My Profile': 'My Profile',
        Settings: 'Settings',
      },
      tabSubtitles: {
        Overview: 'Summary, quick actions & AI companion',
        'My Farm': 'Location, acreage, soil texture & crops',
        'Crop Recommendation': 'Seasonal crops suited to your farm',
        'Disease Detection': 'Leaf health check & screening',
        'Soil Analysis': 'NPK, pH, EC analysis & soil test booking',
        'Weather Intelligence': 'Live temperature, rain & 7-day forecast',
        'Farm Insights': 'Combined soil & weather advisories',
        'AI Assistant': 'Ask AgroVeda AI farming questions',
        'My Profile': 'Farmer identity & contact details',
        Settings: 'Language, theme & account preferences',
      },
      sidebar: {
        backToHome: 'Back to Homepage',
        logout: 'Logout',
        collapse: 'Collapse sidebar',
        expand: 'Expand sidebar',
      },
      topbar: {
        searchPlaceholder: 'Search farm modules, soil, weather...',
        noSearchMatches: 'No dashboard modules matched',
        notificationsTitle: 'Farm Notifications',
        markReviewed: 'Mark reviewed',
        noAlerts: 'No active farm alerts right now.',
        farmerFallback: 'AgroVeda Farmer',
        languageLabel: 'Language',
        pickLocation: 'Pick Location',
      },
      hero: {
        welcomeEyebrow: 'WELCOME TO YOUR FARM',
        subtitle: "Your farm, your intelligence. Let's grow better together.",
        setupMyFarm: 'Set Up My Farm',
        loadingWeather: 'Loading real-time weather conditions for your farm...',
        todaysWeather: "Today's Farm Weather",
        addLocationPrompt:
          'Add your village or district in My Farm to activate live local weather.',
        addLocationBtn: 'Add Location',
        weatherUnavailable: 'Weather temporarily unavailable',
        retry: 'Retry',
        humidity: 'Humidity',
        wind: 'Wind',
        rainChance: 'Rain Chance',
        forecastBtn: 'Forecast',
        registeredFarmFallback: 'Your Registered Farm',
      },
      overviewCards: {
        myCrops: 'My Crops',
        cropSingular: 'Crop',
        cropPlural: 'Crops',
        noCropsSaved: 'No crops saved',
        addCropsPrompt: 'Add your active crops in My Farm to track them here.',
        soilTypePending: 'Soil type pending',
        manage: 'Manage',
        setUp: 'Set Up',
        farmArea: 'Farm Area',
        acres: 'Acres',
        locationSaved: 'Location saved',
        areaNotConfigured: 'Area not configured',
        registerAreaPrompt: 'Register your land size and location in My Farm.',
        irrigationPending: 'Irrigation pending',
        editFarm: 'Edit Farm',
        addArea: 'Add Area',
        weatherToday: 'Weather Today',
        locationNeeded: 'Location needed',
        weatherUnavailable: 'Weather unavailable',
        pickLocationPrompt: 'Open Weather Intelligence to pick your farm location.',
        liveOpenMeteo: 'Live Open-Meteo',
        forecast: 'Forecast',
        activeFarmAlerts: 'Active Farm Alerts',
        criticalAttention: 'Critical Attention',
        warning: 'Warning',
        allClear: 'All Clear',
        noAlertsDetail: 'No weather warnings or soil nutrient alerts flagged right now.',
        fromLiveChecks: 'From live farm checks',
        monitoringActive: 'Monitoring active',
        inspect: 'Inspect',
      },
      quickActions: {
        title: 'Quick Actions',
        subtitle: 'Jump straight into AgroVeda AI farm workflows',
        items: [
          {
            title: 'Get Crop Recommendations',
            description:
              'Review crop suitability aligned with your saved soil texture, irrigation, and season.',
            actionLabel: 'Explore Crops',
            targetTab: 'Crop Recommendation',
          },
          {
            title: 'Detect Crop Disease',
            description: 'Prepare leaf images and check plant health screening workflows.',
            actionLabel: 'Open Screening',
            targetTab: 'Disease Detection',
          },
          {
            title: 'Analyze Soil Health',
            description:
              'Enter Soil Health Card NPK & pH values or book a soil laboratory test.',
            actionLabel: 'Analyze Soil',
            targetTab: 'Soil Analysis',
          },
          {
            title: 'Check Weather',
            description:
              'View live micro-climate conditions, 7-day rain outlook, and spray windows.',
            actionLabel: 'View Forecast',
            targetTab: 'Weather Intelligence',
          },
        ],
      },
      aiAssistant: {
        badge: 'AgroVeda AI Assistant',
        companionBadge: 'AgroVeda AI Companion',
        title: 'Your Smart Farming Companion',
        subtitle: 'Get instant agricultural guidance powered by AgroVeda AI.',
        fullSubtitle:
          'Get instant agricultural guidance powered by AgroVeda AI. Ask questions tailored to your farm location, saved crops, and soil reports.',
        placeholder: 'Ask anything about your crops, soil or farming...',
        askBtn: 'Ask AI',
        connectedContext: 'Connected Farm Context Available to Assistant',
        farmLocationWeather: 'Farm Location & Weather',
        savedCropsAcreage: 'Saved Crops & Acreage',
        latestSoilRecord: 'Latest Soil Health Record',
        notSavedInMyFarm: 'Location not saved in My Farm',
        noCropsSaved: 'No crops saved yet in My Farm',
        noSoilReport: 'No laboratory soil report saved yet',
        yourQuestion: 'Your Question',
        pendingTitle: 'Live AI Chat Endpoint Pending Connection',
        pendingDesc:
          'To keep guidance trustworthy, AgroVeda AI does not generate simulated or fabricated responses. Once the server-side AI endpoint is connected, your questions will be answered directly using your saved farm profile, soil reports, and live weather data.',
        openSoilAnalysis: 'Open Soil Analysis',
        openWeatherIntel: 'Open Weather Intelligence',
      },
      weatherCard: {
        loading: 'Loading live Open-Meteo weather & hourly temperature forecast...',
        noLocationTitle: 'No saved farm location found',
        noLocationDesc:
          'Save your village, district, and state in My Farm or search manually below to unlock the live weather forecast.',
        goToMyFarm: 'Go to My Farm',
        searchLocationTitle: 'Search a Location for Weather',
        selectNearbyTitle: 'Select Nearby Location Manually',
        retry: 'Retry',
        highLow: 'High / Low',
        humidity: 'Humidity',
        wind: 'Wind',
        fullWeather: 'Full Weather',
        hourlyTitle: "Today's Temperature Curve (Hourly)",
        dailyTitle: '7-Day Temperature Trend',
        chartSubtitle:
          'Hover or tap any point on the curve for detailed temperature, humidity & wind telemetry',
        todayHourlyBtn: 'Today (Hourly)',
        sevenDayBtn: '7-Day Forecast',
        generalAdvisoryPrefix: 'General Agri-Advisory:',
        viewAllInsights: 'View All Insights →',
      },
      soilOverview: {
        loading: 'Loading your latest soil health assessment...',
        summaryTitle: 'Soil Health Summary',
        noReportRecorded: 'No laboratory soil test recorded yet',
        enterResultsBtn: 'Enter Soil Lab Results',
        analyzeCardTitle: 'Analyze Your Soil Health Card Values',
        analyzeCardDesc:
          'Enter your real Nitrogen (N), Phosphorus (P), Potassium (K), Soil pH, Organic Carbon, and EC test measurements to view visual diagnostics, track history, and receive soil management guidance.',
        openSoilAnalysisBtn: 'Open Soil Health Analysis',
        latestAssessmentTitle: 'Latest Soil Health Assessment',
        measured: 'measured',
        score: 'Score',
        fullAnalysis: 'Full Analysis',
        notMeasured: 'Not Measured',
        macronutrientTitle: 'Macronutrient Status (NPK)',
        viewReportHistory: 'View Report & History',
      },
      recentActivity: {
        title: 'Recent Activity',
        subtitle:
          'Soil reports, lab bookings, farm updates, and live weather advisories from your account',
        recentItemSingular: 'recent item',
        recentItemPlural: 'recent items',
        loading: 'Loading your farm activity...',
        emptyTitle: 'No farm activity recorded yet',
        emptyDesc:
          'Save your farm profile, enter a soil laboratory report, or check your local weather to see real updates tracked here.',
        setUpMyFarm: 'Set Up My Farm',
        addSoilTest: 'Add Soil Test',
      },
      subViews: {
        backToOverview: 'Back to Overview',
        cropRecTitle: 'Crop Recommendation',
        cropRecSubtitle:
          'Seasonal crop readiness based on your saved farm profile, soil parameters, and local weather.',
        savedFarmProfile: 'Saved Farm Profile',
        noFarmProfile: 'No farm profile saved yet.',
        completeMyFarm: 'Complete My Farm →',
        latestSoilData: 'Latest Soil Data',
        noSoilTest: 'No soil test report recorded yet.',
        enterSoilResults: 'Enter Soil Lab Results →',
        liveWeatherContext: 'Live Weather Context',
        weatherNotLoaded: 'Weather not loaded yet.',
        openWeatherIntel: 'Open Weather Intelligence →',
        cropEngineTitle: 'AI Crop Recommendation Engine Integration',
        cropEngineDesc:
          'Your saved farm profile, soil parameters, and local weather telemetry are ready above. Live AI-scored crop suitability rankings will appear here once the recommendation model endpoint is connected—no placeholder yields or simulated match scores are shown.',
        updateFarmProfile: 'Update Farm Profile',
        diseaseTitle: 'Disease Detection',
        diseaseSubtitle: 'Upload a clear crop leaf image for AI plant health screening.',
        selectLeafPhoto: 'Select a crop leaf photograph',
        photoFormatHint: 'PNG or JPG in bright natural daylight showing affected leaf areas',
        visionStatusTitle: 'Vision Screening Status',
        visionStatusDesc:
          'Leaf image preview is ready. Live plant disease classification requires connecting the backend vision model endpoint—no simulated or guessed diagnoses are displayed.',
        kvkTip:
          'Tip: Always confirm visible crop symptoms with your local Krishi Vigyan Kendra (KVK) or agronomist before applying sprays.',
        farmInsightsTitle: 'Farm Insights',
        farmInsightsSubtitle:
          'General agricultural advisories synthesized strictly from your live weather and recorded soil reports.',
        weatherAdvisoriesTitle: 'Weather-Based Field Advisories',
        fullWeatherLink: 'Full Weather →',
        weatherAdvisoriesEmpty:
          'Save your farm location in My Farm or select a location in Weather Intelligence to generate weather advisories.',
        soilRecTitle: 'Soil Health Recommendations',
        fullSoilLink: 'Full Soil Analysis →',
        soilRecEmpty:
          'Enter your soil laboratory test values in Soil Analysis to see tailored nutrient guidance here.',
        myProfileTitle: 'My Profile',
        myProfileSubtitle: 'Manage your authenticated AgroVeda AI farmer account details.',
        fullNameLabel: 'Full Name',
        mobileLabel: 'Mobile Number',
        mobilePlaceholder: '10-digit mobile number',
        savedFarmLabel: 'Saved Farm:',
        notConfiguredYet: 'Not configured yet',
        editFarmDetailsLink: 'Edit Farm Details →',
        saving: 'Saving...',
        saveProfileChanges: 'Save Profile Changes',
        profileUpdatedSuccess: 'Profile updated successfully!',
        settingsTitle: 'Settings',
        settingsSubtitle:
          'Manage your AgroVeda AI workspace, appearance theme, language, and account preferences.',
        websiteThemeTitle: 'Website Theme',
        websiteThemeDesc:
          'Switch between crisp Daylight and low-glare Dark Forest across the website and dashboard.',
        themeLight: 'Light',
        themeDark: 'Dark',
        languageTitle: 'Display Language Preference',
        languageDesc:
          'Choose your preferred language (English, हिन्दी, or मराठी) across the website and dashboard.',
        accountInfoTitle: 'Account & Contact Information',
        accountInfoDesc: 'Update your name or registered mobile number.',
        editProfileBtn: 'Edit Profile',
        farmLocationTitle: 'Farm Location & Land Holdings',
        farmLocationDesc: 'Manage your village, district, state, soil texture, and crops.',
        openMyFarmBtn: 'Open My Farm',
      },
      footerCopy: 'Copyright © 2026 AgroVeda AI',
    },
  },
  hi: {
    languageMeta: {
      popupTitle: 'भाषा बदलकर हिन्दी कर दी गई है',
      popupDescription: 'अब AgroVeda AI वेबसाइट और डैशबोर्ड की जानकारी हिन्दी में दिखाई जा रही है।',
      selectLanguageLabel: 'वेबसाइट की भाषा चुनें',
      dismissLabel: 'सूचना बंद करें',
    },
    brand: {
      tagline: 'स्मार्ट खेती। बेहतर कल।',
      farmerDashboard: 'किसान डैशबोर्ड',
      exploreFarmerDashboard: 'किसान डैशबोर्ड खोलें',
      quickFarmSetup: 'त्वरित खेत सेटअप',
    },
    nav: {
      home: 'होम',
      about: 'हमारे बारे में',
      solutions: 'AI समाधान',
      technology: 'हमारी तकनीक',
      howItWorks: 'AgroVeda कैसे काम करता है',
      contact: 'संपर्क करें',
      switchThemeLight: 'लाइट थीम पर बदलें',
      switchThemeDark: 'डार्क थीम पर बदलें',
      setLocation: 'स्थान चुनें',
      pickLocationTitle: 'मानचित्र या लाइव GPS से स्थान चुनें',
    },
    hero: {
      headlineStart: 'बेहतर कल के लिए',
      headlineAccent: 'स्मार्ट कृषि',
      description:
        'AI-आधारित फसल जानकारी, मिट्टी परीक्षण विश्लेषण, स्मार्ट सुझाव और रीयल-टाइम कृषि जानकारी के साथ किसानों को सशक्त बनाना।',
      exploreSolutions: 'समाधान देखें',
      discoverAgroveda: 'AgroVeda को जानें',
      scroll: 'नीचे देखें',
    },
    about: {
      eyebrow: 'AGROVEDA AI के बारे में',
      headingStart: 'जहाँ कृषि ज्ञान मिलता है',
      headingAccent: 'आर्टिफिशियल इंटेलिजेंस से।',
      lead: 'AgroVeda AI कृषि अनुभव और आधुनिक आर्टिफिशियल इंटेलिजेंस को एक साथ लाता है ताकि किसान डेटा-आधारित और सही निर्णय ले सकें।',
      missionTitle: 'हमारा मिशन',
      missionDesc:
        'किसानों तक सटीक कृषि जानकारी आसानी से पहुँचाना और स्मार्ट व टिकाऊ खेती का समर्थन करना।',
      visionTitle: 'हमारा दृष्टिकोण',
      visionDesc:
        'एक ऐसा भविष्य बनाना जहाँ हर किसान सरल तकनीक, कृषि ज्ञान और AI सुझावों की मदद से आत्मविश्वास के साथ निर्णय ले सके।',
      cta: 'AI समाधान देखें',
      imageCaption: 'असली खेतों से जुड़ा, आधुनिक तकनीक द्वारा मार्गदर्शित।',
      soilStewardship: 'खेत और मिट्टी संरक्षण',
    },
    solutions: {
      eyebrow: 'हमारी बुद्धिमत्ता, आपका लाभ',
      headingStart: 'आपके खेत की हर जरूरत।',
      headingAccent: 'AI द्वारा संचालित।',
      subheading:
        'ऐसे स्मार्ट कृषि उपकरण खोजें जो किसानों को बेहतर निर्णय लेने, उत्पादन बढ़ाने और टिकाऊ खेती करने में मदद करते हैं।',
      exploreSolution: 'समाधान देखें',
      items: [
        {
          id: 'ai-crop-disease-detection',
          title: 'AI फसल रोग पहचान',
          category: 'पौधा स्वास्थ्य जांच',
          availability: 'तकनीकी पूर्वावलोकन',
          description:
            'फसल की पत्तियों की तस्वीरों से पौधों के रोग पहचानें और उपयोगी सलाह प्राप्त करें।',
        },
        {
          id: 'smart-crop-recommendation',
          title: 'स्मार्ट फसल सुझाव',
          category: 'मौसमी योजना',
          availability: 'इंटरैक्टिव टूल',
          description:
            'मिट्टी की स्थिति, स्थान और मौसम के आधार पर उपयुक्त फसलों के सुझाव प्राप्त करें।',
        },
        {
          id: 'soil-health-analysis',
          title: 'मिट्टी स्वास्थ्य विश्लेषण',
          category: 'पोषक तत्व जांच',
          availability: 'डैशबोर्ड में उपलब्ध',
          description: 'मिट्टी की सेहत, पोषक तत्वों के स्तर और खाद की आवश्यकता को समझें।',
        },
        {
          id: 'weather-intelligence',
          title: 'मौसम बुद्धिमत्ता',
          category: 'स्थानीय मौसम पूर्वानुमान',
          availability: 'डैशबोर्ड में उपलब्ध',
          description: 'ताज़ा मौसम जानकारी, 7-दिन का पूर्वानुमान और कृषि अलर्ट प्राप्त करें।',
        },
        {
          id: 'smart-farming-insights',
          title: 'स्मार्ट खेती अंतर्दृष्टि',
          category: 'खेत विश्लेषण',
          availability: 'प्लेटफ़ॉर्म अंतर्दृष्टि',
          description: 'डेटा-आधारित कृषि विश्लेषण और उपयोगी सुझाव देखें।',
        },
      ],
    },
    technology: {
      eyebrow: 'हमारी तकनीक और स्मार्ट कृषि अंतर्दृष्टि',
      headingStart: 'खेत का असली डेटा,',
      headingAccent: 'स्पष्ट निर्णय में बदला',
      platformLabel: 'AgroVeda AI प्लेटफ़ॉर्म',
      tabs: {
        soil: {
          label: 'मिट्टी निदान',
          title: 'प्रयोगशाला-आधारित मिट्टी स्वास्थ्य विश्लेषण',
          summary:
            'AgroVeda AI कभी भी असली लैब डेटा की जगह नकली संख्याएँ नहीं दिखाता। अपने मृदा स्वास्थ्य कार्ड से नाइट्रोजन, फॉस्फोरस, पोटाश, pH, ऑर्गेनिक कार्बन और EC दर्ज करें—या डैशबोर्ड से लैब टेस्ट बुक करें।',
          points: [
            'NPK उपलब्धता, अम्लता, क्षारीयता और लवणता की सटीक श्रेणी दिखाता है',
            'मापे गए लैब मान और वैकल्पिक मापदंडों को स्पष्ट रूप से अलग रखता है',
            'हर मौसम की तुलना के लिए आपके पिछले परीक्षण रिकॉर्ड सुरक्षित रखता है',
          ],
          footnote: 'सामान्य कृषि मार्गदर्शन · बड़े मिट्टी उपचार से पहले स्थानीय विशेषज्ञ से परामर्श करें',
        },
        weather: {
          label: 'मौसम बुद्धिमत्ता',
          title: 'स्थान-आधारित सूक्ष्म-जलवायु और खेत सलाह',
          summary:
            'Open-Meteo मौसम API द्वारा संचालित, मौसम बुद्धिमत्ता आपके राज्य, जिले और गाँव को पढ़कर तापमान, हवा और 7-दिन की बारिश की संभावना को खेती के सही समय में बदलती है।',
          points: [
            'ताज़ा तापमान, नमी, हवा की गति, वर्षा और 7-दिन का पूर्वानुमान',
            'सिंचाई समय और छिड़काव (स्प्रे) के लिए नियम-आधारित कृषि सलाह',
            'आवश्यकता होने पर मैन्युअल स्थान चयन की सुविधा भी उपलब्ध',
          ],
          footnote: 'सामान्य कृषि सलाह · क्षेत्रीय मौसम विज्ञान मानकों के अनुरूप',
        },
        crop: {
          label: 'फसल एवं रोग AI',
          title: 'मौसमी फसल चयन और रोग रोकथाम जांच',
          summary:
            'मिट्टी की बनावट, सिंचाई स्रोत और मौसम के आधार पर उपयुक्त फसलों का मूल्यांकन करें तथा अधिक नमी से होने वाले रोगों पर नज़र रखें।',
          points: [
            'खरीफ, रबी और जायद फसलों को मिट्टी और सिंचाई पद्धति से जोड़ता है',
            'फसल नुकसान से पहले उच्च नमी वाले रोग जोखिम समय की चेतावनी देता है',
            'आपके खेत के विवरण को सुरक्षित रूप से खाते में सहेजता है',
          ],
          footnote: 'आपके सहेजे गए खेत विवरण पर आधारित · सुरक्षित खाता डेटा',
        },
      },
    },
    howItWorks: {
      eyebrow: 'सरल। स्मार्ट। टिकाऊ।',
      headingStart: 'आपकी खेती की यात्रा,',
      headingAccent: 'अब और स्मार्ट।',
      subheading:
        'अपने खेत को समझने से लेकर आत्मविश्वास से निर्णय लेने तक, AgroVeda AI हर कदम पर आपके साथ है।',
      journeyLabel: 'AgroVeda यात्रा',
      steps: [
        {
          stepNumber: '01',
          label: 'चरण 01',
          subtitle: 'खेत पंजीकरण',
          title: 'अपना खेत प्रोफ़ाइल बनाएँ',
          description: 'किसान अपना स्थान, मिट्टी का विवरण, फसल जानकारी और खेती की आवश्यकताएँ दर्ज करते हैं।',
        },
        {
          stepNumber: '02',
          label: 'चरण 02',
          subtitle: 'एकीकृत बुद्धिमत्ता',
          title: 'AI-आधारित सुझाव प्राप्त करें',
          description:
            'AgroVeda उपलब्ध AI सुविधाओं के माध्यम से उपयुक्त फसल सुझाव, मिट्टी विश्लेषण, रोग जांच और मौसम की जानकारी देता है।',
        },
        {
          stepNumber: '03',
          label: 'चरण 03',
          subtitle: 'सशक्त निर्णय',
          title: 'बेहतर कृषि निर्णय लें',
          description: 'किसान व्यक्तिगत सलाह का उपयोग करके सही समय पर सही खेती निर्णय लेते हैं।',
        },
      ],
      bannerEyebrow: 'आपके खेत के लिए तैयार',
      bannerTitle: 'आज ही अपनी स्मार्ट खेती की यात्रा शुरू करें',
      bannerDesc:
        'अपना खेत प्रोफ़ाइल संभालने, स्थानीय मौसम देखने और मिट्टी स्वास्थ्य का विश्लेषण करने के लिए किसान डैशबोर्ड खोलें।',
    },
    contact: {
      eyebrow: 'संपर्क करें',
      headingStart: 'जुड़ें',
      headingAccent: 'AgroVeda कृषि विशेषज्ञों से',
      subheading:
        'खेत प्रोफ़ाइल बनाने, मिट्टी लैब जांच या क्षेत्रीय फसल सलाह से जुड़े सवाल हैं? हमें संदेश भेजें।',
      channelsTitle: 'आधिकारिक किसान सहायता माध्यम',
      helplineLabel: 'टोल-फ्री किसान हेल्पलाइन',
      helplineHours: 'सोम – शनि · सुबह 6:00 – रात 9:00 IST',
      emailLabel: 'सलाह एवं सहायता ईमेल',
      emailSub: 'समर्पित कृषि विशेषज्ञ सहायता',
      centerLabel: 'कृषि तकनीक अनुसंधान केंद्र',
      centerName: 'पूसा कृषि परिसर',
      centerAddress: 'ICAR रोड, नई दिल्ली 110012, भारत',
      multilingualTitle: 'बहुभाषी किसान सहायता',
      multilingualDesc:
        'खेत सेटअप और मिट्टी रिपोर्ट समझने के लिए हिन्दी, मराठी, पंजाबी, तेलुगु, तमिल, गुजराती, बंगाली और अंग्रेज़ी में सहायता उपलब्ध है।',
      formTitle: 'कृषि सलाह का अनुरोध करें',
      formSubtitle:
        'अपना क्षेत्र और मुख्य फसल साझा करें ताकि हम आपको सही मार्गदर्शन से जोड़ सकें।',
      fullName: 'पूरा नाम *',
      mobileNumber: 'मोबाइल नंबर *',
      state: 'राज्य',
      primaryCrop: 'मुख्य फसल',
      landArea: 'भूमि क्षेत्र (एकड़)',
      messageLabel: 'खेती से जुड़ा प्रश्न या संदेश',
      messagePlaceholder: 'अपनी मिट्टी की स्थिति, फसल अवस्था या प्रश्न लिखें...',
      submitBtn: 'सलाह अनुरोध भेजें',
      receivedTitle: 'अनुरोध प्राप्त हुआ',
      receivedDesc:
        'AgroVeda AI से संपर्क करने के लिए धन्यवाद। हमारी कृषि सहायता टीम आपके विवरण की समीक्षा कर शीघ्र उत्तर देगी।',
      anotherQueryBtn: 'एक और प्रश्न भेजें',
    },
    finalCta: {
      eyebrow: 'AGROVEDA AI प्लेटफ़ॉर्म',
      headingStart: 'आपका खेत हकदार है',
      headingAccent: 'स्मार्ट निर्णयों का।',
      description:
        'AgroVeda के AI-आधारित कृषि सुझावों के साथ स्मार्ट खेती की ओर अगला कदम बढ़ाएँ।',
      discoverSolutions: 'हमारे समाधान देखें',
    },
    footer: {
      description: 'बेहतर कृषि भविष्य के लिए कृषि ज्ञान और आर्टिफिशियल इंटेलिजेंस का संगम।',
      builtFor: 'आधुनिक सटीक कृषि के लिए निर्मित',
      quickLinks: 'त्वरित लिंक',
      aiSolutions: 'AI समाधान',
      getStarted: 'शुरू करें',
      createAccount: 'खाता बनाएँ',
      signIn: 'साइन इन करें',
      copyright: 'कॉपीराइट © 2026 AgroVeda AI. सर्वाधिकार सुरक्षित।',
      privacyPolicy: 'गोपनीयता नीति',
      termsConditions: 'नियम एवं शर्तें',
      close: 'बंद करें',
      privacyParagraphs: [
        'AgroVeda AI आपकी खाता प्रोफ़ाइल, खेत स्थान विवरण, मिट्टी लैब रिपोर्ट और परीक्षण बुकिंग अनुरोध को प्रत्येक प्रमाणित खाते के लिए सुरक्षित रूप से संग्रहीत करता है।',
        'खेत के निर्देशांक केवल स्थानीय कृषि मौसम पूर्वानुमान लाने और आपके निजी किसान डैशबोर्ड में व्यक्तिगत जानकारी दिखाने के लिए उपयोग किए जाते हैं।',
      ],
      termsParagraphs: [
        'AgroVeda AI पर दिखाए गए मौसम परामर्श, पोषक तत्व मूल्यांकन और फसल सुझाव सामान्य कृषि मार्गदर्शन हैं और प्रमाणित प्रयोगशाला जांच या स्थानीय कृषि विशेषज्ञ के परामर्श का विकल्प नहीं हैं।',
        'AgroVeda AI खाता बनाकर, आप खेती योजना और रिकॉर्ड रखने के लिए इस प्लेटफ़ॉर्म का जिम्मेदारी से उपयोग करने की सहमति देते हैं।',
      ],
      solutionLinks: [
        { label: 'फसल सुझाव', href: '#smart-crop-recommendation' },
        { label: 'रोग पहचान', href: '#ai-crop-disease-detection' },
        { label: 'मिट्टी स्वास्थ्य विश्लेषण', href: '#soil-health-analysis' },
        { label: 'मौसम बुद्धिमत्ता', href: '#weather-intelligence' },
        { label: 'स्मार्ट खेती अंतर्दृष्टि', href: '#smart-farming-insights' },
      ],
    },
    dashboard: {
      tabs: {
        Overview: 'सारांश (Overview)',
        'My Farm': 'मेरा खेत',
        'Crop Recommendation': 'फसल सुझाव',
        'Disease Detection': 'रोग पहचान',
        'Soil Analysis': 'मिट्टी विश्लेषण',
        'Weather Intelligence': 'मौसम बुद्धिमत्ता',
        'Farm Insights': 'खेत अंतर्दृष्टि',
        'AI Assistant': 'AI सहायक',
        'My Profile': 'मेरी प्रोफ़ाइल',
        Settings: 'सेटिंग्स',
      },
      tabSubtitles: {
        Overview: 'सारांश, त्वरित कार्य और AI साथी',
        'My Farm': 'स्थान, क्षेत्रफल, मिट्टी और फसलें',
        'Crop Recommendation': 'आपके खेत के अनुकूल मौसमी फसलें',
        'Disease Detection': 'पत्ती स्वास्थ्य जांच और स्क्रीनिंग',
        'Soil Analysis': 'NPK, pH, EC विश्लेषण और लैब बुकिंग',
        'Weather Intelligence': 'ताज़ा तापमान, वर्षा और 7-दिन का पूर्वानुमान',
        'Farm Insights': 'मिट्टी और मौसम आधारित संयुक्त सलाह',
        'AI Assistant': 'AgroVeda AI से खेती के सवाल पूछें',
        'My Profile': 'किसान पहचान और संपर्क विवरण',
        Settings: 'भाषा, थीम और खाता प्राथमिकताएँ',
      },
      sidebar: {
        backToHome: 'होमपेज पर वापस जाएँ',
        logout: 'लॉग आउट',
        collapse: 'साइडबार छोटा करें',
        expand: 'साइडबार बड़ा करें',
      },
      topbar: {
        searchPlaceholder: 'मॉड्यूल, मिट्टी, मौसम खोजें...',
        noSearchMatches: 'कोई मॉड्यूल नहीं मिला',
        notificationsTitle: 'खेत सूचनाएँ',
        markReviewed: 'पठित चिह्नित करें',
        noAlerts: 'अभी कोई सक्रिय खेत अलर्ट नहीं है।',
        farmerFallback: 'AgroVeda किसान',
        languageLabel: 'भाषा',
        pickLocation: 'स्थान चुनें',
      },
      hero: {
        welcomeEyebrow: 'आपके खेत में स्वागत है',
        subtitle: 'आपका खेत, आपकी समझ। आइए मिलकर बेहतर उगाएँ।',
        setupMyFarm: 'मेरा खेत सेट करें',
        loadingWeather: 'आपके खेत का रीयल-टाइम मौसम लोड हो रहा है...',
        todaysWeather: 'आज का खेत मौसम',
        addLocationPrompt: 'ताज़ा स्थानीय मौसम देखने के लिए मेरा खेत में अपना गाँव या जिला जोड़ें।',
        addLocationBtn: 'स्थान जोड़ें',
        weatherUnavailable: 'मौसम अस्थायी रूप से अनुपलब्ध है',
        retry: 'पुनः प्रयास करें',
        humidity: 'नमी',
        wind: 'हवा',
        rainChance: 'वर्षा संभावना',
        forecastBtn: 'पूर्वानुमान',
        registeredFarmFallback: 'आपका पंजीकृत खेत',
      },
      overviewCards: {
        myCrops: 'मेरी फसलें',
        cropSingular: 'फसल',
        cropPlural: 'फसलें',
        noCropsSaved: 'कोई फसल सहेजी नहीं गई',
        addCropsPrompt: 'यहाँ देखने के लिए मेरा खेत में अपनी सक्रिय फसलें जोड़ें।',
        soilTypePending: 'मिट्टी का प्रकार लंबित',
        manage: 'प्रबंधित करें',
        setUp: 'सेट करें',
        farmArea: 'खेत क्षेत्रफल',
        acres: 'एकड़',
        locationSaved: 'स्थान सहेजा गया',
        areaNotConfigured: 'क्षेत्रफल दर्ज नहीं है',
        registerAreaPrompt: 'मेरा खेत में भूमि का आकार और स्थान दर्ज करें।',
        irrigationPending: 'सिंचाई विवरण लंबित',
        editFarm: 'खेत संपादित करें',
        addArea: 'क्षेत्रफल जोड़ें',
        weatherToday: 'आज का मौसम',
        locationNeeded: 'स्थान आवश्यक',
        weatherUnavailable: 'मौसम अनुपलब्ध',
        pickLocationPrompt: 'अपना स्थान चुनने के लिए मौसम बुद्धिमत्ता खोलें।',
        liveOpenMeteo: 'लाइव Open-Meteo',
        forecast: 'पूर्वानुमान',
        activeFarmAlerts: 'सक्रिय खेत अलर्ट',
        criticalAttention: 'तत्काल ध्यान दें',
        warning: 'चेतावनी',
        allClear: 'सब ठीक है',
        noAlertsDetail: 'अभी कोई मौसम चेतावनी या मिट्टी अलर्ट नहीं है।',
        fromLiveChecks: 'लाइव जांच से प्राप्त',
        monitoringActive: 'निगरानी सक्रिय',
        inspect: 'जांचें',
      },
      quickActions: {
        title: 'त्वरित कार्य',
        subtitle: 'AgroVeda AI के प्रमुख कृषि कार्यों पर सीधे जाएँ',
        items: [
          {
            title: 'फसल सुझाव प्राप्त करें',
            description: 'अपनी मिट्टी, सिंचाई और मौसम के अनुसार उपयुक्त फसलों की समीक्षा करें।',
            actionLabel: 'फसलें देखें',
            targetTab: 'Crop Recommendation',
          },
          {
            title: 'फसल रोग पहचानें',
            description: 'पत्ती की तस्वीर अपलोड करें और पौधों के स्वास्थ्य की जांच करें।',
            actionLabel: 'जांच खोलें',
            targetTab: 'Disease Detection',
          },
          {
            title: 'मिट्टी स्वास्थ्य विश्लेषण',
            description: 'मृदा स्वास्थ्य कार्ड के NPK और pH मान दर्ज करें या लैब टेस्ट बुक करें।',
            actionLabel: 'मिट्टी जांचें',
            targetTab: 'Soil Analysis',
          },
          {
            title: 'मौसम देखें',
            description: 'लाइव तापमान, 7-दिन की बारिश का अनुमान और स्प्रे समय देखें।',
            actionLabel: 'पूर्वानुमान देखें',
            targetTab: 'Weather Intelligence',
          },
        ],
      },
      aiAssistant: {
        badge: 'AgroVeda AI सहायक',
        companionBadge: 'AgroVeda AI साथी',
        title: 'आपका स्मार्ट खेती साथी',
        subtitle: 'AgroVeda AI द्वारा तुरंत कृषि मार्गदर्शन प्राप्त करें।',
        fullSubtitle:
          'AgroVeda AI से तुरंत कृषि मार्गदर्शन पाएं। अपने खेत के स्थान, फसलों और मिट्टी रिपोर्ट के अनुसार सवाल पूछें।',
        placeholder: 'अपनी फसल, मिट्टी या खेती के बारे में कुछ भी पूछें...',
        askBtn: 'AI से पूछें',
        connectedContext: 'सहायक के लिए उपलब्ध खेत जानकारी',
        farmLocationWeather: 'खेत का स्थान और मौसम',
        savedCropsAcreage: 'सहेजी गई फसलें व क्षेत्रफल',
        latestSoilRecord: 'नवीनतम मिट्टी स्वास्थ्य रिकॉर्ड',
        notSavedInMyFarm: 'मेरा खेत में स्थान सहेजा नहीं गया',
        noCropsSaved: 'मेरा खेत में अभी कोई फसल नहीं है',
        noSoilReport: 'अभी कोई मिट्टी लैब रिपोर्ट सहेजी नहीं गई',
        yourQuestion: 'आपका प्रश्न',
        pendingTitle: 'लाइव AI चैट कनेक्शन प्रतीक्षारत',
        pendingDesc:
          'विश्वसनीय सलाह के लिए AgroVeda AI नकली उत्तर नहीं बनाता। सर्वर-साइड AI एंडपॉइंट जुड़ते ही आपके खेत, मिट्टी रिपोर्ट और लाइव मौसम के आधार पर सीधे उत्तर मिलेंगे।',
        openSoilAnalysis: 'मिट्टी विश्लेषण खोलें',
        openWeatherIntel: 'मौसम बुद्धिमत्ता खोलें',
      },
      weatherCard: {
        loading: 'लाइव Open-Meteo मौसम और प्रति घंटा तापमान पूर्वानुमान लोड हो रहा है...',
        noLocationTitle: 'कोई सहेजा गया खेत स्थान नहीं मिला',
        noLocationDesc:
          'लाइव मौसम पूर्वानुमान देखने के लिए मेरा खेत में गाँव, जिला और राज्य सहेजें या नीचे खोजें।',
        goToMyFarm: 'मेरा खेत पर जाएँ',
        searchLocationTitle: 'मौसम के लिए स्थान खोजें',
        selectNearbyTitle: 'नज़दीकी स्थान मैन्युअल रूप से चुनें',
        retry: 'पुनः प्रयास करें',
        highLow: 'अधिकतम / न्यूनतम',
        humidity: 'नमी',
        wind: 'हवा',
        fullWeather: 'पूरा मौसम',
        hourlyTitle: 'आज का तापमान ग्राफ (प्रति घंटा)',
        dailyTitle: '7-दिन का तापमान रुझान',
        chartSubtitle: 'विस्तृत तापमान, नमी और हवा की जानकारी के लिए ग्राफ के किसी बिंदु पर टैप करें',
        todayHourlyBtn: 'आज (प्रति घंटा)',
        sevenDayBtn: '7-दिन पूर्वानुमान',
        generalAdvisoryPrefix: 'सामान्य कृषि सलाह:',
        viewAllInsights: 'सभी सुझाव देखें →',
      },
      soilOverview: {
        loading: 'आपका नवीनतम मिट्टी स्वास्थ्य मूल्यांकन लोड हो रहा है...',
        summaryTitle: 'मिट्टी स्वास्थ्य सारांश',
        noReportRecorded: 'अभी कोई मिट्टी लैब परीक्षण दर्ज नहीं है',
        enterResultsBtn: 'मिट्टी लैब मान दर्ज करें',
        analyzeCardTitle: 'अपने मृदा स्वास्थ्य कार्ड के मान विश्लेषण करें',
        analyzeCardDesc:
          'विज़ुअल निदान देखने, इतिहास ट्रैक करने और मिट्टी प्रबंधन सलाह पाने के लिए नाइट्रोजन (N), फॉस्फोरस (P), पोटाश (K), pH, ऑर्गेनिक कार्बन और EC मान दर्ज करें।',
        openSoilAnalysisBtn: 'मिट्टी स्वास्थ्य विश्लेषण खोलें',
        latestAssessmentTitle: 'नवीनतम मिट्टी स्वास्थ्य मूल्यांकन',
        measured: 'मापे गए',
        score: 'स्कोर',
        fullAnalysis: 'पूरा विश्लेषण',
        notMeasured: 'मापा नहीं गया',
        macronutrientTitle: 'प्रमुख पोषक तत्व स्थिति (NPK)',
        viewReportHistory: 'रिपोर्ट और इतिहास देखें',
      },
      recentActivity: {
        title: 'हाल की गतिविधि',
        subtitle: 'आपके खाते की मिट्टी रिपोर्ट, लैब बुकिंग, खेत अपडेट और मौसम सलाह',
        recentItemSingular: 'हाल की गतिविधि',
        recentItemPlural: 'हाल की गतिविधियाँ',
        loading: 'आपकी खेत गतिविधि लोड हो रही है...',
        emptyTitle: 'अभी कोई खेत गतिविधि दर्ज नहीं है',
        emptyDesc:
          'यहाँ वास्तविक अपडेट देखने के लिए अपना खेत प्रोफ़ाइल सहेजें, मिट्टी रिपोर्ट दर्ज करें या स्थानीय मौसम जांचें।',
        setUpMyFarm: 'मेरा खेत सेट करें',
        addSoilTest: 'मिट्टी परीक्षण जोड़ें',
      },
      subViews: {
        backToOverview: 'सारांश पर वापस जाएँ',
        cropRecTitle: 'फसल सुझाव',
        cropRecSubtitle: 'आपके खेत प्रोफ़ाइल, मिट्टी मानकों और स्थानीय मौसम के आधार पर फसल उपयुक्तता।',
        savedFarmProfile: 'सहेजी गई खेत प्रोफ़ाइल',
        noFarmProfile: 'अभी कोई खेत प्रोफ़ाइल सहेजी नहीं गई है।',
        completeMyFarm: 'मेरा खेत पूरा करें →',
        latestSoilData: 'नवीनतम मिट्टी डेटा',
        noSoilTest: 'अभी कोई मिट्टी रिपोर्ट दर्ज नहीं है।',
        enterSoilResults: 'मिट्टी लैब मान दर्ज करें →',
        liveWeatherContext: 'लाइव मौसम संदर्भ',
        weatherNotLoaded: 'मौसम अभी लोड नहीं हुआ है।',
        openWeatherIntel: 'मौसम बुद्धिमत्ता खोलें →',
        cropEngineTitle: 'AI फसल सुझाव इंजन एकीकरण',
        cropEngineDesc:
          'आपकी खेत प्रोफ़ाइल, मिट्टी मानक और मौसम डेटा ऊपर तैयार है। मॉडल एंडपॉइंट जुड़ते ही यहाँ लाइव फसल रैंकिंग दिखेगी—कोई काल्पनिक उपज डेटा नहीं दिखाया जाता।',
        updateFarmProfile: 'खेत प्रोफ़ाइल अपडेट करें',
        diseaseTitle: 'रोग पहचान',
        diseaseSubtitle: 'AI पौधा स्वास्थ्य जांच के लिए स्पष्ट फसल पत्ती की तस्वीर अपलोड करें।',
        selectLeafPhoto: 'फसल की पत्ती की तस्वीर चुनें',
        photoFormatHint: 'प्रभावित पत्ती क्षेत्र दिखाते हुए उजाले में PNG या JPG चुनें',
        visionStatusTitle: 'विज़न स्क्रीनिंग स्थिति',
        visionStatusDesc:
          'पत्ती की तस्वीर तैयार है। लाइव रोग वर्गीकरण के लिए बैकएंड विज़न मॉडल कनेक्शन आवश्यक है—कोई अनुमानित निदान नहीं दिखाया जाता।',
        kvkTip:
          'सुझाव: किसी भी छिड़काव से पहले फसल लक्षणों की पुष्टि अपने नजदीकी कृषि विज्ञान केंद्र (KVK) से अवश्य करें।',
        farmInsightsTitle: 'खेत अंतर्दृष्टि',
        farmInsightsSubtitle: 'आपके लाइव मौसम और मिट्टी रिपोर्ट से तैयार सामान्य कृषि सलाह।',
        weatherAdvisoriesTitle: 'मौसम-आधारित खेत सलाह',
        fullWeatherLink: 'पूरा मौसम →',
        weatherAdvisoriesEmpty:
          'मौसम सलाह पाने के लिए मेरा खेत में स्थान सहेजें या मौसम बुद्धिमत्ता में स्थान चुनें।',
        soilRecTitle: 'मिट्टी स्वास्थ्य सुझाव',
        fullSoilLink: 'पूरा मिट्टी विश्लेषण →',
        soilRecEmpty:
          'पोषक तत्व मार्गदर्शन देखने के लिए मिट्टी विश्लेषण में अपने लैब परीक्षण मान दर्ज करें।',
        myProfileTitle: 'मेरी प्रोफ़ाइल',
        myProfileSubtitle: 'अपने AgroVeda AI किसान खाते का विवरण प्रबंधित करें।',
        fullNameLabel: 'पूरा नाम',
        mobileLabel: 'मोबाइल नंबर',
        mobilePlaceholder: '10-अंकीय मोबाइल नंबर',
        savedFarmLabel: 'सहेजा गया खेत:',
        notConfiguredYet: 'अभी सेट नहीं किया गया',
        editFarmDetailsLink: 'खेत विवरण संपादित करें →',
        saving: 'सहेजा जा रहा है...',
        saveProfileChanges: 'प्रोफ़ाइल बदलाव सहेजें',
        profileUpdatedSuccess: 'प्रोफ़ाइल सफलतापूर्वक अपडेट हो गई!',
        settingsTitle: 'सेटिंग्स',
        settingsSubtitle: 'अपने AgroVeda AI कार्यक्षेत्र, थीम, भाषा और खाता प्राथमिकताओं को प्रबंधित करें।',
        websiteThemeTitle: 'वेबसाइट थीम',
        websiteThemeDesc: 'वेबसाइट और डैशबोर्ड में दिन (लाइट) या डार्क फ़ॉरेस्ट थीम चुनें।',
        themeLight: 'लाइट',
        themeDark: 'डार्क',
        languageTitle: 'प्रदर्शन भाषा प्राथमिकता',
        languageDesc: 'वेबसाइट और डैशबोर्ड के लिए अपनी पसंदीदा भाषा (English, हिन्दी, या मराठी) चुनें।',
        accountInfoTitle: 'खाता और संपर्क जानकारी',
        accountInfoDesc: 'अपना नाम या पंजीकृत मोबाइल नंबर अपडेट करें।',
        editProfileBtn: 'प्रोफ़ाइल संपादित करें',
        farmLocationTitle: 'खेत स्थान और भूमि विवरण',
        farmLocationDesc: 'अपना गाँव, जिला, राज्य, मिट्टी का प्रकार और फसलें प्रबंधित करें।',
        openMyFarmBtn: 'मेरा खेत खोलें',
      },
      footerCopy: 'कॉपीराइट © 2026 AgroVeda AI',
    },
  },
  mr: {
    languageMeta: {
      popupTitle: 'भाषा बदलून मराठी केली आहे',
      popupDescription: 'आता AgroVeda AI वेबसाइट आणि डॅशबोर्डवरील माहिती मराठीत दिसत आहे.',
      selectLanguageLabel: 'वेबसाइटची भाषा निवडा',
      dismissLabel: 'सूचना बंद करा',
    },
    brand: {
      tagline: 'स्मार्ट शेती. उज्ज्वल उद्या.',
      farmerDashboard: 'शेतकरी डॅशबोर्ड',
      exploreFarmerDashboard: 'शेतकरी डॅशबोर्ड पहा',
      quickFarmSetup: 'जलद शेत सेटअप',
    },
    nav: {
      home: 'मुख्यपृष्ठ',
      about: 'आमच्याबद्दल',
      solutions: 'AI उपाय',
      technology: 'आमचे तंत्रज्ञान',
      howItWorks: 'AgroVeda कसे कार्य करते',
      contact: 'संपर्क साधा',
      switchThemeLight: 'लाइट थीम निवडा',
      switchThemeDark: 'डार्क थीम निवडा',
      setLocation: 'स्थान निवडा',
      pickLocationTitle: 'नकाशा किंवा थेट GPS वरून स्थान निवडा',
    },
    hero: {
      headlineStart: 'उज्ज्वल उद्यासाठी',
      headlineAccent: 'स्मार्ट शेती',
      description:
        'AI-आधारित पीक बुद्धिमत्ता, माती परीक्षण विश्लेषण, अचूक शिफारसी आणि थेट कृषी माहितीद्वारे शेतकऱ्यांना सक्षम करणे.',
      exploreSolutions: 'उपाय पहा',
      discoverAgroveda: 'AgroVeda जाणून घ्या',
      scroll: 'खाली पहा',
    },
    about: {
      eyebrow: 'AGROVEDA AI बद्दल',
      headingStart: 'जेव्हा शेतीचे ज्ञान भेटते',
      headingAccent: 'आर्टिफिशियल इंटेलिजन्सला.',
      lead: 'AgroVeda AI पारंपरिक कृषी ज्ञान आणि आधुनिक आर्टिफिशियल इंटेलिजन्स यांना एकत्र आणते जेणेकरून शेतकरी अचूक, माहितीपूर्ण निर्णय घेऊ शकतील.',
      missionTitle: 'आमचे ध्येय',
      missionDesc:
        'शेतकऱ्यांपर्यंत स्मार्ट कृषी माहिती सहज पोहोचवणे आणि शाश्वत, प्रगत शेतीला पाठबळ देणे.',
      visionTitle: 'आमची दृष्टी',
      visionDesc:
        'असे भविष्य घडवणे जिथे प्रत्येक शेतकरी सुलभ तंत्रज्ञान, कृषी ज्ञान आणि AI सल्ल्याच्या मदतीने आत्मविश्वासाने निर्णय घेऊ शकेल.',
      cta: 'AI उपाय पहा',
      imageCaption: 'खऱ्या शेताशी जोडलेले, आधुनिक बुद्धिमत्तेचे मार्गदर्शन.',
      soilStewardship: 'शेत व माती संवर्धन',
    },
    solutions: {
      eyebrow: 'आमची बुद्धिमत्ता, तुमचा फायदा',
      headingStart: 'तुमच्या शेतासाठी सर्व काही.',
      headingAccent: 'AI द्वारे संचालित.',
      subheading:
        'शेतकऱ्यांना स्मार्ट निर्णय घेण्यासाठी, उत्पादन वाढवण्यासाठी आणि शाश्वत शेतीसाठी बनवलेली आधुनिक कृषी साधने.',
      exploreSolution: 'उपाय पहा',
      items: [
        {
          id: 'ai-crop-disease-detection',
          title: 'AI पीक रोग ओळख',
          category: 'पिकांचे आरोग्य तपासणी',
          availability: 'तंत्रज्ञान पूर्वावलोकन',
          description: 'पिकांच्या पानांच्या छायाचित्रांवरून रोग ओळखा आणि योग्य उपाययोजना मिळवा.',
        },
        {
          id: 'smart-crop-recommendation',
          title: 'स्मार्ट पीक शिफारस',
          category: 'हंगामी नियोजन',
          availability: 'परस्परसंवादी साधन',
          description:
            'मातीची स्थिती, स्थान आणि हवामानानुसार योग्य पिकांच्या शिफारसी मिळवा.',
        },
        {
          id: 'soil-health-analysis',
          title: 'माती आरोग्य विश्लेषण',
          category: 'पोषक तत्वे तपासणी',
          availability: 'डॅशबोर्डमध्ये उपलब्ध',
          description: 'मातीचे आरोग्य, पोषक तत्वांची पातळी आणि खतांची गरज समजून घ्या.',
        },
        {
          id: 'weather-intelligence',
          title: 'हवामान बुद्धिमत्ता',
          category: 'स्थानिक हवामान अंदाज',
          availability: 'डॅशबोर्डमध्ये उपलब्ध',
          description: 'थेट हवामान माहिती, 7 दिवसांचा अंदाज आणि कृषी सूचना मिळवा.',
        },
        {
          id: 'smart-farming-insights',
          title: 'स्मार्ट शेती अंतर्दृष्टी',
          category: 'शेत विश्लेषण',
          availability: 'प्लॅटफॉर्म अंतर्दृष्टी',
          description: 'डेटा-आधारित शेती माहिती आणि उपयुक्त सल्ले पहा.',
        },
      ],
    },
    technology: {
      eyebrow: 'आमचे तंत्रज्ञान आणि स्मार्ट शेती अंतर्दृष्टी',
      headingStart: 'शेतातील खऱ्या डेटाचे रूपांतर',
      headingAccent: 'स्पष्ट निर्णयांमध्ये',
      platformLabel: 'AgroVeda AI प्लॅटफॉर्म',
      tabs: {
        soil: {
          label: 'माती निदान',
          title: 'प्रयोगशाळा-आधारित माती आरोग्य विश्लेषण',
          summary:
            'AgroVeda AI कधीही खऱ्या प्रयोगशाळा डेटाऐवजी बनावट आकडे दाखवत नाही. तुमच्या मृदा आरोग्य पत्रिकेतील नायट्रोजन, फॉस्फरस, पोटॅशियम, pH, सेंद्रिय कर्ब आणि EC मूल्ये भरा—किंवा डॅशबोर्डवरून लॅब तपासणी बुक करा.',
          points: [
            'NPK उपलब्धता, आम्लता, क्षारता यांचे अचूक वर्गीकरण करते',
            'मोजलेले प्रयोगशाळा वाचन आणि पर्यायी नोंदी स्पष्टपणे वेगळ्या ठेवते',
            'हंगामनिहाय तुलनेसाठी तुमचे मागील तपासणी अहवाल जतन करते',
          ],
          footnote: 'सामान्य कृषी मार्गदर्शन · मोठ्या माती उपचारांपूर्वी स्थानिक तज्ञांचा सल्ला घ्या',
        },
        weather: {
          label: 'हवामान बुद्धिमत्ता',
          title: 'स्थान-आधारित हवामान आणि शेत सल्ला',
          summary:
            'Open-Meteo हवामान API वर आधारित, हवामान बुद्धिमत्ता तुमचे राज्य, जिल्हा आणि गाव ओळखून तापमान, वारा आणि 7 दिवसांच्या पावसाच्या शक्यतेनुसार शेतीच्या कामांचे योग्य नियोजन सुचवते.',
          points: [
            'थेट तापमान, आर्द्रता, वाऱ्याचा वेग, पाऊस आणि 7 दिवसांचा अंदाज',
            'सिंचन वेळापत्रक आणि फवारणीसाठी नियम-आधारित कृषी सल्ला',
            'गरज भासल्यास मॅन्युअल स्थान निवडण्याचा पर्याय उपलब्ध',
          ],
          footnote: 'सामान्य कृषी सूचना · प्रादेशिक हवामानशास्त्र मानकांनुसार',
        },
        crop: {
          label: 'पीक व रोग AI',
          title: 'हंगामी पीक निवड आणि प्रतिबंधात्मक तपासणी',
          summary:
            'मातीचा पोत, सिंचन सुविधा आणि हंगामानुसार योग्य पिकांचे मूल्यांकन करा आणि जास्त आर्द्रतेमुळे होणाऱ्या रोगांवर लक्ष ठेवा.',
          points: [
            'खरीप, रब्बी आणि उन्हाळी पिकांची माती व सिंचन पद्धतीशी सांगड घालते',
            'पिकांचे नुकसान होण्यापूर्वी उच्च आर्द्रतेच्या रोग धोक्याची सूचना देते',
            'तुमची शेत माहिती तुमच्या खात्यात सुरक्षितपणे साठवते',
          ],
          footnote: 'तुमच्या जतन केलेल्या शेत तपशीलांवर आधारित · सुरक्षित खाते डेटा',
        },
      },
    },
    howItWorks: {
      eyebrow: 'सोपे. स्मार्ट. शाश्वत.',
      headingStart: 'तुमचा शेतीचा प्रवास,',
      headingAccent: 'अधिक स्मार्ट.',
      subheading:
        'तुमचे शेत समजून घेण्यापासून आत्मविश्वासाने निर्णय घेण्यापर्यंत, AgroVeda AI प्रत्येक टप्प्यावर मदत करते.',
      journeyLabel: 'AgroVeda प्रवास',
      steps: [
        {
          stepNumber: '01',
          label: 'टप्पा 01',
          subtitle: 'शेत नोंदणी',
          title: 'तुमचे शेत प्रोफाइल तयार करा',
          description: 'शेतकरी आपले स्थान, मातीचा तपशील, पिकांची माहिती आणि शेतीच्या गरजा नोंदवतात.',
        },
        {
          stepNumber: '02',
          label: 'टप्पा 02',
          subtitle: 'एकत्रित बुद्धिमत्ता',
          title: 'AI-आधारित सल्ला मिळवा',
          description:
            'AgroVeda उपलब्ध AI वैशिष्ट्यांद्वारे योग्य पीक शिफारसी, माती विश्लेषण, रोग तपासणी आणि हवामान माहिती देते.',
        },
        {
          stepNumber: '03',
          label: 'टप्पा 03',
          subtitle: 'अचूक कृती',
          title: 'स्मार्ट निर्णय घ्या',
          description: 'शेतकरी वैयक्तिक माहितीचा वापर करून शेतीसाठी अचूक आणि योग्य निर्णय घेतात.',
        },
      ],
      bannerEyebrow: 'तुमच्या शेतासाठी सज्ज',
      bannerTitle: 'आजच तुमचा स्मार्ट शेतीचा प्रवास सुरू करा',
      bannerDesc:
        'तुमचे शेत प्रोफाइल व्यवस्थापित करण्यासाठी, स्थानिक हवामान पाहण्यासाठी आणि माती आरोग्याचे विश्लेषण करण्यासाठी शेतकरी डॅशबोर्ड उघडा.',
    },
    contact: {
      eyebrow: 'संपर्क साधा',
      headingStart: 'जोडले जा',
      headingAccent: 'AgroVeda कृषी तज्ञांशी',
      subheading:
        'शेत प्रोफाइल तयार करणे, माती प्रयोगशाळा तपासणी किंवा प्रादेशिक पीक सल्ल्याबद्दल प्रश्न आहेत? आम्हाला संदेश पाठवा.',
      channelsTitle: 'अधिकृत शेतकरी मदत केंद्रे',
      helplineLabel: 'टोल-फ्री शेतकरी हेल्पलाइन',
      helplineHours: 'सोम – शनि · सकाळी 6:00 – रात्री 9:00 IST',
      emailLabel: 'सल्ला आणि मदत ईमेल',
      emailSub: 'समर्पित कृषी तज्ञ मार्गदर्शन',
      centerLabel: 'कृषी तंत्रज्ञान संशोधन केंद्र',
      centerName: 'पुसा कृषी संकुल',
      centerAddress: 'ICAR रोड, नवी दिल्ली 110012, भारत',
      multilingualTitle: 'बहुभाषिक शेतकरी मदत',
      multilingualDesc:
        'शेत नोंदणी आणि माती अहवाल समजून घेण्यासाठी मराठी, हिन्दी, इंग्रजी, पंजाबी, तेलुगू, तमिळ, गुजराती आणि बंगाली भाषेत मदत उपलब्ध आहे.',
      formTitle: 'कृषी सल्ल्याची विनंती करा',
      formSubtitle:
        'तुमचा परिसर आणि मुख्य पीक सांगा जेणेकरून आम्ही तुम्हाला योग्य मार्गदर्शन देऊ शकू.',
      fullName: 'पूर्ण नाव *',
      mobileNumber: 'मोबाईल नंबर *',
      state: 'राज्य',
      primaryCrop: 'मुख्य पीक',
      landArea: 'जमीन क्षेत्र (एकर)',
      messageLabel: 'शेतीविषयक प्रश्न किंवा संदेश',
      messagePlaceholder: 'तुमच्या मातीची स्थिती, पिकाची अवस्था किंवा प्रश्न लिहा...',
      submitBtn: 'सल्ला विनंती पाठवा',
      receivedTitle: 'विनंती प्राप्त झाली',
      receivedDesc:
        'AgroVeda AI शी संपर्क साधल्याबद्दल धन्यवाद. आमची कृषी मदत टीम तुमच्या तपशीलाची पाहणी करून लवकरच उत्तर देईल.',
      anotherQueryBtn: 'आणखी एक प्रश्न पाठवा',
    },
    finalCta: {
      eyebrow: 'AGROVEDA AI प्लॅटफॉर्म',
      headingStart: 'तुमचे शेत पात्र आहे',
      headingAccent: 'स्मार्ट निर्णयांचे.',
      description:
        'AgroVeda च्या AI-आधारित कृषी माहितीसह स्मार्ट शेतीकडे पुढचे पाऊल टाका.',
      discoverSolutions: 'आमचे उपाय पहा',
    },
    footer: {
      description: 'प्रगत शेतीच्या भविष्यासाठी कृषी ज्ञान आणि आर्टिफिशियल इंटेलिजन्स यांचा संगम.',
      builtFor: 'आधुनिक अचूक शेतीसाठी निर्मित',
      quickLinks: 'महत्वाचे दुवे',
      aiSolutions: 'AI उपाय',
      getStarted: 'सुरुवात करा',
      createAccount: 'खाते तयार करा',
      signIn: 'साइन इन करा',
      copyright: 'कॉपीराइट © 2026 AgroVeda AI. सर्व हक्क राखीव.',
      privacyPolicy: 'गोपनीयता धोरण',
      termsConditions: 'नियम आणि अटी',
      close: 'बंद करा',
      privacyParagraphs: [
        'AgroVeda AI तुमचे खाते प्रोफाइल, शेत स्थान तपशील, माती प्रयोगशाळा नोंदी आणि तपासणी बुकिंग विनंत्या प्रत्येक प्रमाणित खात्यासाठी सुरक्षितपणे साठवते.',
        'शेताचे निर्देशांक केवळ स्थानिक कृषी हवामान अंदाज मिळवण्यासाठी आणि तुमच्या खाजगी शेतकरी डॅशबोर्डमध्ये वैयक्तिक माहिती दाखवण्यासाठी वापरले जातात.',
      ],
      termsParagraphs: [
        'AgroVeda AI वर दाखवलेले हवामान सल्ले, पोषक तत्व मूल्यांकन आणि पीक शिफारसी ही सामान्य कृषी माहिती आहे आणि ती प्रमाणित प्रयोगशाळा चाचणी किंवा स्थानिक कृषी तज्ञांच्या सल्ल्याला पर्याय नाही.',
        'AgroVeda AI खाते तयार करून, तुम्ही शेती नियोजन आणि नोंदी ठेवण्यासाठी या प्लॅटफॉर्मचा जबाबदारीने वापर करण्यास सहमती देता.',
      ],
      solutionLinks: [
        { label: 'पीक शिफारस', href: '#smart-crop-recommendation' },
        { label: 'रोग ओळख', href: '#ai-crop-disease-detection' },
        { label: 'माती आरोग्य विश्लेषण', href: '#soil-health-analysis' },
        { label: 'हवामान बुद्धिमत्ता', href: '#weather-intelligence' },
        { label: 'स्मार्ट शेती अंतर्दृष्टी', href: '#smart-farming-insights' },
      ],
    },
    dashboard: {
      tabs: {
        Overview: 'सारांश (Overview)',
        'My Farm': 'माझे शेत',
        'Crop Recommendation': 'पीक शिफारस',
        'Disease Detection': 'रोग ओळख',
        'Soil Analysis': 'माती विश्लेषण',
        'Weather Intelligence': 'हवामान बुद्धिमत्ता',
        'Farm Insights': 'शेत अंतर्दृष्टी',
        'AI Assistant': 'AI सहाय्यक',
        'My Profile': 'माझे प्रोफाइल',
        Settings: 'सेटिंग्ज',
      },
      tabSubtitles: {
        Overview: 'सारांश, जलद कृती आणि AI साथीदार',
        'My Farm': 'स्थान, क्षेत्रफळ, माती आणि पिके',
        'Crop Recommendation': 'तुमच्या शेतासाठी अनुकूल हंगामी पिके',
        'Disease Detection': 'पानांचे आरोग्य तपासणी आणि स्क्रीनिंग',
        'Soil Analysis': 'NPK, pH, EC विश्लेषण आणि लॅब बुकिंग',
        'Weather Intelligence': 'थेट तापमान, पाऊस आणि 7 दिवसांचा अंदाज',
        'Farm Insights': 'माती आणि हवामानावर आधारित एकत्रित सल्ले',
        'AI Assistant': 'AgroVeda AI ला शेतीविषयक प्रश्न विचारा',
        'My Profile': 'शेतकरी ओळख आणि संपर्क तपशील',
        Settings: 'भाषा, थीम आणि खाते प्राधान्ये',
      },
      sidebar: {
        backToHome: 'मुख्यपृष्ठावर परत जा',
        logout: 'लॉग आउट',
        collapse: 'साइडबार लहान करा',
        expand: 'साइडबार मोठा करा',
      },
      topbar: {
        searchPlaceholder: 'विभाग, माती, हवामान शोधा...',
        noSearchMatches: 'कोणताही विभाग सापडला नाही',
        notificationsTitle: 'शेत सूचना',
        markReviewed: 'वाचलेले चिन्हांकित करा',
        noAlerts: 'सध्या कोणतीही सक्रिय शेत सूचना नाही.',
        farmerFallback: 'AgroVeda शेतकरी',
        languageLabel: 'भाषा',
        pickLocation: 'स्थान निवडा',
      },
      hero: {
        welcomeEyebrow: 'तुमच्या शेतात स्वागत आहे',
        subtitle: 'तुमचे शेत, तुमची बुद्धिमत्ता. चला एकत्र अधिक चांगले पिकवूया.',
        setupMyFarm: 'माझे शेत सेट करा',
        loadingWeather: 'तुमच्या शेतातील थेट हवामान स्थिती लोड होत आहे...',
        todaysWeather: 'आजचे शेत हवामान',
        addLocationPrompt: 'थेट स्थानिक हवामान पाहण्यासाठी माझे शेत मध्ये गाव किंवा जिल्हा जोडा.',
        addLocationBtn: 'स्थान जोडा',
        weatherUnavailable: 'हवामान तात्पुरते उपलब्ध नाही',
        retry: 'पुन्हा प्रयत्न करा',
        humidity: 'आर्द्रता',
        wind: 'वारा',
        rainChance: 'पावसाची शक्यता',
        forecastBtn: 'अंदाज',
        registeredFarmFallback: 'तुमचे नोंदणीकृत शेत',
      },
      overviewCards: {
        myCrops: 'माझी पिके',
        cropSingular: 'पीक',
        cropPlural: 'पिके',
        noCropsSaved: 'कोणतेही पीक जतन नाही',
        addCropsPrompt: 'येथे पाहण्यासाठी माझे शेत मध्ये तुमची पिके जोडा.',
        soilTypePending: 'मातीचा प्रकार प्रलंबित',
        manage: 'व्यवस्थापन',
        setUp: 'सेट करा',
        farmArea: 'शेत क्षेत्रफळ',
        acres: 'एकर',
        locationSaved: 'स्थान जतन केले',
        areaNotConfigured: 'क्षेत्रफळ नोंदवलेले नाही',
        registerAreaPrompt: 'माझे शेत मध्ये जमिनीचे क्षेत्रफळ आणि स्थान नोंदवा.',
        irrigationPending: 'सिंचन माहिती प्रलंबित',
        editFarm: 'शेत संपादित करा',
        addArea: 'क्षेत्रफळ जोडा',
        weatherToday: 'आजचे हवामान',
        locationNeeded: 'स्थान आवश्यक',
        weatherUnavailable: 'हवामान अनुपलब्ध',
        pickLocationPrompt: 'तुमचे स्थान निवडण्यासाठी हवामान बुद्धिमत्ता उघडा.',
        liveOpenMeteo: 'थेट Open-Meteo',
        forecast: 'अंदाज',
        activeFarmAlerts: 'सक्रिय शेत सूचना',
        criticalAttention: 'तातडीचे लक्ष द्या',
        warning: 'सावधानता',
        allClear: 'सर्व ठीक आहे',
        noAlertsDetail: 'सध्या कोणतीही हवामान किंवा माती पोषक सूचना नाही.',
        fromLiveChecks: 'थेट तपासणीतून',
        monitoringActive: 'देखरेख सक्रिय',
        inspect: 'तपासा',
      },
      quickActions: {
        title: 'जलद कृती',
        subtitle: 'AgroVeda AI च्या प्रमुख शेती विभागांकडे थेट जा',
        items: [
          {
            title: 'पीक शिफारसी मिळवा',
            description: 'तुमच्या मातीचा पोत, सिंचन आणि हंगामानुसार योग्य पिके तपासा.',
            actionLabel: 'पिके पहा',
            targetTab: 'Crop Recommendation',
          },
          {
            title: 'पीक रोग ओळखा',
            description: 'पानांची छायाचित्रे अपलोड करून पिकांच्या आरोग्याची तपासणी करा.',
            actionLabel: 'तपासणी उघडा',
            targetTab: 'Disease Detection',
          },
          {
            title: 'माती आरोग्य तपासा',
            description: 'मृदा आरोग्य पत्रिकेतील NPK आणि pH मूल्ये भरा किंवा लॅब चाचणी बुक करा.',
            actionLabel: 'माती तपासा',
            targetTab: 'Soil Analysis',
          },
          {
            title: 'हवामान पहा',
            description: 'थेट तापमान, 7 दिवसांचा पावसाचा अंदाज आणि फवारणीची वेळ पहा.',
            actionLabel: 'अंदाज पहा',
            targetTab: 'Weather Intelligence',
          },
        ],
      },
      aiAssistant: {
        badge: 'AgroVeda AI सहाय्यक',
        companionBadge: 'AgroVeda AI साथीदार',
        title: 'तुमचा स्मार्ट शेती साथीदार',
        subtitle: 'AgroVeda AI कडून त्वरित कृषी मार्गदर्शन मिळवा.',
        fullSubtitle:
          'AgroVeda AI कडून त्वरित कृषी सल्ला मिळवा. तुमच्या शेताचे स्थान, पिके आणि माती अहवालावर आधारित प्रश्न विचारा.',
        placeholder: 'तुमच्या पिकांबद्दल, मातीबद्दल किंवा शेतीबद्दल काहीही विचारा...',
        askBtn: 'AI ला विचारा',
        connectedContext: 'सहाय्यकासाठी उपलब्ध शेत संदर्भ',
        farmLocationWeather: 'शेत स्थान आणि हवामान',
        savedCropsAcreage: 'जतन केलेली पिके व क्षेत्रफळ',
        latestSoilRecord: 'नवीनतम माती आरोग्य नोंद',
        notSavedInMyFarm: 'माझे शेत मध्ये स्थान जतन केलेले नाही',
        noCropsSaved: 'माझे शेत मध्ये अद्याप पिके जतन नाहीत',
        noSoilReport: 'अद्याप कोणताही माती लॅब अहवाल जतन नाही',
        yourQuestion: 'तुमचा प्रश्न',
        pendingTitle: 'थेट AI चॅट जोडणी प्रलंबित',
        pendingDesc:
          'विश्वासार्ह मार्गदर्शनासाठी AgroVeda AI बनावट उत्तरे तयार करत नाही. सर्व्हर-साइड AI एंडपॉइंट जोडल्यानंतर तुमच्या शेत प्रोफाइल, माती अहवाल आणि थेट हवामानावरून थेट उत्तरे मिळतील.',
        openSoilAnalysis: 'माती विश्लेषण उघडा',
        openWeatherIntel: 'हवामान बुद्धिमत्ता उघडा',
      },
      weatherCard: {
        loading: 'थेट Open-Meteo हवामान आणि तासाभराचा तापमान अंदाज लोड होत आहे...',
        noLocationTitle: 'जतन केलेले शेत स्थान सापडले नाही',
        noLocationDesc:
          'थेट हवामान अंदाज मिळवण्यासाठी माझे शेत मध्ये तुमचे गाव, जिल्हा आणि राज्य जतन करा किंवा खाली शोधा.',
        goToMyFarm: 'माझे शेत वर जा',
        searchLocationTitle: 'हवामानासाठी स्थान शोधा',
        selectNearbyTitle: 'जवळचे स्थान मॅन्युअली निवडा',
        retry: 'पुन्हा प्रयत्न करा',
        highLow: 'कमाल / किमान',
        humidity: 'आर्द्रता',
        wind: 'वारा',
        fullWeather: 'संपूर्ण हवामान',
        hourlyTitle: 'आजचा तापमान आलेख (तासाभराचा)',
        dailyTitle: '7 दिवसांचा तापमान कल',
        chartSubtitle: 'सविस्तर तापमान, आर्द्रता आणि वाऱ्याच्या माहितीसाठी आलेखावरील बिंदूवर टॅप करा',
        todayHourlyBtn: 'आज (तासाभराचा)',
        sevenDayBtn: '7 दिवसांचा अंदाज',
        generalAdvisoryPrefix: 'सामान्य कृषी सल्ला:',
        viewAllInsights: 'सर्व सल्ले पहा →',
      },
      soilOverview: {
        loading: 'तुमचे नवीनतम माती आरोग्य मूल्यांकन लोड होत आहे...',
        summaryTitle: 'माती आरोग्य सारांश',
        noReportRecorded: 'अद्याप कोणतीही माती प्रयोगशाळा चाचणी नोंदवलेली नाही',
        enterResultsBtn: 'माती लॅब मूल्ये भरा',
        analyzeCardTitle: 'तुमच्या मृदा आरोग्य पत्रिकेतील मूल्यांचे विश्लेषण करा',
        analyzeCardDesc:
          'दृश्य निदान पाहण्यासाठी, इतिहास ट्रॅक करण्यासाठी आणि माती व्यवस्थापनाचे मार्गदर्शन मिळवण्यासाठी नायट्रोजन (N), फॉस्फरस (P), पोटॅशियम (K), मातीचा pH, सेंद्रिय कर्ब आणि EC मोजमाप भरा.',
        openSoilAnalysisBtn: 'माती आरोग्य विश्लेषण उघडा',
        latestAssessmentTitle: 'नवीनतम माती आरोग्य मूल्यांकन',
        measured: 'मोजलेले',
        score: 'गुण',
        fullAnalysis: 'संपूर्ण विश्लेषण',
        notMeasured: 'मोजलेले नाही',
        macronutrientTitle: 'मुख्य पोषक तत्व स्थिती (NPK)',
        viewReportHistory: 'अहवाल आणि इतिहास पहा',
      },
      recentActivity: {
        title: 'अलीकडील घडामोडी',
        subtitle: 'तुमच्या खात्यातील माती अहवाल, लॅब बुकिंग, शेत अद्यतने आणि थेट हवामान सल्ले',
        recentItemSingular: 'अलीकडील नोंद',
        recentItemPlural: 'अलीकडील नोंदी',
        loading: 'तुमच्या शेतातील घडामोडी लोड होत आहेत...',
        emptyTitle: 'अद्याप कोणतीही शेत घडामोड नोंदवलेली नाही',
        emptyDesc:
          'येथे प्रत्यक्ष अद्यतने पाहण्यासाठी तुमचे शेत प्रोफाइल जतन करा, माती प्रयोगशाळा अहवाल भरा किंवा स्थानिक हवामान तपासा.',
        setUpMyFarm: 'माझे शेत सेट करा',
        addSoilTest: 'माती चाचणी जोडा',
      },
      subViews: {
        backToOverview: 'सारांशावर परत जा',
        cropRecTitle: 'पीक शिफारस',
        cropRecSubtitle:
          'तुमच्या जतन केलेल्या शेत प्रोफाइल, मातीचे घटक आणि स्थानिक हवामानावर आधारित पीक योग्यता.',
        savedFarmProfile: 'जतन केलेले शेत प्रोफाइल',
        noFarmProfile: 'अद्याप शेत प्रोफाइल जतन केलेले नाही.',
        completeMyFarm: 'माझे शेत पूर्ण करा →',
        latestSoilData: 'नवीनतम माती डेटा',
        noSoilTest: 'अद्याप माती चाचणी अहवाल नोंदवलेला नाही.',
        enterSoilResults: 'माती लॅब मूल्ये भरा →',
        liveWeatherContext: 'थेट हवामान संदर्भ',
        weatherNotLoaded: 'हवामान अद्याप लोड झालेले नाही.',
        openWeatherIntel: 'हवामान बुद्धिमत्ता उघडा →',
        cropEngineTitle: 'AI पीक शिफारस इंजिन एकत्रीकरण',
        cropEngineDesc:
          'तुमचे शेत प्रोफाइल, मातीचे घटक आणि स्थानिक हवामान माहिती वर सज्ज आहे. मॉडेल एंडपॉइंट जोडल्यानंतर येथे थेट पीक योग्यता क्रमवारी दिसेल—कोणतेही काल्पनिक उत्पादन आकडे दाखवले जात नाहीत.',
        updateFarmProfile: 'शेत प्रोफाइल अद्यतनित करा',
        diseaseTitle: 'रोग ओळख',
        diseaseSubtitle: 'AI पीक आरोग्य तपासणीसाठी स्पष्ट पानाचे छायाचित्र अपलोड करा.',
        selectLeafPhoto: 'पिकाच्या पानाचे छायाचित्र निवडा',
        photoFormatHint: 'बाधित भाग स्पष्ट दिसणारे दिवसाच्या प्रकाशातील PNG किंवा JPG निवडा',
        visionStatusTitle: 'व्हिजन स्क्रीनिंग स्थिती',
        visionStatusDesc:
          'पानाचे छायाचित्र तयार आहे. थेट रोग वर्गीकरणासाठी बॅकएंड व्हिजन मॉडेल जोडणे आवश्यक आहे—कोणतेही अंदाजित निदान दाखवले जात नाही.',
        kvkTip:
          'टीप: कोणतीही फवारणी करण्यापूर्वी पिकातील लक्षणांची खात्री तुमच्या जवळच्या कृषी विज्ञान केंद्राकडून (KVK) करून घ्या.',
        farmInsightsTitle: 'शेत अंतर्दृष्टी',
        farmInsightsSubtitle: 'तुमच्या थेट हवामान आणि माती अहवालांवर आधारित सामान्य कृषी सल्ले.',
        weatherAdvisoriesTitle: 'हवामान-आधारित शेत सल्ले',
        fullWeatherLink: 'संपूर्ण हवामान →',
        weatherAdvisoriesEmpty:
          'हवामान सल्ले मिळवण्यासाठी माझे शेत मध्ये स्थान जतन करा किंवा हवामान बुद्धिमत्ता मध्ये स्थान निवडा.',
        soilRecTitle: 'माती आरोग्य शिफारसी',
        fullSoilLink: 'संपूर्ण माती विश्लेषण →',
        soilRecEmpty:
          'पोषक तत्व मार्गदर्शन पाहण्यासाठी माती विश्लेषण मध्ये प्रयोगशाळा चाचणी मूल्ये भरा.',
        myProfileTitle: 'माझे प्रोफाइल',
        myProfileSubtitle: 'तुमच्या प्रमाणित AgroVeda AI शेतकरी खात्याचा तपशील व्यवस्थापित करा.',
        fullNameLabel: 'पूर्ण नाव',
        mobileLabel: 'मोबाईल नंबर',
        mobilePlaceholder: '10-अंकी मोबाईल नंबर',
        savedFarmLabel: 'जतन केलेले शेत:',
        notConfiguredYet: 'अद्याप सेट केलेले नाही',
        editFarmDetailsLink: 'शेत तपशील संपादित करा →',
        saving: 'जतन होत आहे...',
        saveProfileChanges: 'प्रोफाइल बदल जतन करा',
        profileUpdatedSuccess: 'प्रोफाइल यशस्वीरित्या अद्यतनित केले!',
        settingsTitle: 'सेटिंग्ज',
        settingsSubtitle:
          'तुमचे AgroVeda AI कार्यक्षेत्र, थीम, भाषा आणि खाते प्राधान्ये व्यवस्थापित करा.',
        websiteThemeTitle: 'वेबसाइट थीम',
        websiteThemeDesc: 'वेबसाइट आणि डॅशबोर्डवर लाइट किंवा डार्क फॉरेस्ट थीम निवडा.',
        themeLight: 'लाइट',
        themeDark: 'डार्क',
        languageTitle: 'भाषा प्राधान्य (Language)',
        languageDesc:
          'वेबसाइट आणि डॅशबोर्डसाठी तुमची पसंतीची भाषा (English, हिन्दी, किंवा मराठी) निवडा.',
        accountInfoTitle: 'खाते आणि संपर्क माहिती',
        accountInfoDesc: 'तुमचे नाव किंवा नोंदणीकृत मोबाईल नंबर अद्यतनित करा.',
        editProfileBtn: 'प्रोफाइल संपादित करा',
        farmLocationTitle: 'शेत स्थान आणि जमीन तपशील',
        farmLocationDesc: 'तुमचे गाव, जिल्हा, राज्य, मातीचा प्रकार आणि पिके व्यवस्थापित करा.',
        openMyFarmBtn: 'माझे शेत उघडा',
      },
      footerCopy: 'कॉपीराइट © 2026 AgroVeda AI',
    },
  },
};
