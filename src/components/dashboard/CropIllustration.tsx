import React from 'react';
import wheatPhoto from '../../assets/images/crop_wheat_ears_1794468292489.jpg';
import cottonPhoto from '../../assets/images/crop_cotton_bolls_1794468292864.jpg';
import { CropImageKey } from '../../data/cropsDataset';

interface CropIllustrationProps {
  imageKey: CropImageKey;
  cropName: string;
  className?: string;
}

const PHOTO_MAP: Partial<Record<CropImageKey, string>> = {
  wheat: wheatPhoto,
  cotton: cottonPhoto,
};

const PALETTES: Record<CropImageKey, { bg: string; accent: string; soft: string }> = {
  soybean: { bg: 'from-[#2A4E33] via-[#3A6842] to-[#568153]', accent: '#C5EF45', soft: '#DDF0C6' },
  cotton: { bg: 'from-[#233E30] via-[#315B3B] to-[#567458]', accent: '#F7F5EF', soft: '#E8EFE6' },
  sugarcane: { bg: 'from-[#1D402B] via-[#2F633F] to-[#4F8554]', accent: '#D9F57A', soft: '#CCE6B6' },
  wheat: { bg: 'from-[#6B4E1B] via-[#9E752B] to-[#C9A047]', accent: '#FCE8A6', soft: '#F5DFB0' },
  chickpea: { bg: 'from-[#334F2C] via-[#4D6E3F] to-[#7D8C56]', accent: '#E8D59C', soft: '#E4ECCB' },
  onion: { bg: 'from-[#4A2232] via-[#7A3548] to-[#9E4F5E]', accent: '#F8D4DC', soft: '#EFC2CD' },
  tomato: { bg: 'from-[#5A211C] via-[#8F2E22] to-[#C2452D]', accent: '#FFD4C7', soft: '#F9C4B4' },
  maize: { bg: 'from-[#364F24] via-[#5C7A2B] to-[#A68B29]', accent: '#FBE06B', soft: '#E9F2B8' },
  groundnut: { bg: 'from-[#593D23] via-[#855C34] to-[#B0834F]', accent: '#F6DFB7', soft: '#EAD2AC' },
  sorghum: { bg: 'from-[#4C3923] via-[#785936] to-[#A47E4F]', accent: '#F5DFBA', soft: '#E9D6B5' },
  pearl_millet: { bg: 'from-[#3E482A] via-[#666F41] to-[#92955B]', accent: '#ECE8B8', soft: '#DEE0BE' },
  pigeon_pea: { bg: 'from-[#2E4C2E] via-[#4D6F3D] to-[#8C8B3E]', accent: '#F6E27F', soft: '#DFEBBE' },
};

