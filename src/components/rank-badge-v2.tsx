"use client";
import * as React from 'react';
import type { RankStyle } from '@/lib/types';

// Emblem paths
const EMBLEMS: Record<string, React.ReactNode> = {
  rookie: <path d="M50 70 L60 50 L50 30 L40 50 Z" />,
  veteran: (
    <>
      <path d="M50 75 L50 25" strokeWidth="4" />
      <path d="M35 65 L50 50 L65 65" strokeWidth="3" fill="none" />
      <path d="M35 45 L50 30 L65 45" strokeWidth="3" fill="none" />
    </>
  ),
  elite: <path d="M50 25 L65 40 L65 60 L50 75 L35 60 L35 40 Z" />,
  pro: <path d="M50 25 L70 50 L50 75 L30 50 Z" strokeWidth="2" />,
  master: <path d="M50 25 L75 50 L65 75 L35 75 L25 50 Z" />,
  grandMaster: <path d="M50 25 L80 50 L50 75 L20 50 Z" strokeWidth="2" />,
  legendary: <path d="M50 25 L85 50 L75 75 L25 75 L15 50 Z" />,
  mythic: (
    <>
      <path d="M50 25 L90 50 L75 75 L25 75 L10 50 Z" strokeWidth="1" />
      <circle cx="50" cy="50" r="8" fill="none" strokeWidth="2" />
    </>
  ),
  // Add other emblem paths here if needed
  apex: <path d="M50 20L80 70H20Z" />,
  stellar: (
    <>
      <path d="M50 20L75 45L65 75h-30L25 45Z" />
      <path d="M50 20L80 70H20Z" fill="none" strokeWidth="2" />
    </>
  ),
};

const Pip = ({ x, y, fill }: { x: number, y: number, fill: string }) => (
  <circle cx={x} cy={y} r="2.5" fill={fill} />
);

const DivisionPips = ({ division, accentColor }: { division: number, accentColor: string }) => {
  const pips = [];
  const positions = [
    { x: 50, y: 88 }, // 1
    { x: 42, y: 88 }, { x: 58, y: 88 }, // 2
    { x: 34, y: 88 }, { x: 50, y: 88 }, { x: 66, y: 88 }, // 3
    { x: 26, y: 88 }, { x: 42, y: 88 }, { x: 58, y: 88 }, { x: 74, y: 88 }, // 4
    { x: 18, y: 88 }, { x: 34, y: 88 }, { x: 50, y: 88 }, { x: 66, y: 88 }, { x: 82, y: 88 } // 5
  ];
  const count = Math.min(division, 5);
  
  if (count > 0) {
    const startIdx = [0, 1, 3, 6, 10][count-1];
    
    for (let i = 0; i < count; i++) {
      const pos = positions[startIdx + i];
      pips.push(<Pip key={i} x={pos.x} y={pos.y} fill={accentColor} />);
    }
  }


  return <g>{pips}</g>;
};

export const RankBadgeV2 = ({ style, division }: { style: RankStyle, division: number }) => {
  const { emblem, palette } = style;
  const uniqueId = React.useId().replace(/:/g, "");
  const frameGradId = `frame-${uniqueId}`;
  const plateGradId = `plate-${uniqueId}`;
  const emblemGradId = `emblem-${uniqueId}`;

  const EmblemComponent = EMBLEMS[emblem] || null;

  return (
    <svg viewBox="0 0 100 100" width="100%" height="100%">
      <defs>
        <linearGradient id={frameGradId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={palette.frame[0]} />
          <stop offset="100%" stopColor={palette.frame[1]} />
        </linearGradient>
        <linearGradient id={plateGradId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={palette.plate[0]} />
          <stop offset="100%" stopColor={palette.plate[1]} />
        </linearGradient>
        <linearGradient id={emblemGradId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={palette.emblem[0]} />
          <stop offset="100%" stopColor={palette.emblem[1]} />
        </linearGradient>
        <filter id="shadow" x="-50%" y="-50%" width="200%" height="200%">
            <feDropShadow dx="0" dy="2" stdDeviation="2" floodColor="#000" floodOpacity="0.5"/>
        </filter>
      </defs>

      <g filter="url(#shadow)">
        {/* Frame */}
        <path d="M50 2 L98 25 L98 75 L50 98 L2 75 L2 25 Z" fill={`url(#${frameGradId})`} />
        {/* Plate */}
        <path d="M50 6 L94 27 L94 73 L50 94 L6 73 L6 27 Z" fill={`url(#${plateGradId})`} />
      </g>

      {/* Emblem */}
      <g fill={`url(#${emblemGradId})`} stroke={palette.accent} strokeWidth="0.5">
        {EmblemComponent}
      </g>
      
      {/* Division Pips */}
      <DivisionPips division={division} accentColor={palette.accent} />

    </svg>
  );
};
