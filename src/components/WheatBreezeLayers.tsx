import React from 'react';
import wheatHeroImg from '../assets/images/crop_wheat_ears_1794468292489.jpg';

interface WheatStalkProps {
  className?: string;
  swayClass: string;
  headNodClass: string;
  leafClassLeft: string;
  leafClassRight: string;
  delayClass: string;
  variant?: 'foreground' | 'midground';
  leanAngle?: 'left' | 'right' | 'center';
}

/**
 * Photorealistically shaded golden wheat stalk with independent stem sway,
 * articulated grain-head bending, slender fluttering leaves, and fine sunlit awns.
 */
const BotanicalWheatStalk: React.FC<WheatStalkProps> = ({
  className = '',
  swayClass,
  headNodClass,
  leafClassLeft,
  leafClassRight,
  delayClass,
  variant = 'foreground',
  leanAngle = 'right',
}) => {
  const isMid = variant === 'midground';
  const uid = React.useId().replace(/:/g, '');
  const stemGradId = `wheatStem_${uid}`;
  const grainGradId = `wheatGrain_${uid}`;
  const leafGradId = `wheatLeaf_${uid}`;

  const stemPath =
    leanAngle === 'left'
      ? 'M60 400 Q58 290 52 195 Q48 152 44 126'
      : leanAngle === 'center'
      ? 'M60 400 Q61 290 60 195 Q59 152 60 124'
      : 'M60 400 Q63 290 68 195 Q72 152 76 126';

  const headOriginX = leanAngle === 'left' ? 44 : leanAngle === 'center' ? 60 : 76;
  const headTilt = leanAngle === 'left' ? -10 : leanAngle === 'center' ? 3 : 12;

  return (
    <svg
      viewBox="0 0 120 400"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={`${swayClass} ${delayClass} ${
        isMid ? 'opacity-70 blur-[0.7px]' : 'opacity-95 drop-shadow-[0_4px_10px_rgba(21,50,38,0.35)]'
      } ${className}`}
    >
      <defs>
        <linearGradient id={stemGradId} x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#6D4510" />
          <stop offset="55%" stopColor="#C98D32" />
          <stop offset="100%" stopColor="#F5D77F" />
        </linearGradient>
        <linearGradient id={grainGradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFF0B8" />
          <stop offset="45%" stopColor="#E4B04A" />
          <stop offset="100%" stopColor="#8F5914" />
        </linearGradient>
        <linearGradient id={leafGradId} x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#7C5A1A" />
          <stop offset="65%" stopColor="#B8903D" />
          <stop offset="100%" stopColor="#E6C66D" />
        </linearGradient>
      </defs>

      {/* Main Stalk Stem */}
      <path
        d={stemPath}
        stroke={`url(#${stemGradId})`}
        strokeWidth={isMid ? '2.6' : '3.2'}
        strokeLinecap="round"
      />

      {/* Lower Left Fluttering Leaf */}
      <g className={`${leafClassLeft} ${delayClass}`}>
        <path
          d="M57 308 Q30 270 12 224 Q34 252 57 294 Z"
          fill={`url(#${leafGradId})`}
          opacity="0.92"
        />
      </g>

      {/* Upper Right Fluttering Leaf */}
      <g className={`${leafClassRight} ${delayClass}`}>
        <path
          d="M64 250 Q92 214 108 174 Q88 198 64 238 Z"
          fill={`url(#${leafGradId})`}
          opacity="0.88"
        />
      </g>

      {/* Articulated Wheat Ear / Head (Separate Micro-Bending at Collar) */}
      <g transform={`translate(${headOriginX}, 126) rotate(${headTilt})`}>
        <g className={`${headNodClass} ${delayClass}`}>
          {/* Delicate Sunlit Bearded Awns (Whiskers) */}
          <g
            stroke="#FCEBA8"
            strokeOpacity={isMid ? '0.45' : '0.78'}
            strokeWidth={isMid ? '0.6' : '0.85'}
            strokeLinecap="round"
          >
            <line x1="-4" y1="-12" x2="-15" y2="-68" />
            <line x1="4" y1="-16" x2="13" y2="-74" />
            <line x1="-5" y1="-26" x2="-16" y2="-86" />
            <line x1="5" y1="-30" x2="15" y2="-92" />
            <line x1="-4" y1="-42" x2="-14" y2="-102" />
            <line x1="4" y1="-46" x2="14" y2="-108" />
            <line x1="-3" y1="-58" x2="-11" y2="-116" />
            <line x1="3" y1="-62" x2="11" y2="-118" />
            <line x1="0" y1="-74" x2="2" y2="-126" />
          </g>

          {/* Plump Braided Wheat Spikelets */}
          {[
            { y: -8, side: -1 },
            { y: -15, side: 1 },
            { y: -23, side: -1 },
            { y: -30, side: 1 },
            { y: -38, side: -1 },
            { y: -45, side: 1 },
            { y: -53, side: -1 },
            { y: -60, side: 1 },
            { y: -68, side: -1 },
            { y: -74, side: 1 },
            { y: -82, side: 0 },
          ].map((grain, i) => {
            const xOffset = grain.side * 4.5;
            const grainRot = grain.side * 22;
            const scale = i > 8 ? 0.78 : i > 6 ? 0.9 : 1;
            return (
              <ellipse
                key={i}
                cx={xOffset}
                cy={grain.y}
                rx={4.4 * scale}
                ry={9.2 * scale}
                transform={`rotate(${grainRot} ${xOffset} ${grain.y})`}
                fill={`url(#${grainGradId})`}
                stroke="#7A4910"
                strokeOpacity="0.35"
                strokeWidth="0.6"
              />
            );
          })}
        </g>
      </g>
    </svg>
  );
};

export const WheatBreezeLayers: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      data-testid="hero-wheat-wind-layers"
      className="absolute inset-0 overflow-hidden pointer-events-none select-none"
    >
      {/* Layer 1 (z-[1]): Middle-Ground Wheat Field Wave (Upper sky & horizon remain 100% stationary via soft mask) */}
      <div className="absolute inset-0 z-[1] overflow-hidden">
        <img
          src={wheatHeroImg}
          alt=""
          referrerPolicy="no-referrer"
          className="wheat-mid-canopy-wave w-[104%] -ml-[2%] h-full object-cover object-center opacity-50"
        />

        {/* Softly Out-of-Focus Middle-Ground Swaying Wheat Stalks */}
        <BotanicalWheatStalk
          variant="midground"
          leanAngle="right"
          swayClass="wheat-mid-sway-1"
          headNodClass="wheat-head-nod-b"
          leafClassLeft="wheat-leaf-flutter-a"
          leafClassRight="wheat-leaf-flutter-b"
          delayClass="wheat-wave-d1"
          className="absolute -bottom-6 left-[34%] w-24 sm:w-28 h-[230px] sm:h-[290px]"
        />
        <BotanicalWheatStalk
          variant="midground"
          leanAngle="center"
          swayClass="wheat-mid-sway-2"
          headNodClass="wheat-head-nod-a"
          leafClassLeft="wheat-leaf-flutter-b"
          leafClassRight="wheat-leaf-flutter-a"
          delayClass="wheat-wave-d2"
          className="absolute -bottom-4 left-[48%] w-24 sm:w-28 h-[250px] sm:h-[310px]"
        />
        <BotanicalWheatStalk
          variant="midground"
          leanAngle="right"
          swayClass="wheat-mid-sway-1"
          headNodClass="wheat-head-nod-b"
          leafClassLeft="wheat-leaf-flutter-a"
          leafClassRight="wheat-leaf-flutter-b"
          delayClass="wheat-wave-d4"
          className="absolute -bottom-5 left-[62%] w-24 sm:w-32 h-[260px] sm:h-[320px]"
        />
        <BotanicalWheatStalk
          variant="midground"
          leanAngle="left"
          swayClass="wheat-mid-sway-2"
          headNodClass="wheat-head-nod-a"
          leafClassLeft="wheat-leaf-flutter-a"
          leafClassRight="wheat-leaf-flutter-b"
          delayClass="wheat-wave-d5"
          className="absolute -bottom-6 right-[18%] w-24 sm:w-28 h-[240px] sm:h-[300px]"
        />
        <BotanicalWheatStalk
          variant="midground"
          leanAngle="right"
          swayClass="wheat-mid-sway-1"
          headNodClass="wheat-head-nod-b"
          leafClassLeft="wheat-leaf-flutter-b"
          leafClassRight="wheat-leaf-flutter-a"
          delayClass="wheat-wave-d7"
          className="absolute -bottom-6 right-[5%] w-24 sm:w-28 h-[250px] sm:h-[305px]"
        />
      </div>

      {/* Layer 2 (z-[2]): Crisp Foreground Wheat Stalks Swaying Across Field */}
      <div className="absolute inset-0 z-[2] overflow-hidden">
        {/* Lower-left subtle silhouetted foreground wheat */}
        <BotanicalWheatStalk
          variant="foreground"
          leanAngle="right"
          swayClass="wheat-stalk-sway-2"
          headNodClass="wheat-head-nod-a"
          leafClassLeft="wheat-leaf-flutter-a"
          leafClassRight="wheat-leaf-flutter-b"
          delayClass="wheat-wave-d0"
          className="hidden sm:block absolute -bottom-8 left-[3%] w-28 h-[260px] opacity-65"
        />

        {/* Center-right sun-drenched wheat wave */}
        <BotanicalWheatStalk
          variant="foreground"
          leanAngle="right"
          swayClass="wheat-stalk-sway-1"
          headNodClass="wheat-head-nod-a"
          leafClassLeft="wheat-leaf-flutter-a"
          leafClassRight="wheat-leaf-flutter-b"
          delayClass="wheat-wave-d2"
          className="absolute -bottom-6 left-[42%] sm:left-[47%] w-28 sm:w-36 h-[290px] sm:h-[390px]"
        />
        <BotanicalWheatStalk
          variant="foreground"
          leanAngle="center"
          swayClass="wheat-stalk-sway-3"
          headNodClass="wheat-head-nod-b"
          leafClassLeft="wheat-leaf-flutter-b"
          leafClassRight="wheat-leaf-flutter-a"
          delayClass="wheat-wave-d3"
          className="absolute -bottom-8 left-[54%] sm:left-[58%] w-32 sm:w-40 h-[320px] sm:h-[440px]"
        />
        <BotanicalWheatStalk
          variant="foreground"
          leanAngle="right"
          swayClass="wheat-stalk-sway-4"
          headNodClass="wheat-head-nod-a"
          leafClassLeft="wheat-leaf-flutter-a"
          leafClassRight="wheat-leaf-flutter-b"
          delayClass="wheat-wave-d4"
          className="absolute -bottom-6 right-[22%] sm:right-[24%] w-32 sm:w-44 h-[350px] sm:h-[480px]"
        />
        <BotanicalWheatStalk
          variant="foreground"
          leanAngle="left"
          swayClass="wheat-stalk-sway-2"
          headNodClass="wheat-head-nod-b"
          leafClassLeft="wheat-leaf-flutter-b"
          leafClassRight="wheat-leaf-flutter-a"
          delayClass="wheat-wave-d5"
          className="absolute -bottom-8 right-[12%] sm:right-[14%] w-36 sm:w-44 h-[370px] sm:h-[500px]"
        />
        <BotanicalWheatStalk
          variant="foreground"
          leanAngle="right"
          swayClass="wheat-stalk-sway-1"
          headNodClass="wheat-head-nod-a"
          leafClassLeft="wheat-leaf-flutter-a"
          leafClassRight="wheat-leaf-flutter-b"
          delayClass="wheat-wave-d6"
          className="absolute -bottom-6 right-[2%] sm:right-[4%] w-32 sm:w-44 h-[330px] sm:h-[460px]"
        />
        <BotanicalWheatStalk
          variant="foreground"
          leanAngle="center"
          swayClass="wheat-stalk-sway-3"
          headNodClass="wheat-head-nod-b"
          leafClassLeft="wheat-leaf-flutter-b"
          leafClassRight="wheat-leaf-flutter-a"
          delayClass="wheat-wave-d7"
          className="hidden md:block absolute -bottom-10 -right-4 w-36 h-[410px]"
        />
      </div>
    </div>
  );
};