function renderBotanicalSvg(imageKey: CropImageKey) {
  switch (imageKey) {
    case 'soybean':
      return (
        <svg viewBox="0 0 220 140" className="w-full h-full" aria-hidden="true">
          <path d="M55 135 Q95 95 135 28" stroke="#DDF0C6" strokeWidth="4" strokeLinecap="round" fill="none" />
          <path d="M98 76 Q64 56 44 68 Q68 92 98 76 Z" fill="#9CAF88" />
          <path d="M116 54 Q152 38 176 52 Q152 78 116 54 Z" fill="#B5CFA0" />
          <g transform="translate(88 78) rotate(-20)">
            <path d="M0 0 C18 -10 42 -6 56 8 C42 22 18 22 0 10 Z" fill="#C5EF45" stroke="#153226" strokeWidth="1.5" />
            <circle cx="17" cy="4" r="5" fill="#7EA936" />
            <circle cx="31" cy="6" r="5" fill="#7EA936" />
            <circle cx="44" cy="8" r="4.5" fill="#7EA936" />
          </g>
          <g transform="translate(106 94) rotate(12)">
            <path d="M0 0 C16 -8 38 -5 50 7 C36 20 16 19 0 9 Z" fill="#B2DF44" stroke="#153226" strokeWidth="1.5" />
            <circle cx="15" cy="4" r="4.2" fill="#6F9A2C" />
            <circle cx="28" cy="5.5" r="4.2" fill="#6F9A2C" />
            <circle cx="40" cy="7" r="3.8" fill="#6F9A2C" />
          </g>
        </svg>
      );
    case 'sugarcane':
      return (
        <svg viewBox="0 0 220 140" className="w-full h-full" aria-hidden="true">
          {[76, 108, 140].map((x, idx) => (
            <g key={x} transform={`rotate(${idx === 0 ? -5 : idx === 2 ? 5 : 0} ${x} 135)`}>
              <rect x={x - 7} y="20" width="14" height="120" rx="5" fill={idx === 1 ? '#D9F57A' : '#B7DC6C'} stroke="#1B4229" strokeWidth="1.6" />
              {[42, 68, 94, 120].map((y) => (
                <line key={y} x1={x - 8} y1={y} x2={x + 8} y2={y} stroke="#1B4229" strokeWidth="2.4" strokeLinecap="round" />
              ))}
            </g>
          ))}
          <path d="M72 34 Q36 18 18 46 Q46 38 72 44 Z" fill="#9CAF88" />
          <path d="M148 30 Q186 14 204 44 Q174 36 148 42 Z" fill="#A9C495" />
          <path d="M108 22 Q94 4 64 16 Q90 22 108 32 Z" fill="#C5EF45" opacity="0.9" />
        </svg>
      );
    case 'chickpea':
      return (
        <svg viewBox="0 0 220 140" className="w-full h-full" aria-hidden="true">
          <path d="M110 135 L110 34" stroke="#E4ECCB" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M110 92 Q74 74 52 54" stroke="#D2E2B2" strokeWidth="2.6" strokeLinecap="round" fill="none" />
          <path d="M110 76 Q146 62 168 42" stroke="#D2E2B2" strokeWidth="2.6" strokeLinecap="round" fill="none" />
          {[
            [68, 68], [84, 78], [136, 66], [152, 54], [96, 52], [124, 46],
          ].map(([cx, cy], i) => (
            <ellipse key={i} cx={cx} cy={cy} rx="7" ry="4.5" transform={`rotate(${i % 2 ? -25 : 25} ${cx} ${cy})`} fill="#9CAF88" />
          ))}
          <ellipse cx="92" cy="96" rx="14" ry="10" fill="#E8D59C" stroke="#4D3D1C" strokeWidth="1.6" />
          <ellipse cx="132" cy="92" rx="15" ry="11" fill="#DEC47E" stroke="#4D3D1C" strokeWidth="1.6" />
          <ellipse cx="112" cy="112" rx="13" ry="9.5" fill="#F0DFAD" stroke="#4D3D1C" strokeWidth="1.6" />
        </svg>
      );
    case 'onion':
      return (
        <svg viewBox="0 0 220 140" className="w-full h-full" aria-hidden="true">
          <path d="M108 58 Q102 28 92 14 M112 58 Q112 24 114 10 M116 58 Q126 30 138 18" stroke="#B7DF74" strokeWidth="4.5" strokeLinecap="round" fill="none" />
          <path d="M112 52 C142 64 156 84 148 106 C140 124 124 130 112 130 C100 130 84 124 76 106 C68 84 82 64 112 52 Z" fill="#C94B63" stroke="#4A1723" strokeWidth="2" />
          <path d="M112 55 C128 70 134 94 126 124" stroke="#F4A8B8" strokeWidth="2" fill="none" opacity="0.7" />
          <path d="M112 55 C96 70 90 94 98 124" stroke="#F4A8B8" strokeWidth="2" fill="none" opacity="0.7" />
          <path d="M68 82 C84 88 92 102 86 116 C81 126 70 130 62 130 C54 130 44 126 40 116 C34 102 44 88 68 82 Z" fill="#A6354E" stroke="#4A1723" strokeWidth="1.8" />
        </svg>
      );
    case 'tomato':
      return (
        <svg viewBox="0 0 220 140" className="w-full h-full" aria-hidden="true">
          <path d="M40 28 Q110 42 180 24" stroke="#9CAF88" strokeWidth="4" strokeLinecap="round" fill="none" />
          <circle cx="96" cy="88" r="32" fill="#E8412C" stroke="#5A150E" strokeWidth="2" />
          <ellipse cx="85" cy="76" rx="9" ry="5" transform="rotate(-28 85 76)" fill="#FF9E8E" opacity="0.55" />
          <path d="M96 55 L90 46 L96 51 L104 45 L100 54 L108 58 L97 58 L86 60 Z" fill="#467A3C" />
          <circle cx="144" cy="96" r="24" fill="#D43420" stroke="#5A150E" strokeWidth="2" />
          <ellipse cx="136" cy="88" rx="6.5" ry="3.5" transform="rotate(-28 136 88)" fill="#FF9E8E" opacity="0.5" />
          <path d="M144 71 L139 64 L144 68 L150 63 L147 71 L153 74 L144 74 L136 75 Z" fill="#467A3C" />
        </svg>
      );
    case 'maize':
      return (
        <svg viewBox="0 0 220 140" className="w-full h-full" aria-hidden="true">
          <path d="M112 24 C132 34 136 82 126 118 C118 126 106 126 98 118 C88 82 92 34 112 24 Z" fill="#F5C73B" stroke="#6B4C0E" strokeWidth="2" />
          {[42, 56, 70, 84, 98].map((y) => (
            <g key={y}>
              <circle cx="104" cy={y} r="4.2" fill="#FFE47A" />
              <circle cx="112" cy={y - 2} r="4.2" fill="#EBB422" />
              <circle cx="120" cy={y} r="4.2" fill="#FFE47A" />
            </g>
          ))}
          <path d="M96 124 C66 108 58 68 76 42 C78 78 88 102 106 120 Z" fill="#639642" stroke="#1E3F24" strokeWidth="1.6" />
          <path d="M128 124 C158 108 166 68 148 42 C146 78 136 102 118 120 Z" fill="#77AD4D" stroke="#1E3F24" strokeWidth="1.6" />
        </svg>
      );
    case 'groundnut':
      return (
        <svg viewBox="0 0 220 140" className="w-full h-full" aria-hidden="true">
          <g transform="translate(56 76) rotate(-22)">
            <path d="M12 0 C22 -2 28 4 36 4 C44 4 50 -2 62 0 C74 3 76 22 62 26 C50 28 44 22 36 22 C28 22 22 28 12 26 C-2 22 0 3 12 0 Z" fill="#E8C38A" stroke="#69461F" strokeWidth="2" />
            <path d="M10 13 H64 M20 4 V22 M36 6 V20 M52 4 V22" stroke="#B5874B" strokeWidth="1.2" opacity="0.7" />
          </g>
          <g transform="translate(106 86) rotate(18)">
            <path d="M10 0 C20 -2 26 4 34 4 C42 4 48 -2 58 0 C70 3 72 20 58 24 C48 26 42 20 34 20 C26 20 20 26 10 24 C-2 20 0 3 10 0 Z" fill="#DFB577" stroke="#69461F" strokeWidth="2" />
            <path d="M8 12 H60 M18 4 V20 M34 5 V19 M48 4 V20" stroke="#A6783D" strokeWidth="1.2" opacity="0.7" />
          </g>
          <path d="M74 44 Q98 20 124 44 Q98 54 74 44 Z" fill="#9CAF88" />
          <path d="M114 48 Q144 26 164 52 Q134 62 114 48 Z" fill="#7FA166" />
        </svg>
      );
    case 'sorghum':
      return (
        <svg viewBox="0 0 220 140" className="w-full h-full" aria-hidden="true">
          <path d="M110 138 L110 76" stroke="#DFC896" strokeWidth="5" strokeLinecap="round" />
          <path d="M110 106 Q68 94 46 116 Q76 116 110 118 Z" fill="#9CAF88" />
          <path d="M110 98 Q152 86 174 108 Q144 108 110 110 Z" fill="#88A173" />
          <ellipse cx="110" cy="52" rx="22" ry="34" fill="#EBD09B" stroke="#6A4A20" strokeWidth="1.8" />
          {[
            [102, 34], [116, 36], [98, 48], [110, 46], [122, 50],
            [100, 62], [112, 60], [120, 64], [108, 72],
          ].map(([cx, cy], i) => (
            <circle key={i} cx={cx} cy={cy} r="5.5" fill={i % 2 ? '#F6E4BE' : '#D9B472'} stroke="#7B5828" strokeWidth="0.9" />
          ))}
        </svg>
      );
    case 'pearl_millet':
      return (
        <svg viewBox="0 0 220 140" className="w-full h-full" aria-hidden="true">
          {[88, 114, 138].map((x, idx) => (
            <g key={x} transform={`rotate(${idx === 0 ? -12 : idx === 2 ? 12 : 0} ${x} 135)`}>
              <line x1={x} y1="138" x2={x} y2="78" stroke="#D2D9A8" strokeWidth="3.5" strokeLinecap="round" />
              <rect x={x - 9} y="22" width="18" height="62" rx="9" fill={idx === 1 ? '#D5CC8E' : '#B9B374'} stroke="#4B4F28" strokeWidth="1.6" />
              {[32, 42, 52, 62, 72].map((y) => (
                <g key={y}>
                  <circle cx={x - 3} cy={y} r="2.2" fill="#F2EEBE" />
                  <circle cx={x + 3} cy={y + 3} r="2.2" fill="#9A9454" />
                </g>
              ))}
            </g>
          ))}
        </svg>
      );
    case 'pigeon_pea':
    default:
      return (
        <svg viewBox="0 0 220 140" className="w-full h-full" aria-hidden="true">
          <path d="M62 135 Q102 92 146 28" stroke="#DFEBBE" strokeWidth="3.8" strokeLinecap="round" fill="none" />
          <path d="M104 70 Q68 48 48 58 Q70 80 104 70 Z" fill="#9CAF88" />
          <path d="M122 50 Q158 34 178 48 Q154 68 122 50 Z" fill="#89A870" />
          <g transform="translate(88 80) rotate(-14)">
            <path d="M0 4 C14 -6 38 -6 56 4 C42 18 16 18 0 10 Z" fill="#D5D26A" stroke="#4D4E1D" strokeWidth="1.6" />
            <circle cx="15" cy="5" r="4" fill="#9A8928" />
            <circle cx="28" cy="5.5" r="4" fill="#9A8928" />
            <circle cx="41" cy="6" r="4" fill="#9A8928" />
          </g>
          <circle cx="144" cy="34" r="7" fill="#F6E27F" />
          <circle cx="156" cy="40" r="5.5" fill="#E8C748" />
        </svg>
      );
  }
}

