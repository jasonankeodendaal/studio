
"use client";

import React from 'react';
import type { BadgeStyle, EmblemShape } from '@/lib/types';

interface BadgeIconProps {
  style: BadgeStyle;
  division: number;
}

// --- SVG Definitions ---
const Defs: React.FC<{ p: BadgeStyle['palette'], id: string }> = ({ p, id }) => (
  <defs>
    <linearGradient id={`grad-frame-${id}`} x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stopColor={p.frame[1]} />
      <stop offset="100%" stopColor={p.frame[0]} />
    </linearGradient>
    <linearGradient id={`grad-plate-${id}`} x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stopColor={p.plate[1]} />
      <stop offset="100%" stopColor={p.plate[0]} />
    </linearGradient>
    <linearGradient id={`grad-emblem-${id}`} x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stopColor={p.emblem[1]} />
      <stop offset="100%" stopColor={p.emblem[0]} />
    </linearGradient>

    <filter id={`filter-drop-shadow-${id}`} x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="6" dy="8" stdDeviation="6" floodColor="#000000" floodOpacity="0.6" />
    </filter>

    <filter id={`filter-texture-${id}`}>
        <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="3" seed="20" result="noise"/>
        <feDisplacementMap in="SourceGraphic" in2="noise" scale="1.2" xChannelSelector="R" yChannelSelector="G" />
    </filter>

    <filter id={`filter-glow-${id}`}  x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur in="SourceGraphic" stdDeviation="2.5" result="blur" />
      <feMerge>
        <feMergeNode in="blur" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
  </defs>
);

// --- Modular Components ---
const HexFrame: React.FC<{ p: BadgeStyle['palette'], id: string }> = ({ p, id }) => (
  <g>
    {/* Base Frame */}
    <path d="M60 2 L118 31 V 89 L60 118 L2 89 V 31 Z" fill={`url(#grad-frame-${id})`} />
    {/* Inner Bevel Highlight */}
    <path d="M60 8 L112 35 V 85 L60 112 L8 85 V 35 Z" fill={p.frame[1]} fillOpacity="0.5" />
    {/* Definition Stroke */}
    <path d="M60 2 L118 31 V 89 L60 118 L2 89 V 31 Z" stroke={p.frame[0]} strokeOpacity="0.7" strokeWidth="1.5" fill="none" />
  </g>
);

const BackPlate: React.FC<{ p: BadgeStyle['palette'], id: string }> = ({ p, id }) => (
  <g>
    {/* Inner shadow for depth */}
    <path d="M60 6 L114 33 V 87 L60 114 L6 87 V 33 Z" fill={p.plate[0]} fillOpacity="0.8" transform="translate(0, 1)" />
    {/* Main Plate */}
    <path d="M60 6 L114 33 V 87 L60 114 L6 87 V 33 Z" fill={`url(#grad-plate-${id})`} filter={`url(#filter-texture-${id})`} />
  </g>
);

const Chevrons: React.FC<{ count: number, fill: string, id: string }> = ({ count, fill, id }) => {
  const chevronPath = "M-5 -8 L0 0 L5 -8 L2.5 -8 L0 -4 L-2.5 -8 Z";
  const positions = [
    { x: 60, y: 92 },
    { x: 50, y: 98 }, { x: 70, y: 98 },
    { x: 42, y: 104 }, { x: 78, y: 104 },
  ];
  return (
    <g filter={`url(#filter-glow-${id})`}>
      {Array.from({ length: Math.min(count, 5) }).map((_, i) => (
        <g key={i} transform={`translate(${positions[i].x} ${positions[i].y})`}>
          <path d={chevronPath} fill={fill} />
          {/* Crystal Highlight */}
          <path d="M-1.5 -7 L0 -4 L1.5 -7Z" fill="#fff" fillOpacity="0.7" />
        </g>
      ))}
    </g>
  );
};


