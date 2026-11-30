import {
  AgriculturalInsight,
  DailyForecastItem,
  GeoLocationResult,
  HourlyForecastItem,
  ResolvedFarmLocation,
  WeatherCodeInfo,
  WeatherData,
} from '../types/weather';
import { FarmDetails } from '../types/farm';

const GEOCODING_API_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_API_URL = 'https://api.open-meteo.com/v1/forecast';

/**
 * Maps WMO Weather Interpretation Codes (WW) from Open-Meteo to readable agricultural labels.
 */
export function getWeatherCodeInfo(code: number): WeatherCodeInfo {
  if (code === 0) {
    return { label: 'Clear Sky', description: 'Bright sunshine with clear visibility', type: 'clear' };
  }
  if (code === 1) {
    return { label: 'Mainly Clear', description: 'Mostly sunny with minimal cloud cover', type: 'clear' };
  }
  if (code === 2) {
    return { label: 'Partly Cloudy', description: 'Scattered clouds with sunny intervals', type: 'partly_cloudy' };
  }
  if (code === 3) {
    return { label: 'Overcast', description: 'Full cloud cover across the sky', type: 'cloudy' };
  }
  if (code === 45 || code === 48) {
    return { label: 'Fog / Mist', description: 'Low visibility and high surface moisture', type: 'fog' };
  }
  if (code >= 51 && code <= 57) {
    return { label: 'Light Drizzle', description: 'Fine moisture drizzle; high leaf wetness', type: 'drizzle' };
  }
  if ((code >= 61 && code <= 63) || code === 80) {
    return { label: 'Light to Moderate Rain', description: 'Steady rainfall beneficial for soil moisture', type: 'rain' };
  }
  if (code === 65 || code === 66 || code === 67 || code === 81 || code === 82) {
    return { label: 'Heavy Rain', description: 'Intense rainfall; check field drainage channels', type: 'heavy_rain' };
  }
  if (code >= 71 && code <= 77 || code === 85 || code === 86) {
    return { label: 'Snow / Sleet', description: 'Freezing precipitation conditions', type: 'snow' };
  }
  if (code >= 95 && code <= 99) {
    return { label: 'Thunderstorm', description: 'Electrical storm with gusty winds and rain', type: 'thunderstorm' };
  }
  return { label: 'Partly Cloudy', description: 'Variable atmospheric conditions', type: 'partly_cloudy' };
}

/**
 * Formats wind bearing degrees into cardinal compass direction.
 */
export function formatWindDirection(degrees: number): string {
  const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const index = Math.round(((degrees % 360) / 45)) % 8;
  return directions[index] || 'N';
}

/**
 * Searches locations using Open-Meteo Geocoding API.
 * Prioritizes Indian locations when appropriate.
 */
export async function searchLocations(query: string): Promise<GeoLocationResult[]> {
  const trimmed = query.trim();
  if (!trimmed || trimmed.length < 2) return [];

  const url = `${GEOCODING_API_URL}?name=${encodeURIComponent(trimmed)}&count=10&language=en&format=json`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error('Unable to reach location geocoding service.');
  }

  const data = await response.json();
  const results: GeoLocationResult[] = Array.isArray(data?.results) ? data.results : [];
  return results;
}

/**
 * Scores a geocoding candidate against the farmer's saved state and district.
 */
function pickBestIndianCandidate(
  candidates: GeoLocationResult[],
  state?: string,
  district?: string
): GeoLocationResult | null {
  if (!candidates.length) return null;

  const norm = (val?: string) => (val || '').trim().toLowerCase();
  const targetState = norm(state);
  const targetDistrict = norm(district);

  const scored = candidates.map((item) => {
    let score = 0;
    if (norm(item.country_code) === 'in' || norm(item.country) === 'india') {
      score += 100;
    }
    if (targetState && norm(item.admin1).includes(targetState)) {
      score += 50;
    }
    if (
      targetDistrict &&
      (norm(item.admin2).includes(targetDistrict) || norm(item.name).includes(targetDistrict))
    ) {
      score += 40;
    }
    return { item, score };
  });

  scored.sort((a, b) => b.score - a.score);

  // Require at least India match if India candidates exist; otherwise return highest scored if score > 0
  if (scored[0].score >= 100) {
    return scored[0].item;
  }

  const indianMatch = scored.find((s) => norm(s.item.country_code) === 'in');
  if (indianMatch) return indianMatch.item;

  return scored[0].item;
}

