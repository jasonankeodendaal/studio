
"use client";

import * as React from "react";

// --- Base Components & Definitions ---
const Definitions = () => (
  <defs>
    <linearGradient id="silver-grad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stopColor="#d1d5db" />
      <stop offset="50%" stopColor="#9ca3af" />
      <stop offset="100%" stopColor="#d1d5db" />
    </linearGradient>
    <linearGradient id="gold-grad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stopColor="#fde047" />
      <stop offset="50%" stopColor="#ca8a04" />
      <stop offset="100%" stopColor="#facc15" />
    </linearGradient>
    <pattern id="grey-camo" patternUnits="userSpaceOnUse" width="100" height="100">
        <image href="https://www.transparenttextures.com/patterns/military.png" x="0" y="0" width="100" height="100" />
        <rect width="100" height="100" fill="#4b5563" fillOpacity="0.8" />
    </pattern>
    <pattern id="blue-camo" patternUnits="userSpaceOnUse" width="100" height="100">
        <image href="https://www.transparenttextures.com/patterns/military.png" x="0" y="0" width="100" height="100" />
        <rect width="100" height="100" fill="#3b82f6" fillOpacity="0.6" />
    </pattern>
    <filter id="badge-shadow" x="-50%" y="-50%" width="200%" height="200%">
      <feDropShadow dx="2" dy="2" stdDeviation="2" floodColor="#000" floodOpacity="0.5" />
    </filter>
  </defs>
);

const BadgeBase = ({ fill = "url(#grey-camo)", children, ...props }) => (
    <svg viewBox="0 0 200 50" {...props}>
        <Definitions />
        <path d="M5 0 L195 0 L200 5 L200 45 L195 50 L5 50 L0 45 L0 5 Z" fill="#1f2937" stroke="#6b7280" strokeWidth="1.5" filter="url(#badge-shadow)" />
        <path d="M6 1 L194 1 L199 6 L199 44 L194 49 L6 49 L1 44 L1 6 Z" fill={fill} />
        {children}
    </svg>
);

const Chevron = ({ fill = "url(#silver-grad)", ...props }) => (
    <path d="M-15 -15 L0 0 L-15 15 L-10 15 L5 0 L-10 -15 Z" fill={fill} stroke="#111827" strokeWidth="0.5" {...props} />
);

const Star = ({ fill = "url(#gold-grad)", ...props }) => (
  <path d="M0 -10 L2.94 -3.09 L9.51 -3.09 L4.76 1.18 L6.18 8.09 L0 4 L-6.18 8.09 L-4.76 1.18 L-9.51 -3.09 L-2.94 -3.09 Z" fill={fill} stroke="#422006" strokeWidth="0.5" {...props} />
);

const Laurel = ({ fill = "url(#gold-grad)", ...props }) => (
    <path d="M0,0 C10,10 10,25 0,35 C5,25 5,10 0,0" fill="none" stroke={fill} strokeWidth="2" strokeLinecap="round" {...props} />
);

const AK47 = ({ fill = "url(#gold-grad)", ...props }) => (
    <g transform="scale(0.05)" {...props}>
        <path fill={fill} d="M495.39,248.83,392.1,145.54h-180a12,12,0,0,0,0,24H224.4l-33.33,18.89a12,12,0,0,0-5.8,10.15V221.4a44,44,0,0,0-88,0v12.89a12,12,0,0,0-5.8,10.15L58.15,283.33H12a12,12,0,0,0,0,24H58.15l33.33,18.89a12,12,0,0,0,5.8,1.85h0a12,12,0,0,0,5.8-1.85l33.33-18.89H224.4l33.33,18.89a12,12,0,0,0,5.8,1.85h0a12,12,0,0,0,5.8-1.85L302.67,283.33H373a12,12,0,0,0,9.43-4.95l112-16a12,12,0,0,0,8.41-11.43V253.33A12,12,0,0,0,495.39,248.83ZM289.87,273.89,268.4,285.54,244.2,271.65l10.8-6.12,10.4-5.9L289.87,273.89Zm-90.6-16.12L188.4,264.9,152.27,284,136.4,274.67l33.33-18.89ZM188.4,217.21l16.8-9.52,16.8,9.52-16.8,9.52Zm-52,85a20,20,0,1,1,20-20A20,20,0,0,1,136.4,302.21ZM384.1,192.4a12,12,0,0,0-12,12v44.8a12,12,0,0,0,24,0v-44.8A12,12,0,0,0,384.1,192.4Zm-29.43-46.86,81.14-81.15a12,12,0,0,0-17-17L337.67,128.53a12,12,0,1,0,17,17Z"/>
    </g>
);

