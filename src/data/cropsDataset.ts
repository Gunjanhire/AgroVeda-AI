export type GrowingSeason = 'Kharif' | 'Rabi' | 'Zaid';

export type WaterRequirementLevel = 'Low' | 'Moderate' | 'High';

export type NutrientDemandLevel = 'Low' | 'Medium' | 'High';

export type IrrigationTier = 'assured' | 'supplemental' | 'rainfed';

export type CropImageKey =
  | 'soybean'
  | 'cotton'
  | 'sugarcane'
  | 'wheat'
  | 'chickpea'
  | 'onion'
  | 'tomato'
  | 'maize'
  | 'groundnut'
  | 'sorghum'
  | 'pearl_millet'
  | 'pigeon_pea';

export interface NumericRange {
  idealMin: number;
  idealMax: number;
  tolerableMin: number;
  tolerableMax: number;
}

export interface CropRequirementProfile {
  id: string;
  name: string;
  localName: string;
  category: 'Cereal' | 'Pulse' | 'Oilseed' | 'Cash Crop' | 'Vegetable';
  imageKey: CropImageKey;
  /** Primary & secondary seasons suitable for sowing */
  preferredSeasons: GrowingSeason[];
  tolerableSeasons: GrowingSeason[];
  sowingSeasonLabel: string;
  approximateDuration: string;
  /** Temperature in degrees Celsius (general reference range) */
  temperatureC: NumericRange;
  /** Relative humidity percentage (general reference range) */
  humidityPct: NumericRange;
  /** Seasonal/crop-cycle water or rainfall requirement in mm (general reference range) */
  rainfallMm: NumericRange;
  /** Soil pH reference range */
  soilPh: NumericRange;
  /** ICAR Soil Health Card available NPK targets (kg/ha) */
  nitrogenKgHa: NumericRange;
  phosphorusKgHa: NumericRange;
  potassiumKgHa: NumericRange;
  nutrientDemand: {
    nitrogen: NutrientDemandLevel;
    phosphorus: NutrientDemandLevel;
    potassium: NutrientDemandLevel;
  };
  /** Soil types matching src/types/farm.ts SOIL_TYPES */
  idealSoilTypes: string[];
  tolerableSoilTypes: string[];
  waterRequirement: WaterRequirementLevel;
  /** Suitability multiplier (0 to 1) per irrigation tier */
  irrigationScores: Record<IrrigationTier, number>;
  /** Whether the crop fixes atmospheric nitrogen (useful for rotation advice) */
  isLegume?: boolean;
  /** Minimum recommended area note for intensive commercial crops (informational) */
  minAreaAdvisoryAcres?: number;
  /** Maharashtra / Indian regional focus notes */
  regionalRelevance: string;
  idealSoilDescription: string;
  waterAndIrrigationDescription: string;
  cultivationConsiderations: string[];
  generalPrecautions: string[];
}

/**
 * Curated structured agronomic reference dataset for major Indian and Maharashtra crops.
 * Ranges represent general agricultural reference guidelines and vary by seed variety,
 * soil depth, and local micro-climate. New crops can be appended directly to this array.
 */
