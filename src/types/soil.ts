export interface SoilTestInput {
  test_date: string;
  sample_label: string;
  nitrogen: number | null;
  phosphorus: number | null;
  potassium: number | null;
  soil_ph: number | null;
  organic_carbon: number | null;
  electrical_conductivity: number | null;
  soil_moisture: number | null;
  notes?: string;
}

export interface SoilTestRecord extends SoilTestInput {
  id: string;
  user_id: string;
  health_score: number | null;
  overall_status: string | null;
  created_at?: string;
}

export type ParameterStatus =
  | 'deficient'
  | 'optimal'
  | 'excess'
  | 'acidic'
  | 'alkaline'
  | 'saline'
  | 'dry'
  | 'wet'
  | 'missing';

export type SoilParameterKey =
  | 'nitrogen'
  | 'phosphorus'
  | 'potassium'
  | 'soil_ph'
  | 'organic_carbon'
  | 'electrical_conductivity'
  | 'soil_moisture';

export interface ParameterEvaluation {
  key: SoilParameterKey;
  label: string;
  shortLabel: string;
  value: number | null;
  unit: string;
  measured: boolean;
  status: ParameterStatus;
  classification: string;
  optimalRangeLabel: string;
  explanation: string;
  /** Normalized 0-100 marker position on the range bar */
  normalizedPosition: number | null;
  /** Normalized optimal band start/end (0-100) for visual range charts */
  optimalBandStart: number;
  optimalBandEnd: number;
  minScale: number;
  maxScale: number;
}

export interface SoilRecommendation {
  id: string;
  parameterKey: SoilParameterKey | 'general';
  priority: 'attention' | 'moderate' | 'maintain';
  title: string;
  parameterSummary: string;
  guidance: string;
}

export interface SoilHealthAnalysis {
  score: number | null;
  overallLabel: 'Healthy & Balanced' | 'Moderate — Needs Targeted Care' | 'Attention Needed' | 'Incomplete Data';
  measuredCount: number;
  totalParameters: number;
  summaryText: string;
  deficiencies: string[];
  excesses: string[];
  phAssessment: string;
  salinityAssessment: string;
  evaluations: ParameterEvaluation[];
  recommendations: SoilRecommendation[];
}

export type BookingStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';

export interface SoilTestBookingInput {
  full_name: string;
  mobile: string;
  farm_location: string;
  preferred_date: string;
  additional_info?: string;
}

export interface SoilTestBookingRecord extends SoilTestBookingInput {
  id: string;
  booking_id: string;
  user_id: string;
  status: BookingStatus;
  confirmed_appointment_date: string | null;
  assigned_lab_name: string | null;
  assigned_lab_address: string | null;
  assigned_lab_contact: string | null;
  admin_notes: string | null;
  created_at?: string;
  updated_at?: string;
}

