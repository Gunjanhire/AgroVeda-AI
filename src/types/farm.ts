export interface FarmDetails {
  id?: string;
  user_id: string;
  state: string;
  district: string;
  village: string;
  land_area: number | string;
  soil_type: string;
  irrigation_method: string;
  current_crops: string;
  farming_experience: string;
  created_at?: string;
  updated_at?: string;
}

export const INDIAN_STATES = [
  'Punjab',
  'Haryana',
  'Uttar Pradesh',
  'Madhya Pradesh',
  'Rajasthan',
  'Gujarat',
  'Maharashtra',
  'Bihar',
  'Karnataka',
  'Andhra Pradesh',
  'Telangana',
  'Tamil Nadu',
  'West Bengal',
  'Odisha',
  'Assam',
  'Chhattisgarh',
  'Jharkhand',
  'Uttarakhand',
  'Himachal Pradesh',
  'Kerala',
] as const;

export const SOIL_TYPES = [
  'Alluvial Loam',
  'Black Soil (Regur)',
  'Red & Yellow Soil',
  'Clayey Loam',
  'Sandy Loam',
  'Laterite Soil',
  'Desert / Arid Soil',
  'Mountain Soil',
] as const;

export const IRRIGATION_METHODS = [
  'Tube-well / Borewell',
  'Canal Irrigation',
  'Drip Irrigation (Micro)',
  'Sprinkler System',
  'Canal + Tube-well Combined',
  'Rainfed / Monsoon Dependent',
  'River Lift Irrigation',
] as const;

export const FARMING_EXPERIENCE_OPTIONS = [
  '1 - 3 Years (Novice Cultivator)',
  '3 - 7 Years (Practicing Farmer)',
  '7 - 15 Years (Experienced Agronomist)',
  '15 - 25 Years (Master Farmer)',
  '25+ Years (Generational Cultivator)',
] as const;
