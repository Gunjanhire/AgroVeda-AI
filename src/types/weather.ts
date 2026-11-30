export interface GeoLocationResult {
  id?: number;
  name: string;
  latitude: number;
  longitude: number;
  country?: string;
  country_code?: string;
  admin1?: string; // State
  admin2?: string; // District
  admin3?: string;
  timezone?: string;
  elevation?: number;
}

export interface ResolvedFarmLocation {
  displayName: string; // e.g., "Gill Patti, Ludhiana, Punjab"
  shortName: string; // e.g., "Ludhiana, Punjab"
  latitude: number;
  longitude: number;
  source: 'farm_details' | 'manual';
  matchedQuery?: string;
  elevation?: number;
}

export interface CurrentWeather {
  temperature: number;
  apparentTemperature: number;
  humidity: number;
  windSpeed: number;
  windDirection: number;
  rain: number;
  precipitation: number;
  weatherCode: number;
  isDay: boolean;
  time: string;
}

export interface DailyForecastItem {
  date: string; // YYYY-MM-DD
  dayLabel: string; // e.g., "Today", "Fri"
  shortDate: string; // e.g., "Nov 13"
  weatherCode: number;
  tempMax: number;
  tempMin: number;
  precipitationSum: number;
  precipitationProbability: number;
  windSpeedMax: number;
  uvIndexMax?: number;
}

export interface HourlyForecastItem {
  time: string; // ISO local timestamp YYYY-MM-DDTHH:MM
  hourLabel: string; // e.g., "09:00", "2 PM"
  temperature: number;
  humidity: number;
  windSpeed: number;
  precipitationProbability: number;
  weatherCode: number;
  isDay: boolean;
}

export interface WeatherData {
  location: ResolvedFarmLocation;
  current: CurrentWeather;
  hourly: HourlyForecastItem[];
  daily: DailyForecastItem[];
  fetchedAt: string;
}

export type InsightSeverity = 'positive' | 'caution' | 'warning' | 'info';
export type InsightCategory = 'rainfall' | 'temperature' | 'wind' | 'activity';

export interface AgriculturalInsight {
  id: string;
  category: InsightCategory;
  severity: InsightSeverity;
  title: string;
  summary: string;
  actionTip: string;
}

export type WeatherConditionType =
  | 'clear'
  | 'partly_cloudy'
  | 'cloudy'
  | 'fog'
  | 'drizzle'
  | 'rain'
  | 'heavy_rain'
  | 'thunderstorm'
  | 'snow';

export interface WeatherCodeInfo {
  label: string;
  description: string;
  type: WeatherConditionType;
}