const Eagle = ({ fill = "url(#gold-grad)", ...props }) => (
    <g transform="scale(0.1)" {...props}>
        <path fill={fill} d="M228.6,98.6a23.9,23.9,0,0,0-33.9,0L180,113.3,165.3,98.6a24,24,0,0,0-33.9,33.9l14.7,14.7-14.7,14.7a24,24,0,0,0,33.9,33.9L180,180.7l14.7,14.7a24,24,0,0,0,33.9-33.9L213.9,147l14.7-14.7A23.9,23.9,0,0,0,228.6,98.6ZM204,156a8,8,0,1,1,8-8A8,8,0,0,1,204,156Z"/>
        <path fill={fill} d="M112.2,240a12,12,0,0,0,11.3-8.2c19.3-64,48.2-74.2,63.1-77.8v-28c-15.3-3.6-45.2-13.8-63.5-77.5a12,12,0,0,0-22.6,0C81.3,112.5,51.4,122.7,36.1,126.3v28c14.9,3.6,43.8,13.8,63.1,77.8A12,12,0,0,0,112.2,240Z"/>
    </g>
);

const Globe = ({...props}) => (
    <g {...props}>
        <circle cx="0" cy="0" r="15" fill="#3b82f6" stroke="#e0f2fe" strokeWidth="1" />
        <path d="M-12 0 C-5 -10, 5 -10, 12 0 C5 10, -5 10, -12 0" fill="none" stroke="#e0f2fe" strokeWidth="0.5" />
        <path d="M-10 -5 C-5 0, 5 0, 10 -5" fill="none" stroke="#e0f2fe" strokeWidth="0.5" />
        <path d="M-10 5 C-5 0, 5 0, 10 5" fill="none" stroke="#e0f2fe" strokeWidth="0.5" />
        <path d="M0 -12 C10 -5, 10 5, 0 12 C-10 5, -10 -5, 0 -12" fill="none" stroke="#e0f2fe" strokeWidth="0.5" />
    </g>
);


// --- Rank Badge Components ---

// SILVER
export const R1_Badge = (props: React.SVGProps<SVGSVGElement>) => (<BadgeBase {...props}><Chevron transform="translate(100, 25)" /></BadgeBase>);
export const R2_Badge = (props: React.SVGProps<SVGSVGElement>) => (<BadgeBase {...props}><Chevron transform="translate(90, 25)" /><Chevron transform="translate(110, 25)" /></BadgeBase>);
export const R3_Badge = (props: React.SVGProps<SVGSVGElement>) => (<BadgeBase {...props}><Chevron transform="translate(80, 25)" /><Chevron transform="translate(100, 25)" /><Chevron transform="translate(120, 25)" /></BadgeBase>);
export const R4_Badge = (props: React.SVGProps<SVGSVGElement>) => (<BadgeBase {...props}><Chevron transform="translate(70, 25)" /><Chevron transform="translate(90, 25)" /><Chevron transform="translate(110, 25)" /><Chevron transform="translate(130, 25)" /></BadgeBase>);
export const R5_Badge = (props: React.SVGProps<SVGSVGElement>) => (<BadgeBase {...props}><path d="M50 10 L55 20 L50 30 L45 20Z" fill="url(#silver-grad)" /><Chevron transform="translate(80, 25)" /><Chevron transform="translate(100, 25)" /><Chevron transform="translate(120, 25)" /></BadgeBase>);
export const R6_Badge = (props: React.SVGProps<SVGSVGElement>) => (<BadgeBase {...props}><path d="M50 10 L55 20 L50 30 L45 20Z" fill="url(#silver-grad)" /><Chevron transform="translate(70, 25)" /><Chevron transform="translate(90, 25)" /><Chevron transform="translate(110, 25)" /><Chevron transform="translate(130, 25)" /></BadgeBase>);