/**
 * Resolves coordinates from the user's saved farm_details using hierarchical geocoding:
 * 1. Village (filtered by state/district in India)
 * 2. District (filtered by state in India)
 * 3. State (India)
 */
export async function geocodeFarmLocation(
  farmDetails: Pick<FarmDetails, 'state' | 'district' | 'village'>
): Promise<ResolvedFarmLocation> {
  const state = farmDetails.state?.trim() || '';
  const district = farmDetails.district?.trim() || '';
  const village = farmDetails.village?.trim() || '';

  const formattedFull = [village, district, state].filter(Boolean).join(', ');
  const formattedShort = [district, state].filter(Boolean).join(', ') || state || village;

  // Attempt 1: Search village (verify it matches India + state/district to avoid random global matches)
  if (village) {
    try {
      const villageCandidates = await searchLocations(village);
      const indianCandidates = villageCandidates.filter(
        (c) => (c.country_code || '').toUpperCase() === 'IN'
      );
      const stateOrDistrictMatch = indianCandidates.find((c) => {
        const admin1 = (c.admin1 || '').toLowerCase();
        const admin2 = (c.admin2 || '').toLowerCase();
        const sLower = state.toLowerCase();
        const dLower = district.toLowerCase();
        return (sLower && admin1.includes(sLower)) || (dLower && admin2.includes(dLower));
      });

      if (stateOrDistrictMatch) {
        return {
          displayName: formattedFull || stateOrDistrictMatch.name,
          shortName: formattedShort || stateOrDistrictMatch.name,
          latitude: stateOrDistrictMatch.latitude,
          longitude: stateOrDistrictMatch.longitude,
          source: 'farm_details',
          matchedQuery: stateOrDistrictMatch.name,
          elevation: stateOrDistrictMatch.elevation,
        };
      }
    } catch {
      // Fall through to district lookup
    }
  }

  // Attempt 2: Search district
  if (district) {
    const districtCandidates = await searchLocations(district);
    const bestDistrict = pickBestIndianCandidate(districtCandidates, state, district);
    if (bestDistrict && (bestDistrict.country_code || '').toUpperCase() === 'IN') {
      return {
        displayName: formattedFull || `${bestDistrict.name}, ${state || bestDistrict.admin1 || ''}`,
        shortName: formattedShort || `${bestDistrict.name}, ${bestDistrict.admin1 || ''}`,
        latitude: bestDistrict.latitude,
        longitude: bestDistrict.longitude,
        source: 'farm_details',
        matchedQuery: `${bestDistrict.name}${bestDistrict.admin1 ? `, ${bestDistrict.admin1}` : ''}`,
        elevation: bestDistrict.elevation,
      };
    }
  }

  // Attempt 3: Search state capital / state center
  if (state) {
    const stateCandidates = await searchLocations(state);
    const bestState = pickBestIndianCandidate(stateCandidates, state, district);
    if (bestState && (bestState.country_code || '').toUpperCase() === 'IN') {
      return {
        displayName: formattedFull || bestState.name,
        shortName: formattedShort || bestState.name,
        latitude: bestState.latitude,
        longitude: bestState.longitude,
        source: 'farm_details',
        matchedQuery: bestState.name,
        elevation: bestState.elevation,
      };
    }
  }

  throw new Error(
    `Could not resolve coordinates for "${formattedFull || 'saved farm location'}". Please select a nearby town or district manually.`
  );
}

/**
 * Fetches current weather and 7-day daily forecast from Open-Meteo Forecast API.
 */