export const CURATED_CROP_DATASET: CropRequirementProfile[] = [
  {
    id: 'soybean',
    name: 'Soybean',
    localName: 'Soyabean',
    category: 'Oilseed',
    imageKey: 'soybean',
    preferredSeasons: ['Kharif'],
    tolerableSeasons: [],
    sowingSeasonLabel: 'Kharif (Mid-June – Mid-July)',
    approximateDuration: '90 – 105 days',
    temperatureC: { idealMin: 22, idealMax: 32, tolerableMin: 16, tolerableMax: 37 },
    humidityPct: { idealMin: 55, idealMax: 80, tolerableMin: 40, tolerableMax: 90 },
    rainfallMm: { idealMin: 500, idealMax: 900, tolerableMin: 380, tolerableMax: 1200 },
    soilPh: { idealMin: 6.0, idealMax: 7.5, tolerableMin: 5.5, tolerableMax: 8.0 },
    nitrogenKgHa: { idealMin: 180, idealMax: 420, tolerableMin: 120, tolerableMax: 560 },
    phosphorusKgHa: { idealMin: 14, idealMax: 30, tolerableMin: 8, tolerableMax: 40 },
    potassiumKgHa: { idealMin: 120, idealMax: 280, tolerableMin: 80, tolerableMax: 380 },
    nutrientDemand: { nitrogen: 'Low', phosphorus: 'High', potassium: 'Medium' },
    idealSoilTypes: ['Black Soil (Regur)', 'Alluvial Loam', 'Clayey Loam'],
    tolerableSoilTypes: ['Red & Yellow Soil', 'Sandy Loam'],
    waterRequirement: 'Moderate',
    irrigationScores: { assured: 0.95, supplemental: 1.0, rainfed: 0.92 },
    isLegume: true,
    regionalRelevance: 'Widely cultivated across Vidarbha, Marathwada, and Western Maharashtra during Kharif.',
    idealSoilDescription:
      'Fertile, well-drained medium-to-deep Black Cotton Soil (Regur) or loamy soils with good organic matter and neutral pH.',
    waterAndIrrigationDescription:
      'Primarily rainfed Kharif crop; 1–2 protective irrigations during flowering and pod-filling stages reduce dry-spell stress.',
    cultivationConsiderations: [
      'Seed treatment with Rhizobium and Phosphate Solubilizing Bacteria (PSB) improves root nodulation.',
      'Broad-bed furrow (BBF) sowing helps drain excess rainwater while conserving moisture during dry spells.',
      'Monitor for Yellow Mosaic Virus, girdle beetle, and pod borer during vegetative and pod stages.',
    ],
    generalPrecautions: [
      'Avoid poorly drained low-lying plots where stagnant monsoon water can cause root rot.',
      'Harvest promptly at physiological maturity to avoid pod shattering during late rain.',
    ],
  },
  {
    id: 'cotton',
    name: 'Cotton',
    localName: 'Kapas / Kapus',
    category: 'Cash Crop',
    imageKey: 'cotton',
    preferredSeasons: ['Kharif'],
    tolerableSeasons: [],
    sowingSeasonLabel: 'Kharif (May – June)',
    approximateDuration: '150 – 180 days',
    temperatureC: { idealMin: 22, idealMax: 35, tolerableMin: 18, tolerableMax: 41 },
    humidityPct: { idealMin: 45, idealMax: 75, tolerableMin: 30, tolerableMax: 85 },
    rainfallMm: { idealMin: 550, idealMax: 1000, tolerableMin: 400, tolerableMax: 1300 },
    soilPh: { idealMin: 6.0, idealMax: 8.0, tolerableMin: 5.5, tolerableMax: 8.5 },
    nitrogenKgHa: { idealMin: 260, idealMax: 540, tolerableMin: 180, tolerableMax: 650 },
    phosphorusKgHa: { idealMin: 12, idealMax: 28, tolerableMin: 8, tolerableMax: 40 },
    potassiumKgHa: { idealMin: 140, idealMax: 320, tolerableMin: 95, tolerableMax: 420 },
    nutrientDemand: { nitrogen: 'High', phosphorus: 'Medium', potassium: 'High' },
    idealSoilTypes: ['Black Soil (Regur)', 'Alluvial Loam'],
    tolerableSoilTypes: ['Clayey Loam', 'Red & Yellow Soil'],
    waterRequirement: 'Moderate',
    irrigationScores: { assured: 1.0, supplemental: 0.9, rainfed: 0.8 },
    regionalRelevance: 'Major cash crop across Vidarbha, Marathwada, and Khandesh (Jalgaon, Dhule) black-soil belts.',
    idealSoilDescription:
      'Deep, moisture-retentive Black Cotton Soil (Regur) or fertile alluvial clay-loam with good drainage.',
    waterAndIrrigationDescription:
      'Requires balanced moisture during square formation, flowering, and boll development; drip irrigation improves water efficiency and boll retention.',
    cultivationConsiderations: [
      'Practice crop rotation with legumes (soybean, chickpea, or pigeon pea) to break pest cycles.',
      'Install pheromone traps early to monitor Pink Bollworm and manage sucking pests using Integrated Pest Management (IPM).',
      'Dry, sunny weather during boll opening helps preserve fiber quality.',
    ],
    generalPrecautions: [
      'Avoid continuous cotton monocropping, which increases pink bollworm and soil nutrient exhaustion.',
      'Excessive late-season nitrogen promotes vegetative growth and attracts whiteflies and aphids.',
    ],
  },
  {
    id: 'sugarcane',
    name: 'Sugarcane',
    localName: 'Oos / Ganna',
    category: 'Cash Crop',
    imageKey: 'sugarcane',
    preferredSeasons: ['Kharif', 'Rabi'],
    tolerableSeasons: ['Zaid'],
    sowingSeasonLabel: 'Adsali (Jul–Aug), Pre-seasonal (Oct–Nov), Suru (Jan–Feb)',
    approximateDuration: '300 – 365 days (10 – 12 months)',
    temperatureC: { idealMin: 22, idealMax: 35, tolerableMin: 16, tolerableMax: 40 },
    humidityPct: { idealMin: 55, idealMax: 85, tolerableMin: 40, tolerableMax: 92 },
    rainfallMm: { idealMin: 1100, idealMax: 2200, tolerableMin: 750, tolerableMax: 2800 },
    soilPh: { idealMin: 6.5, idealMax: 7.8, tolerableMin: 5.8, tolerableMax: 8.3 },
    nitrogenKgHa: { idealMin: 300, idealMax: 600, tolerableMin: 220, tolerableMax: 700 },
    phosphorusKgHa: { idealMin: 15, idealMax: 32, tolerableMin: 10, tolerableMax: 45 },
    potassiumKgHa: { idealMin: 160, idealMax: 340, tolerableMin: 110, tolerableMax: 440 },
    nutrientDemand: { nitrogen: 'High', phosphorus: 'Medium', potassium: 'High' },
    idealSoilTypes: ['Alluvial Loam', 'Black Soil (Regur)', 'Clayey Loam'],
    tolerableSoilTypes: ['Red & Yellow Soil'],
    waterRequirement: 'High',
    irrigationScores: { assured: 1.0, supplemental: 0.65, rainfed: 0.15 },
    minAreaAdvisoryAcres: 1.0,
    regionalRelevance: 'Prominent in irrigated basins of Western Maharashtra (Kolhapur, Sangli, Satara, Pune, Ahmednagar, Nashik).',
    idealSoilDescription:
      'Deep, well-drained, nutrient-rich loam or medium-deep Black Soil with good organic carbon and low salinity.',
    waterAndIrrigationDescription:
      'High year-round water demand; requires assured drip, canal, or borewell irrigation. Sub-surface or surface drip significantly lowers water loss.',
    cultivationConsiderations: [
      'Use healthy disease-free setts and adopt paired-row planting to support drip irrigation and intercropping.',
      'Trash mulching conserves soil moisture and gradually rebuilds soil organic carbon.',
      'Verify sugar factory crushing proximity and assured water supply throughout summer months before planting.',
    ],
    generalPrecautions: [
      'Not suitable for rainfed or water-scarce plots lacking year-round irrigation.',
      'Over-irrigation in heavy black soils without drainage leads to soil salinity and waterlogging.',
    ],
  },
  {
    id: 'wheat',
    name: 'Wheat',
    localName: 'Gahu / Gehun',
    category: 'Cereal',
    imageKey: 'wheat',
    preferredSeasons: ['Rabi'],
    tolerableSeasons: [],
    sowingSeasonLabel: 'Rabi (November – Mid-December)',
    approximateDuration: '110 – 130 days',
    temperatureC: { idealMin: 14, idealMax: 25, tolerableMin: 9, tolerableMax: 30 },
    humidityPct: { idealMin: 40, idealMax: 70, tolerableMin: 25, tolerableMax: 80 },
    rainfallMm: { idealMin: 350, idealMax: 650, tolerableMin: 250, tolerableMax: 850 },
    soilPh: { idealMin: 6.0, idealMax: 7.8, tolerableMin: 5.5, tolerableMax: 8.3 },
    nitrogenKgHa: { idealMin: 280, idealMax: 560, tolerableMin: 200, tolerableMax: 660 },
    phosphorusKgHa: { idealMin: 12, idealMax: 28, tolerableMin: 8, tolerableMax: 38 },
    potassiumKgHa: { idealMin: 120, idealMax: 280, tolerableMin: 85, tolerableMax: 380 },
    nutrientDemand: { nitrogen: 'High', phosphorus: 'Medium', potassium: 'Medium' },
    idealSoilTypes: ['Alluvial Loam', 'Clayey Loam', 'Black Soil (Regur)'],
    tolerableSoilTypes: ['Sandy Loam'],
    waterRequirement: 'Moderate',
    irrigationScores: { assured: 1.0, supplemental: 0.92, rainfed: 0.45 },
    regionalRelevance: 'Key irrigated Rabi cereal across Maharashtra (Nashik, Pune, Ahmednagar, Vidarbha, Marathwada) and Northern India.',
    idealSoilDescription:
      'Well-drained clay loam, alluvial loam, or medium-heavy Black Soil capable of retaining winter irrigation moisture.',
    waterAndIrrigationDescription:
      'Requires 4–6 timely irrigations at critical stages—especially Crown Root Initiation (21 days), tillering, flowering, and grain filling.',
    cultivationConsiderations: [
      'Timely November sowing avoids terminal heat stress during February–March grain filling.',
      'Choose rust-resistant varieties suited to Peninsular/Central Indian zones.',
      'Split nitrogen application between basal dose and first irrigation improves grain protein.',
    ],
    generalPrecautions: [
      'High temperatures above 30°C during grain filling can shrivel grains and lower test weight.',
      'Late sowing after mid-December exposes the crop to heat stress before maturity.',
    ],
  },
  {
    id: 'chickpea',
    name: 'Chickpea (Gram)',
    localName: 'Harbhara / Chana',
    category: 'Pulse',
    imageKey: 'chickpea',
    preferredSeasons: ['Rabi'],
    tolerableSeasons: [],
    sowingSeasonLabel: 'Rabi (Mid-October – November)',
    approximateDuration: '95 – 120 days',
    temperatureC: { idealMin: 14, idealMax: 26, tolerableMin: 10, tolerableMax: 32 },
    humidityPct: { idealMin: 35, idealMax: 65, tolerableMin: 20, tolerableMax: 75 },
    rainfallMm: { idealMin: 250, idealMax: 500, tolerableMin: 180, tolerableMax: 650 },
    soilPh: { idealMin: 6.0, idealMax: 8.0, tolerableMin: 5.5, tolerableMax: 8.5 },
    nitrogenKgHa: { idealMin: 160, idealMax: 420, tolerableMin: 100, tolerableMax: 540 },
    phosphorusKgHa: { idealMin: 12, idealMax: 28, tolerableMin: 8, tolerableMax: 38 },
    potassiumKgHa: { idealMin: 110, idealMax: 260, tolerableMin: 75, tolerableMax: 360 },
    nutrientDemand: { nitrogen: 'Low', phosphorus: 'Medium', potassium: 'Low' },
    idealSoilTypes: ['Black Soil (Regur)', 'Alluvial Loam', 'Clayey Loam'],
    tolerableSoilTypes: ['Sandy Loam', 'Red & Yellow Soil'],
    waterRequirement: 'Low',
    irrigationScores: { assured: 0.9, supplemental: 1.0, rainfed: 0.92 },
    isLegume: true,
    regionalRelevance: 'Leading Rabi pulse across Marathwada, Vidarbha, and Western Maharashtra, often grown after Kharif soybean.',
    idealSoilDescription:
      'Deep to medium Black Soil or loamy soils with good drainage; performs well on conserved post-monsoon soil moisture.',
    waterAndIrrigationDescription:
      'Low water requirement; thrives rainfed on residual moisture or with 1–2 light irrigations at branching and pod-development stages.',
    cultivationConsiderations: [
      'Fixes atmospheric nitrogen and improves soil fertility for subsequent cereal or cotton crops.',
      'Use wilt-resistant varieties and Trichoderma seed treatment to guard against Fusarium wilt.',
      'Monitor for gram pod borer (Helicoverpa) starting at flowering.',
    ],
    generalPrecautions: [
      'Heavy or frequent irrigation causes excessive vegetative growth, flower drop, and root wilt.',
      'Avoid saline or poorly drained soils, as chickpea roots are sensitive to excess moisture.',
    ],
  },
  {
    id: 'onion',
    name: 'Onion',
    localName: 'Kanda / Pyaaz',
    category: 'Vegetable',
    imageKey: 'onion',
    preferredSeasons: ['Rabi', 'Kharif'],
    tolerableSeasons: ['Zaid'],
    sowingSeasonLabel: 'Kharif (Jun–Jul), Rangda (Sep–Oct), Rabi (Nov–Dec)',
    approximateDuration: '110 – 140 days (after transplanting)',
    temperatureC: { idealMin: 15, idealMax: 30, tolerableMin: 12, tolerableMax: 35 },
    humidityPct: { idealMin: 45, idealMax: 72, tolerableMin: 30, tolerableMax: 82 },
    rainfallMm: { idealMin: 350, idealMax: 650, tolerableMin: 250, tolerableMax: 850 },
    soilPh: { idealMin: 6.0, idealMax: 7.5, tolerableMin: 5.5, tolerableMax: 8.0 },
    nitrogenKgHa: { idealMin: 260, idealMax: 520, tolerableMin: 180, tolerableMax: 620 },
    phosphorusKgHa: { idealMin: 14, idealMax: 30, tolerableMin: 9, tolerableMax: 42 },
    potassiumKgHa: { idealMin: 150, idealMax: 320, tolerableMin: 100, tolerableMax: 420 },
    nutrientDemand: { nitrogen: 'High', phosphorus: 'Medium', potassium: 'High' },
    idealSoilTypes: ['Alluvial Loam', 'Sandy Loam', 'Black Soil (Regur)'],
    tolerableSoilTypes: ['Red & Yellow Soil', 'Clayey Loam'],
    waterRequirement: 'Moderate',
    irrigationScores: { assured: 1.0, supplemental: 0.92, rainfed: 0.35 },
    regionalRelevance: 'Signature horticultural crop of Nashik, Ahmednagar, Pune, Solapur, and Satara.',
    idealSoilDescription:
      'Friable, well-drained sandy loam, alluvial loam, or medium black soil rich in organic matter and sulfur.',
    waterAndIrrigationDescription:
      'Requires frequent, shallow irrigation due to shallow fibrous roots; drip or micro-sprinkler irrigation gives uniform bulbs and curbs fungal disease.',
    cultivationConsiderations: [
      'Rabi onions generally store longer than Kharif onions; select varieties matching your sowing window.',
      'Raised-bed transplanting improves drainage during Kharif and Late Kharif (Rangda) rains.',
      'Withhold irrigation 10–15 days prior to harvest for proper neck curing and storage life.',
    ],
    generalPrecautions: [
      'Highly sensitive to standing water and prolonged high humidity, which trigger purple blotch and Stemphylium blight.',
      'Heavy clay soils can deform bulbs and complicate harvesting.',
    ],
  },
  {
    id: 'tomato',
    name: 'Tomato',
    localName: 'Tamata / Tamatar',
    category: 'Vegetable',
    imageKey: 'tomato',
    preferredSeasons: ['Rabi', 'Kharif'],
    tolerableSeasons: ['Zaid'],
    sowingSeasonLabel: 'Kharif (Jun–Jul), Rabi (Oct–Nov), Summer (Jan–Feb)',
    approximateDuration: '100 – 125 days',
    temperatureC: { idealMin: 18, idealMax: 30, tolerableMin: 13, tolerableMax: 35 },
    humidityPct: { idealMin: 50, idealMax: 75, tolerableMin: 35, tolerableMax: 85 },
    rainfallMm: { idealMin: 400, idealMax: 750, tolerableMin: 300, tolerableMax: 950 },
    soilPh: { idealMin: 6.0, idealMax: 7.0, tolerableMin: 5.5, tolerableMax: 7.8 },
    nitrogenKgHa: { idealMin: 260, idealMax: 540, tolerableMin: 180, tolerableMax: 640 },
    phosphorusKgHa: { idealMin: 15, idealMax: 32, tolerableMin: 10, tolerableMax: 42 },
    potassiumKgHa: { idealMin: 160, idealMax: 340, tolerableMin: 110, tolerableMax: 420 },
    nutrientDemand: { nitrogen: 'High', phosphorus: 'High', potassium: 'High' },
    idealSoilTypes: ['Alluvial Loam', 'Red & Yellow Soil', 'Sandy Loam'],
    tolerableSoilTypes: ['Black Soil (Regur)', 'Clayey Loam'],
    waterRequirement: 'Moderate',
    irrigationScores: { assured: 1.0, supplemental: 0.85, rainfed: 0.25 },
    regionalRelevance: 'Major commercial vegetable belt across Nashik, Pune (Narayangaon), Satara, and Ahmednagar.',
    idealSoilDescription:
      'Well-drained, deep loamy or red sandy-loam soil with rich organic content and slightly acidic to neutral pH (6.0–7.0).',
    waterAndIrrigationDescription:
      'Needs consistent soil moisture without waterlogging; drip irrigation with plastic mulching minimizes fruit cracking and early blight.',
    cultivationConsiderations: [
      'Provide staking/trellising to keep foliage and fruits off wet soil and improve air circulation.',
      'Monitor regularly for leaf curl virus (whitefly vector), early/late blight, and fruit borer.',
      'Consistent calcium and potassium nutrition helps reduce blossom-end rot.',
    ],
    generalPrecautions: [
      'Extreme heat above 35°C or cold nights below 12°C reduce flower pollination and fruit set.',
      'Irregular irrigation during fruiting causes blossom-end rot and skin cracking.',
    ],
  },
  {
    id: 'maize',
    name: 'Maize',
    localName: 'Maka / Makka',
    category: 'Cereal',
    imageKey: 'maize',
    preferredSeasons: ['Kharif', 'Rabi'],
    tolerableSeasons: ['Zaid'],
    sowingSeasonLabel: 'Kharif (Jun–Jul), Rabi (Oct–Nov), Summer (Feb)',
    approximateDuration: '95 – 115 days',
    temperatureC: { idealMin: 18, idealMax: 32, tolerableMin: 14, tolerableMax: 37 },
    humidityPct: { idealMin: 50, idealMax: 80, tolerableMin: 35, tolerableMax: 90 },
    rainfallMm: { idealMin: 500, idealMax: 850, tolerableMin: 350, tolerableMax: 1150 },
    soilPh: { idealMin: 5.8, idealMax: 7.5, tolerableMin: 5.3, tolerableMax: 8.0 },
    nitrogenKgHa: { idealMin: 280, idealMax: 560, tolerableMin: 200, tolerableMax: 660 },
    phosphorusKgHa: { idealMin: 14, idealMax: 30, tolerableMin: 9, tolerableMax: 42 },
    potassiumKgHa: { idealMin: 130, idealMax: 290, tolerableMin: 90, tolerableMax: 380 },
    nutrientDemand: { nitrogen: 'High', phosphorus: 'Medium', potassium: 'Medium' },
    idealSoilTypes: ['Alluvial Loam', 'Black Soil (Regur)', 'Red & Yellow Soil'],
    tolerableSoilTypes: ['Sandy Loam', 'Clayey Loam'],
    waterRequirement: 'Moderate',
    irrigationScores: { assured: 1.0, supplemental: 0.92, rainfed: 0.78 },
    regionalRelevance: 'Grown across Nashik, Aurangabad (Chhatrapati Sambhajinagar), Jalgaon, Solapur, and Sangli for grain and fodder.',
    idealSoilDescription:
      'Deep, fertile, well-drained loam or medium black soil with good aeration and organic matter.',
    waterAndIrrigationDescription:
      'Moisture is critical during knee-high, tasseling, silking, and grain-filling stages; avoid moisture stress during pollination.',
    cultivationConsiderations: [
      'Ridge-and-furrow planting prevents waterlogging during heavy Kharif showers.',
      'Scout whorls early for Fall Armyworm (Spodoptera frugiperda) to prevent severe leaf damage.',
      'Split nitrogen dosing at sowing, knee-high, and pre-tasseling boosts cob fill.',
    ],
    generalPrecautions: [
      'Maize does not tolerate waterlogging—drain standing rainwater within 24 hours.',
      'Dry heat stress during tasseling and silking can lead to poor kernel set.',
    ],
  },
  {
    id: 'groundnut',
    name: 'Groundnut',
    localName: 'Bhuimug / Moongphali',
    category: 'Oilseed',
    imageKey: 'groundnut',
    preferredSeasons: ['Kharif', 'Zaid'],
    tolerableSeasons: [],
    sowingSeasonLabel: 'Kharif (June – July) or Summer/Zaid (Jan – Feb)',
    approximateDuration: '105 – 125 days',
    temperatureC: { idealMin: 22, idealMax: 34, tolerableMin: 18, tolerableMax: 38 },
    humidityPct: { idealMin: 50, idealMax: 78, tolerableMin: 35, tolerableMax: 85 },
    rainfallMm: { idealMin: 450, idealMax: 750, tolerableMin: 350, tolerableMax: 1000 },
    soilPh: { idealMin: 6.0, idealMax: 7.2, tolerableMin: 5.5, tolerableMax: 7.8 },
    nitrogenKgHa: { idealMin: 160, idealMax: 400, tolerableMin: 110, tolerableMax: 520 },
    phosphorusKgHa: { idealMin: 13, idealMax: 28, tolerableMin: 9, tolerableMax: 38 },
    potassiumKgHa: { idealMin: 120, idealMax: 260, tolerableMin: 85, tolerableMax: 350 },
    nutrientDemand: { nitrogen: 'Low', phosphorus: 'Medium', potassium: 'Medium' },
    idealSoilTypes: ['Sandy Loam', 'Red & Yellow Soil', 'Alluvial Loam'],
    tolerableSoilTypes: ['Black Soil (Regur)', 'Laterite Soil'],
    waterRequirement: 'Moderate',
    irrigationScores: { assured: 0.95, supplemental: 1.0, rainfed: 0.82 },
    isLegume: true,
    regionalRelevance: 'Cultivated in Kolhapur, Satara, Sangli, Dhule, Jalgaon, and coastal/lighter-soil pockets of Maharashtra.',
    idealSoilDescription:
      'Light-textured, loose, well-drained sandy loam or red loam so pegs penetrate easily and pods harvest cleanly.',
    waterAndIrrigationDescription:
      'Moderate moisture needed during flowering, pegging, and pod development; sprinkler irrigation keeps topsoil friable for pegging.',
    cultivationConsiderations: [
      'Gypsum (calcium + sulfur) application at flowering supports healthy pod filling.',
      'Legume nitrogen fixation helps maintain soil fertility in crop rotations.',
      'Watch for Tikka leaf spot and stem rot during humid stretches.',
    ],
    generalPrecautions: [
      'Heavy, sticky clay or deep cracking black soils make peg penetration and pod lifting difficult.',
      'Ensure thorough drying of harvested pods to prevent aflatoxin contamination during storage.',
    ],
  },
  {
    id: 'sorghum',
    name: 'Sorghum (Jowar)',
    localName: 'Jwari / Jowar',
    category: 'Cereal',
    imageKey: 'sorghum',
    preferredSeasons: ['Rabi', 'Kharif'],
    tolerableSeasons: [],
    sowingSeasonLabel: 'Kharif (Jun–Jul) or Rabi (Sep–Oct)',
    approximateDuration: '100 – 125 days',
    temperatureC: { idealMin: 20, idealMax: 35, tolerableMin: 15, tolerableMax: 41 },
    humidityPct: { idealMin: 35, idealMax: 70, tolerableMin: 20, tolerableMax: 82 },
    rainfallMm: { idealMin: 300, idealMax: 700, tolerableMin: 220, tolerableMax: 950 },
    soilPh: { idealMin: 6.0, idealMax: 8.2, tolerableMin: 5.5, tolerableMax: 8.6 },
    nitrogenKgHa: { idealMin: 200, idealMax: 480, tolerableMin: 140, tolerableMax: 580 },
    phosphorusKgHa: { idealMin: 10, idealMax: 25, tolerableMin: 7, tolerableMax: 35 },
    potassiumKgHa: { idealMin: 110, idealMax: 260, tolerableMin: 75, tolerableMax: 360 },
    nutrientDemand: { nitrogen: 'Medium', phosphorus: 'Medium', potassium: 'Low' },
    idealSoilTypes: ['Black Soil (Regur)', 'Clayey Loam', 'Red & Yellow Soil'],
    tolerableSoilTypes: ['Alluvial Loam', 'Sandy Loam'],
    waterRequirement: 'Low',
    irrigationScores: { assured: 0.9, supplemental: 0.98, rainfed: 1.0 },
    regionalRelevance: 'Maharashtra leads India in Rabi Jowar (Solapur, Ahmednagar, Pune, Marathwada) and grows Kharif Jowar in dryland belts.',
    idealSoilDescription:
      'Medium-to-deep Black Soil (especially for Rabi Jowar) or well-drained red/loamy soils; tolerates slightly alkaline pH.',
    waterAndIrrigationDescription:
      'Drought-hardy cereal; thrives under rainfed conditions or 1–2 protective irrigations during boot-leaf and grain-filling stages.',
    cultivationConsiderations: [
      'Provides both nutritious food grain and valuable dry fodder (kadba) for livestock.',
      'Timely sowing minimizes shoot fly and stem borer incidence.',
      'Select Rabi-specific varieties (e.g., Maldandi types) for winter moisture conservation.',
    ],
    generalPrecautions: [
      'Late Kharif rains at maturity can cause grain mold in susceptible varieties.',
      'Avoid feeding young drought-stressed sorghum stalks to cattle due to temporary HCN toxicity risk.',
    ],
  },
  {
    id: 'pearl_millet',
    name: 'Pearl Millet (Bajra)',
    localName: 'Bajri / Bajra',
    category: 'Cereal',
    imageKey: 'pearl_millet',
    preferredSeasons: ['Kharif'],
    tolerableSeasons: ['Zaid'],
    sowingSeasonLabel: 'Kharif (Mid-June – July)',
    approximateDuration: '80 – 95 days',
    temperatureC: { idealMin: 25, idealMax: 38, tolerableMin: 20, tolerableMax: 43 },
    humidityPct: { idealMin: 30, idealMax: 68, tolerableMin: 18, tolerableMax: 80 },
    rainfallMm: { idealMin: 250, idealMax: 550, tolerableMin: 180, tolerableMax: 750 },
    soilPh: { idealMin: 6.0, idealMax: 8.2, tolerableMin: 5.5, tolerableMax: 8.6 },
    nitrogenKgHa: { idealMin: 180, idealMax: 420, tolerableMin: 120, tolerableMax: 540 },
    phosphorusKgHa: { idealMin: 10, idealMax: 24, tolerableMin: 6, tolerableMax: 34 },
    potassiumKgHa: { idealMin: 100, idealMax: 240, tolerableMin: 70, tolerableMax: 340 },
    nutrientDemand: { nitrogen: 'Low', phosphorus: 'Low', potassium: 'Low' },
    idealSoilTypes: ['Sandy Loam', 'Red & Yellow Soil', 'Desert / Arid Soil'],
    tolerableSoilTypes: ['Black Soil (Regur)', 'Alluvial Loam'],
    waterRequirement: 'Low',
    irrigationScores: { assured: 0.85, supplemental: 0.95, rainfed: 1.0 },
    regionalRelevance: 'Resilient Kharif millet across drier districts of Maharashtra (Nashik, Dhule, Ahmednagar, Beed, Satara) and Rajasthan/Gujarat.',
    idealSoilDescription:
      'Light, well-drained sandy loam, red soil, or shallow-to-medium black soils; performs well even in low-fertility drylands.',
    waterAndIrrigationDescription:
      'Very low water requirement and strong heat tolerance; thrives rainfed on light monsoon showers without heavy irrigation.',
    cultivationConsiderations: [
      'Short duration (80–95 days) allows double-cropping with Rabi chickpea or sorghum where moisture permits.',
      'Use downy-mildew-resistant hybrids and maintain proper plant spacing.',
      'Intercropping with pigeon pea or mung bean stabilizes dryland farm output.',
    ],
    generalPrecautions: [
      'Does not tolerate waterlogging or prolonged heavy rainfall during flowering.',
      'Protect ripening earheads from bird damage near harvest.',
    ],
  },
  {
    id: 'pigeon_pea',
    name: 'Pigeon Pea (Tur)',
    localName: 'Tur / Arhar',
    category: 'Pulse',
    imageKey: 'pigeon_pea',
    preferredSeasons: ['Kharif'],
    tolerableSeasons: [],
    sowingSeasonLabel: 'Kharif (June – Mid-July)',
    approximateDuration: '150 – 180 days',
    temperatureC: { idealMin: 20, idealMax: 35, tolerableMin: 15, tolerableMax: 40 },
    humidityPct: { idealMin: 45, idealMax: 78, tolerableMin: 30, tolerableMax: 88 },
    rainfallMm: { idealMin: 500, idealMax: 900, tolerableMin: 350, tolerableMax: 1200 },
    soilPh: { idealMin: 6.0, idealMax: 7.8, tolerableMin: 5.5, tolerableMax: 8.3 },
    nitrogenKgHa: { idealMin: 160, idealMax: 420, tolerableMin: 110, tolerableMax: 540 },
    phosphorusKgHa: { idealMin: 12, idealMax: 28, tolerableMin: 8, tolerableMax: 38 },
    potassiumKgHa: { idealMin: 110, idealMax: 260, tolerableMin: 80, tolerableMax: 360 },
    nutrientDemand: { nitrogen: 'Low', phosphorus: 'Medium', potassium: 'Low' },
    idealSoilTypes: ['Black Soil (Regur)', 'Red & Yellow Soil', 'Alluvial Loam'],
    tolerableSoilTypes: ['Sandy Loam', 'Clayey Loam'],
    waterRequirement: 'Low',
    irrigationScores: { assured: 0.92, supplemental: 1.0, rainfed: 0.96 },
    isLegume: true,
    regionalRelevance: 'Major Maharashtra pulse across Vidarbha (Amravati, Akola, Yavatmal), Marathwada (Latur, Osmanabad), and Solapur.',
    idealSoilDescription:
      'Deep, well-drained Black Soil, red loam, or alluvial soil allowing its deep taproot to access subsoil moisture.',
    waterAndIrrigationDescription:
      'Drought-tolerant once established; 1–2 protective irrigations at branching and pod-filling stages support steady pod set.',
    cultivationConsiderations: [
      'Ideal intercrop with soybean, cotton, or bajra in Maharashtra dryland farming systems.',
      'Deep taproot improves subsoil structure and nitrogen fixation enriches soil health.',
      'Adopt wilt- and sterility-mosaic-tolerant varieties and monitor pod borers during flowering.',
    ],
    generalPrecautions: [
      'Highly sensitive to standing water and frost; avoid low-lying waterlogged plots.',
      'Cloudy, humid weather during flowering increases pod-borer and pod-fly pressure.',
    ],
  },
];

export function getCurrentIndianSeason(date: Date = new Date()): GrowingSeason {
  const month = date.getMonth() + 1; // 1-12
  if (month >= 6 && month <= 10) return 'Kharif';
  if (month >= 11 || month <= 2) return 'Rabi';
  return 'Zaid';
}