// --- Unique Tier Emblems ---
const Emblems: React.FC<{ shape: EmblemShape, p: BadgeStyle['palette'], id: string }> = ({ shape, p, id }) => {
  const fill = `url(#grad-emblem-${id})`;
  const dark = p.emblem[0];
  const light = p.emblem[1];

  const emblemPaths: Record<EmblemShape, JSX.Element> = {
    rookie: <path d="M45 50 L60 75 L75 50 L60 65 Z" fill={fill} stroke={dark} strokeWidth="1" />,
    veteran: <g>
        <path d="M40 50 L60 70 L80 50 L60 60 Z" fill={fill} stroke={dark} strokeWidth="1"/>
        <path d="M48 68 L60 82 L72 68 L60 75 Z" fill={fill} stroke={dark} strokeWidth="1"/>
      </g>,
    elite: <g>
        <path d="M30 45 L60 75 L90 45 L60 65 Z" fill={fill} stroke={dark} strokeWidth="1.5" />
        <path d="M40 47 L60 65 L80 47 L60 58 Z" fill={light} fillOpacity="0.5"/>
      </g>,
    pro: <g>
        <path d="M25 40 L60 80 L95 40 V 60 L60 70 L25 60 Z" fill={fill} stroke={dark} strokeWidth="1.5"/>
        <path d="M35 45 L60 65 L85 45 V 55 L60 60 L35 55 Z" fill={light} fillOpacity="0.5"/>
      </g>,
    master: <g>
        <path d="M20 70 L60 30 L100 70 L85 70 L60 50 L35 70 Z" fill={fill} stroke={dark} strokeWidth="1.5" />
        <path d="M20 75 L60 35 L100 75 L85 75 L60 55 L35 75 Z" fill={dark} fillOpacity="0.3" transform="translate(0, 2)"/>
      </g>,
    grandMaster: <g>
        <path d="M20 70 L60 30 L100 70 L85 70 L60 50 L35 70 Z" fill={fill} stroke={dark} strokeWidth="1.5" />
        <path d="M20 75 L60 35 L100 75 L85 75 L60 55 L35 75 Z" fill={dark} fillOpacity="0.3" transform="translate(0, 2)"/>
        <path d="M50 60 L60 45 L70 60 L60 55 Z" fill={p.accent} />
      </g>,
    legendary: <g>
        <path d="M15 80 L25 80 L60 40 L95 80 L105 80 L60 25 Z" fill={fill} stroke={dark} strokeWidth="1.5" />
        <path d="M30 75 L60 50 L90 75 L60 65 Z" fill={fill} stroke={dark} strokeWidth="1" />
        <path d="M35 73 L60 55 L85 73 L60 63 Z" fill={light} fillOpacity="0.6" />
    </g>,
    mythic: <g>
        <path d="M60,35 A 40 40 0 0 1 100 75 H 85 A 25 25 0 0 0 60 50" fill={fill} />
        <path d="M60,35 A 40 40 0 0 0 20 75 H 35 A 25 25 0 0 1 60 50" fill={fill} />
        <circle cx="60" cy="45" r="5" fill={p.accent} />
    </g>,
    apex: <g>
        <path d="M20 30 L60 70 L100 30 L80 30 L60 50 L40 30Z" fill={fill} stroke={dark} strokeWidth="1"/>
        <path d="M20 80 L60 40 L100 80 L80 80 L60 60 L40 80Z" fill={fill} stroke={dark} strokeWidth="1"/>
    </g>,
    stellar: <g>
        <path d="M60 25 L70 50 L95 55 L75 75 L80 100 L60 85 L40 100 L45 75 L25 55 L50 50 Z" fill={fill} stroke={dark} strokeWidth="1.5"/>
        <circle cx="60" cy="60" r="10" fill={p.accent} stroke="white" strokeWidth="1"/>
    </g>,
  };

  return <g>{emblemPaths[shape]}</g>;
};


// --- Main Badge Icon Component ---
const BadgeIcon: React.FC<BadgeIconProps> = ({ style, division }) => {
    const { emblem, palette } = style;
    const uniqueId = React.useId().replace(/:/g, "");

    return (
        <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" aria-label={`Rank badge: ${emblem} division ${division}`} width="100%" height="100%">
            <Defs p={palette} id={uniqueId} />
            <g filter={`url(#filter-drop-shadow-${uniqueId})`}>
                <HexFrame p={palette} id={uniqueId} />
                <BackPlate p={palette} id={uniqueId} />
                <Emblems shape={emblem} p={palette} id={uniqueId} />
            </g>
            <Chevrons count={division} fill={palette.accent} id={uniqueId} />
        </svg>
    );
};

export default BadgeIcon;