export async function fetchOpenMeteoWeather(
  location: ResolvedFarmLocation
): Promise<WeatherData> {
  const params = new URLSearchParams({
    latitude: location.latitude.toString(),
    longitude: location.longitude.toString(),
    current: [
      'temperature_2m',
      'relative_humidity_2m',
      'apparent_temperature',
      'is_day',
      'precipitation',
      'rain',
      'weather_code',
      'wind_speed_10m',
      'wind_direction_10m',
    ].join(','),
    hourly: [
      'temperature_2m',
      'relative_humidity_2m',
      'precipitation_probability',
      'weather_code',
      'wind_speed_10m',
      'is_day',
    ].join(','),
    daily: [
      'weather_code',
      'temperature_2m_max',
      'temperature_2m_min',
      'precipitation_sum',
      'precipitation_probability_max',
      'wind_speed_10m_max',
      'uv_index_max',
    ].join(','),
    timezone: 'auto',
    forecast_days: '7',
  });

  const response = await fetch(`${FORECAST_API_URL}?${params.toString()}`);
  if (!response.ok) {
    throw new Error('Failed to fetch live weather forecast from Open-Meteo.');
  }

  const raw = await response.json();
  if (!raw?.current || !raw?.daily) {
    throw new Error('Weather API returned an unexpected payload.');
  }

  const currentRaw = raw.current;
  const dailyRaw = raw.daily;
  const hourlyRaw = raw.hourly;

  const daily: DailyForecastItem[] = (dailyRaw.time || []).map((dateStr: string, index: number) => {
    const dateObj = new Date(`${dateStr}T00:00:00`);
    const dayLabel =
      index === 0
        ? 'Today'
        : index === 1
        ? 'Tomorrow'
        : dateObj.toLocaleDateString('en-US', { weekday: 'short' });
    const shortDate = dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

    return {
      date: dateStr,
      dayLabel,
      shortDate,
      weatherCode: Number(dailyRaw.weather_code?.[index] ?? 0),
      tempMax: Math.round((dailyRaw.temperature_2m_max?.[index] ?? 0) * 10) / 10,
      tempMin: Math.round((dailyRaw.temperature_2m_min?.[index] ?? 0) * 10) / 10,
      precipitationSum: Math.round((dailyRaw.precipitation_sum?.[index] ?? 0) * 10) / 10,
      precipitationProbability: Math.round(dailyRaw.precipitation_probability_max?.[index] ?? 0),
      windSpeedMax: Math.round(dailyRaw.wind_speed_10m_max?.[index] ?? 0),
      uvIndexMax:
        dailyRaw.uv_index_max?.[index] !== undefined
          ? Math.round(dailyRaw.uv_index_max[index] * 10) / 10
          : undefined,
    };
  });

  // Parse today's hourly forecast (or next 24h starting from current hour)
  const hourlyTimes: string[] = Array.isArray(hourlyRaw?.time) ? hourlyRaw.time : [];
  const currentTimePrefix = typeof currentRaw.time === 'string' ? currentRaw.time.slice(0, 13) : '';
  const startIndex = currentTimePrefix
    ? Math.max(
        0,
        hourlyTimes.findIndex((t) => t.slice(0, 13) >= currentTimePrefix)
      )
    : 0;
  const hourlySliceIndices = hourlyTimes
    .map((_, idx) => idx)
    .slice(startIndex, startIndex + 24);

  const hourly: HourlyForecastItem[] = hourlySliceIndices.map((idx) => {
    const timeStr = hourlyTimes[idx];
    const hourNum = Number(timeStr.slice(11, 13));
    const hourLabel =
      idx === startIndex
        ? 'Now'
        : hourNum === 0
        ? '12 AM'
        : hourNum < 12
        ? `${hourNum} AM`
        : hourNum === 12
        ? '12 PM'
        : `${hourNum - 12} PM`;

    return {
      time: timeStr,
      hourLabel,
      temperature: Math.round((hourlyRaw.temperature_2m?.[idx] ?? 0) * 10) / 10,
      humidity: Math.round(hourlyRaw.relative_humidity_2m?.[idx] ?? 0),
      windSpeed: Math.round((hourlyRaw.wind_speed_10m?.[idx] ?? 0) * 10) / 10,
      precipitationProbability: Math.round(hourlyRaw.precipitation_probability?.[idx] ?? 0),
      weatherCode: Number(hourlyRaw.weather_code?.[idx] ?? 0),
      isDay: Boolean(hourlyRaw.is_day?.[idx] ?? 1),
    };
  });

  return {
    location,
    current: {
      temperature: Math.round((currentRaw.temperature_2m ?? 0) * 10) / 10,
      apparentTemperature: Math.round((currentRaw.apparent_temperature ?? 0) * 10) / 10,
      humidity: Math.round(currentRaw.relative_humidity_2m ?? 0),
      windSpeed: Math.round((currentRaw.wind_speed_10m ?? 0) * 10) / 10,
      windDirection: Math.round(currentRaw.wind_direction_10m ?? 0),
      rain: Math.round((currentRaw.rain ?? 0) * 10) / 10,
      precipitation: Math.round((currentRaw.precipitation ?? 0) * 10) / 10,
      weatherCode: Number(currentRaw.weather_code ?? 0),
      isDay: Boolean(currentRaw.is_day ?? 1),
      time: currentRaw.time || new Date().toISOString(),
    },
    hourly,
    daily,
    fetchedAt: new Date().toISOString(),
  };
}