// GOLD NOVA
export const R7_Badge = (props: React.SVGProps<SVGSVGElement>) => (<BadgeBase fill="url(#blue-camo)" {...props}><Laurel transform="translate(85, 9)" /><Laurel transform="translate(115, 9) scale(-1, 1)" /><Star transform="translate(100, 25)" /></BadgeBase>);
export const R8_Badge = (props: React.SVGProps<SVGSVGElement>) => (<BadgeBase fill="url(#blue-camo)" {...props}><Laurel transform="translate(75, 9)" /><Laurel transform="translate(125, 9) scale(-1, 1)" /><Star transform="translate(90, 25)" /><Star transform="translate(110, 25)" /></BadgeBase>);
export const R9_Badge = (props: React.SVGProps<SVGSVGElement>) => (<BadgeBase fill="url(#blue-camo)" {...props}><Laurel transform="translate(65, 9)" /><Laurel transform="translate(135, 9) scale(-1, 1)" /><Star transform="translate(80, 25)" /><Star transform="translate(100, 25)" /><Star transform="translate(120, 25)" /></BadgeBase>);
export const R10_Badge = (props: React.SVGProps<SVGSVGElement>) => (<BadgeBase fill="url(#blue-camo)" {...props}><Laurel transform="translate(55, 9)" /><Laurel transform="translate(145, 9) scale(-1, 1)" /><Star transform="translate(70, 25)" /><Star transform="translate(90, 25)" /><Star transform="translate(110, 25)" /><Star transform="translate(130, 25)" /></BadgeBase>);

// MASTER GUARDIAN
export const R11_Badge = (props: React.SVGProps<SVGSVGElement>) => (<BadgeBase fill="url(#blue-camo)" {...props}><AK47 transform="translate(100, 25)" /></BadgeBase>);
export const R12_Badge = (props: React.SVGProps<SVGSVGElement>) => (<BadgeBase fill="url(#blue-camo)" {...props}><Laurel transform="translate(75, 9)" /><Laurel transform="translate(125, 9) scale(-1, 1)" /><AK47 transform="translate(100, 25)" /></BadgeBase>);
export const R13_Badge = (props: React.SVGProps<SVGSVGElement>) => (<BadgeBase fill="url(#blue-camo)" {...props}><AK47 transform="translate(100, 25) rotate(15)" /><AK47 transform="translate(100, 25) rotate(-15)" /></BadgeBase>);

// LEGENDARY EAGLE
export const R14_Badge = (props: React.SVGProps<SVGSVGElement>) => (<BadgeBase fill="url(#blue-camo)" {...props}><Eagle transform="translate(100, 25)" /></BadgeBase>);
export const R15_Badge = (props: React.SVGProps<SVGSVGElement>) => (<BadgeBase fill="url(#blue-camo)" {...props}><Laurel transform="translate(70, 9)" /><Laurel transform="translate(130, 9) scale(-1, 1)" /><Eagle transform="translate(100, 25)" /></BadgeBase>);

// SUPREME & GLOBAL
export const R16_Badge = (props: React.SVGProps<SVGSVGElement>) => (<BadgeBase fill="#111827" {...props}><path d="M50 5 L150 5 L150 45 L50 45 L40 25Z" fill="#1f2937" stroke="url(#gold-grad)" strokeWidth="1" /><Eagle transform="translate(100, 25)" /></BadgeBase>);
export const R17_Badge = (props: React.SVGProps<SVGSVGElement>) => (<BadgeBase fill="#111827" {...props}><path d="M50 5 L150 5 L150 45 L50 45 L40 25Z" fill="#1f2937" stroke="url(#gold-grad)" strokeWidth="1" /><Globe transform="translate(100, 25)" /></BadgeBase>);