export const CropIllustration: React.FC<CropIllustrationProps> = ({
  imageKey,
  cropName,
  className = 'h-40',
}) => {
  const photo = PHOTO_MAP[imageKey];
  const palette = PALETTES[imageKey];

  if (photo) {
    return (
      <div className={`relative w-full overflow-hidden bg-[#153226] ${className}`}>
        <img
          src={photo}
          alt={`${cropName} crop field`}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#153226]/75 via-[#153226]/15 to-transparent pointer-events-none" />
      </div>
    );
  }

  return (
    <div
      className={`relative w-full overflow-hidden bg-gradient-to-br ${palette.bg} ${className}`}
      role="img"
      aria-label={`${cropName} botanical illustration`}
    >
      {/* Soft agricultural horizon light */}
      <div
        className="absolute -top-10 -right-10 w-40 h-40 rounded-full opacity-20 blur-2xl pointer-events-none"
        style={{ backgroundColor: palette.accent }}
      />
      <div
        className="absolute -bottom-12 -left-10 w-44 h-44 rounded-full opacity-15 blur-2xl pointer-events-none"
        style={{ backgroundColor: palette.soft }}
      />
      {/* Subtle field contour lines */}
      <svg
        viewBox="0 0 320 140"
        preserveAspectRatio="none"
        className="absolute inset-0 w-full h-full opacity-15 pointer-events-none"
        aria-hidden="true"
      >
        <path d="M0 108 Q90 88 180 106 T320 96 L320 140 L0 140 Z" fill="#0D2018" />
        <path d="M0 122 Q110 104 220 120 T320 112 L320 140 L0 140 Z" fill="#0D2018" />
      </svg>

      <div className="relative z-10 w-full h-full flex items-center justify-center p-3 transition-transform duration-500 group-hover:scale-105">
        {renderBotanicalSvg(imageKey)}
      </div>
      <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#0D2018]/65 to-transparent pointer-events-none" />
    </div>
  );
};