/**
 * Generates simple, rule-based agricultural advisories from live current & 7-day forecast data.
 * Explicitly labeled in UI as general advisories, not official weather warnings.
 */
export function generateAgriculturalInsights(weather: WeatherData): AgriculturalInsight[] {
  const insights: AgriculturalInsight[] = [];
  const { current, daily } = weather;

  const today = daily[0];
  const next3Days = daily.slice(0, 3);
  const maxRainProb3Days = Math.max(...next3Days.map((d) => d.precipitationProbability), 0);
  const totalRain3Days = next3Days.reduce((acc, d) => acc + d.precipitationSum, 0);
  const maxTemp3Days = Math.max(...next3Days.map((d) => d.tempMax), current.temperature);
  const minTemp3Days = Math.min(...next3Days.map((d) => d.tempMin), current.temperature);
  const maxWind3Days = Math.max(...next3Days.map((d) => d.windSpeedMax), current.windSpeed);

  // 1. Rainfall & Irrigation Consideration
  if (current.rain > 0 || (today && (today.precipitationProbability >= 60 || today.precipitationSum >= 5))) {
    insights.push({
      id: 'rain-irrigation-hold',
      category: 'rainfall',
      severity: 'caution',
      title: 'Hold Irrigation & Check Field Drainage',
      summary: `Rain is expected soon (${today?.precipitationProbability ?? 0}% probability, ~${today?.precipitationSum ?? current.rain} mm).`,
      actionTip:
        'Skip scheduled pump irrigation today to prevent root waterlogging and conserve groundwater. Ensure bund outlets remain clear.',
    });
  } else if (maxRainProb3Days >= 50 || totalRain3Days >= 8) {
    const rainyDay = next3Days.find((d) => d.precipitationProbability >= 50 || d.precipitationSum >= 4);
    insights.push({
      id: 'rain-upcoming',
      category: 'rainfall',
      severity: 'info',
      title: `Rain Expected Around ${rainyDay?.dayLabel || 'Upcoming Days'}`,
      summary: `Up to ${Math.round(totalRain3Days * 10) / 10} mm cumulative rainfall is forecast over the next 72 hours (${maxRainProb3Days}% peak chance).`,
      actionTip:
        'Apply only light supplemental irrigation if soil is dry, and complete fertilizer top-dressing after light showers rather than before heavy rain.',
    });
  } else {
    insights.push({
      id: 'rain-dry-irrigation',
      category: 'rainfall',
      severity: 'positive',
      title: 'Dry Spell Ahead — Plan Scheduled Irrigation',
      summary: `Low rainfall chance (${maxRainProb3Days}% max) over the next 3 days with minimal expected precipitation (${Math.round(totalRain3Days * 10) / 10} mm).`,
      actionTip:
        'Maintain regular soil moisture checks at root depth (10–15 cm) and schedule drip or canal irrigation during early morning or late evening.',
    });
  }

  // 2. High-Temperature / Thermal Advisory
  if (current.temperature >= 35 || maxTemp3Days >= 36) {
    insights.push({
      id: 'temp-high',
      category: 'temperature',
      severity: 'warning',
      title: 'High-Temperature Heat Stress Advisory',
      summary: `Daytime temperatures are forecast to reach ${maxTemp3Days}°C, increasing crop evapotranspiration.`,
      actionTip:
        'Irrigate early morning (before 9 AM) or after sunset to minimize evaporation loss. Apply organic straw mulch where possible to cool topsoil.',
    });
  } else if (minTemp3Days <= 8) {
    insights.push({
      id: 'temp-cool',
      category: 'temperature',
      severity: 'caution',
      title: 'Cool Night Temperatures Expected',
      summary: `Nighttime temperatures may dip to ${minTemp3Days}°C over the next 3 days.`,
      actionTip:
        'Keep soil lightly moist in sensitive vegetable nurseries or young seedlings to buffer against cold night air.',
    });
  } else {
    insights.push({
      id: 'temp-optimal',
      category: 'temperature',
      severity: 'positive',
      title: 'Favorable Thermal Range for Crop Growth',
      summary: `Current ${current.temperature}°C and 3-day range (${minTemp3Days}°C – ${maxTemp3Days}°C) support healthy vegetative growth.`,
      actionTip:
        'Moderate temperatures are supportive of nutrient uptake, flowering, and routine field scouting.',
    });
  }

  // 3. Strong-Wind Advisory
  if (current.windSpeed >= 20 || maxWind3Days >= 25) {
    insights.push({
      id: 'wind-strong',
      category: 'wind',
      severity: 'warning',
      title: 'Strong Wind Advisory — Avoid Foliar Spraying',
      summary: `Wind speeds are currently ${current.windSpeed} km/h with gusts up to ${maxWind3Days} km/h forecast.`,
      actionTip:
        'Postpone pesticide, herbicide, or liquid foliar fertilizer spraying to avoid chemical drift and uneven coverage. Inspect tall crops for lodging.',
    });
  } else if (current.windSpeed >= 13) {
    insights.push({
      id: 'wind-moderate',
      category: 'wind',
      severity: 'info',
      title: 'Moderate Breeze — Spray Early Morning',
      summary: `Current winds are ${current.windSpeed} km/h (${formatWindDirection(current.windDirection)}).`,
      actionTip:
        'If spraying is needed, choose calm dawn hours and use low-drift nozzles close to the crop canopy.',
    });
  } else {
    insights.push({
      id: 'wind-calm',
      category: 'wind',
      severity: 'positive',
      title: 'Calm Wind Conditions Ideal for Spraying',
      summary: `Light wind speed (${current.windSpeed} km/h ${formatWindDirection(current.windDirection)}) minimizes spray drift risk.`,
      actionTip:
        'Good atmospheric stability for targeted foliar nutrition or bio-pesticide application if rain is not imminent.',
    });
  }

  // 4. Suitable Weather Conditions for Field Activities
  const suitableDays = daily.filter(
    (d) => d.precipitationProbability < 30 && d.windSpeedMax < 20 && d.tempMax < 36
  );
  const isTodaySuitable =
    current.rain === 0 &&
    current.windSpeed < 18 &&
    (today?.precipitationProbability ?? 0) < 35 &&
    current.temperature < 35;

  if (isTodaySuitable) {
    insights.push({
      id: 'activity-suitable',
      category: 'activity',
      severity: 'positive',
      title: 'Good Window for Field Operations Today',
      summary: `${suitableDays.length} of the next 7 days offer favorable dry, calm conditions for fieldwork.`,
      actionTip:
        'Suitable today for weeding, intercultural operations, soil sampling, fertilizer application, or harvesting dry mature grain.',
    });
  } else {
    const nextGoodDay = suitableDays.find((d) => d.dayLabel !== 'Today');
    insights.push({
      id: 'activity-caution',
      category: 'activity',
      severity: 'caution',
      title: 'Plan Heavy Fieldwork Around Weather Shifts',
      summary: nextGoodDay
        ? `Better field conditions expected starting ${nextGoodDay.dayLabel} (${nextGoodDay.shortDate}).`
        : 'Monitor daily rain and wind shifts before scheduling sensitive operations.',
      actionTip:
        'Prioritize indoor equipment maintenance, seed preparation, or drainage checks today and schedule spraying or harvesting on calmer, dry days.',
    });
  }

  return insights;
}