// Fallback (for unassigned ranks)
export const UnknownBadge = (props: React.SVGProps<SVGSVGElement>) => (<BadgeBase {...props}><text x="100" y="32" textAnchor="middle" fontSize="20" fill="white">?</text></BadgeBase>);


// --- Placeholder Ranks to fill up to 40 ---
// Here, we can create variations by combining elements or changing colors
// For simplicity, I'm duplicating some and adding a number overlay to show the concept
const PlaceholderBadge = ({ rankNum, ...props }: { rankNum: number } & React.SVGProps<SVGSVGElement>) => (
    <BadgeBase {...props}>
        <R16_Badge />
        <rect x="160" y="15" width="30" height="20" fill="rgba(0,0,0,0.7)" rx="3" />
        <text x="175" y="30" textAnchor="middle" fontSize="12" fill="white">{rankNum}</text>
    </BadgeBase>
);

export const R18_Badge = (props: React.SVGProps<SVGSVGElement>) => (<PlaceholderBadge rankNum={18} {...props} />);
export const R19_Badge = (props: React.SVGProps<SVGSVGElement>) => (<PlaceholderBadge rankNum={19} {...props} />);
export const R20_Badge = (props: React.SVGProps<SVGSVGElement>) => (<PlaceholderBadge rankNum={20} {...props} />);
export const R21_Badge = (props: React.SVGProps<SVGSVGElement>) => (<PlaceholderBadge rankNum={21} {...props} />);
export const R22_Badge = (props: React.SVGProps<SVGSVGElement>) => (<PlaceholderBadge rankNum={22} {...props} />);
export const R23_Badge = (props: React.SVGProps<SVGSVGElement>) => (<PlaceholderBadge rankNum={23} {...props} />);
export const R24_Badge = (props: React.SVGProps<SVGSVGElement>) => (<PlaceholderBadge rankNum={24} {...props} />);
export const R25_Badge = (props: React.SVGProps<SVGSVGElement>) => (<PlaceholderBadge rankNum={25} {...props} />);
export const R26_Badge = (props: React.SVGProps<SVGSVGElement>) => (<PlaceholderBadge rankNum={26} {...props} />);
export const R27_Badge = (props: React.SVGProps<SVGSVGElement>) => (<PlaceholderBadge rankNum={27} {...props} />);
export const R28_Badge = (props: React.SVGProps<SVGSVGElement>) => (<PlaceholderBadge rankNum={28} {...props} />);
export const R29_Badge = (props: React.SVGProps<SVGSVGElement>) => (<PlaceholderBadge rankNum={29} {...props} />);
export const R30_Badge = (props: React.SVGProps<SVGSVGElement>) => (<PlaceholderBadge rankNum={30} {...props} />);
export const R31_Badge = (props: React.SVGProps<SVGSVGElement>) => (<PlaceholderBadge rankNum={31} {...props} />);
export const R32_Badge = (props: React.SVGProps<SVGSVGElement>) => (<PlaceholderBadge rankNum={32} {...props} />);
export const R33_Badge = (props: React.SVGProps<SVGSVGElement>) => (<PlaceholderBadge rankNum={33} {...props} />);
export const R34_Badge = (props: React.SVGProps<SVGSVGElement>) => (<PlaceholderBadge rankNum={34} {...props} />);
export const R35_Badge = (props: React.SVGProps<SVGSVGElement>) => (<PlaceholderBadge rankNum={35} {...props} />);
export const R36_Badge = (props: React.SVGProps<SVGSVGElement>) => (<PlaceholderBadge rankNum={36} {...props} />);
export const R37_Badge = (props: React.SVGProps<SVGSVGElement>) => (<PlaceholderBadge rankNum={37} {...props} />);
export const R38_Badge = (props: React.SVGProps<SVGSVGElement>) => (<PlaceholderBadge rankNum={38} {...props} />);
export const R39_Badge = (props: React.SVGProps<SVGSVGElement>) => (<PlaceholderBadge rankNum={39} {...props} />);
export const R40_Badge = (props: React.SVGProps<SVGSVGElement>) => (<PlaceholderBadge rankNum={40} {...props} />);
