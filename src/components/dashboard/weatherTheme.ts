import { WeatherConditionType } from '../../types/weather';
import sunnyImg from '../../assets/images/weather_sunny_field_1794555771783.jpg';
import cloudyImg from '../../assets/images/weather_cloudy_sky_1794555772455.jpg';
import rainyImg from '../../assets/images/weather_rainy_field_1794555771139.jpg';
import stormImg from '../../assets/images/weather_storm_sky_1794555771704.jpg';
import partlyCloudyImg from '../../assets/images/agri_crop_canopy_1794467372593.jpg';

export interface DynamicWeatherTheme {
  label: string;
  bgImage: string;
  bgAlt: string;
  gradientClass: string;
  cardOverlayClass: string;
  lineColor: string;
  areaFillTop: string;
  badgeClass: string;
}

export function getDynamicWeatherTheme(type?: WeatherConditionType): DynamicWeatherTheme {
  switch (type) {
    case 'clear':
      return {
        label: 'Sunny & Clear',
        bgImage: sunnyImg,
        bgAlt: 'Golden sunlight beaming across green agricultural fields',
        gradientClass: 'from-amber-600/82 via-orange-600/78 to-amber-950/92',
        cardOverlayClass: 'from-amber-600/78 via-orange-700/76 to-amber-950/90',
        lineColor: '#FDE047',
        areaFillTop: 'rgba(253, 224, 71, 0.36)',
        badgeClass: 'bg-amber-300/25 text-amber-100 border-amber-200/40',
      };

    case 'partly_cloudy':
      return {
        label: 'Partly Cloudy',
        bgImage: partlyCloudyImg,
        bgAlt: 'Green agricultural fields beneath partly cloudy skies',
        gradientClass: 'from-sky-700/85 via-sky-600/74 to-amber-600/82',
        cardOverlayClass: 'from-sky-700/82 via-sky-700/74 to-amber-700/82',
        lineColor: '#C5EF45',
        areaFillTop: 'rgba(197, 239, 69, 0.32)',
        badgeClass: 'bg-sky-200/20 text-sky-50 border-sky-200/35',
      };

    case 'cloudy':
    case 'fog':
      return {
        label: 'Cloudy & Overcast',
        bgImage: cloudyImg,
        bgAlt: 'Cool overcast sky with layered clouds above green fields',
        gradientClass: 'from-slate-700/86 via-slate-800/84 to-sky-950/92',
        cardOverlayClass: 'from-slate-700/84 via-slate-800/82 to-sky-950/90',
        lineColor: '#93C5FD',
        areaFillTop: 'rgba(147, 197, 253, 0.32)',
        badgeClass: 'bg-slate-200/20 text-slate-100 border-slate-300/30',
      };

    case 'drizzle':
    case 'rain':
    case 'heavy_rain':
    case 'snow':
      return {
        label: 'Rainy Conditions',
        bgImage: rainyImg,
        bgAlt: 'Rain showers watering green agricultural fields',
        gradientClass: 'from-blue-800/88 via-blue-900/86 to-slate-950/94',
        cardOverlayClass: 'from-blue-800/85 via-blue-900/85 to-slate-950/92',
        lineColor: '#60A5FA',
        areaFillTop: 'rgba(96, 165, 250, 0.35)',
        badgeClass: 'bg-blue-300/20 text-blue-50 border-blue-200/35',
      };

    case 'thunderstorm':
      return {
        label: 'Thunderstorm',
        bgImage: stormImg,
        bgAlt: 'Dramatic dark thunderstorm clouds gathering over open farmland',
        gradientClass: 'from-slate-950/92 via-indigo-950/90 to-slate-900/95',
        cardOverlayClass: 'from-slate-950/90 via-indigo-950/88 to-slate-900/95',
        lineColor: '#A5B4FC',
        areaFillTop: 'rgba(165, 180, 252, 0.34)',
        badgeClass: 'bg-indigo-300/20 text-indigo-100 border-indigo-200/35',
      };

    default:
      return {
        label: 'Farm Weather',
        bgImage: partlyCloudyImg,
        bgAlt: 'Lush green agricultural fields',
        gradientClass: 'from-[#315B3B]/92 via-[#23472B]/88 to-[#153226]/94',
        cardOverlayClass: 'from-[#315B3B]/88 via-[#23472B]/84 to-[#153226]/92',
        lineColor: '#C5EF45',
        areaFillTop: 'rgba(197, 239, 69, 0.30)',
        badgeClass: 'bg-white/15 text-white border-white/25',
      };
  }
}
