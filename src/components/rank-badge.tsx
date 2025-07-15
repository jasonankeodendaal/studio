
"use client";

import * as React from "react";

// --- Base Components & Definitions ---
const Definitions = () => (
    <defs>
        <linearGradient id="gold-grad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#E67E22" />
            <stop offset="50%" stopColor="#D35400" />
            <stop offset="100%" stopColor="#E67E22" />
        </linearGradient>
         <linearGradient id="silver-grad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#BDC3C7" />
            <stop offset="50%" stopColor="#95A5A6" />
            <stop offset="100%" stopColor="#BDC3C7" />
        </linearGradient>
        <linearGradient id="platinum-grad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#ECF0F1" />
            <stop offset="50%" stopColor="#BCC3C7" />
            <stop offset="100%" stopColor="#ECF0F1" />
        </linearGradient>
        <linearGradient id="gunmetal-grad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#5D6D7E" />
            <stop offset="50%" stopColor="#34495E" />
            <stop offset="100%" stopColor="#5D6D7E" />
        </linearGradient>
        <filter id="badge-shadow" x="-50%" y="-50%" width="200%" height="200%">
            <feDropShadow dx="1" dy="2" stdDeviation="2" floodColor="#000" floodOpacity="0.6" />
        </filter>
    </defs>
);

const HexShield = ({ fill = "#2C3E50", stroke = "#1C2833", ...props }) => (
    <g filter="url(#badge-shadow)" {...props}>
        <path d="M50 2 L90 25 L90 75 L50 98 L10 75 L10 25 Z" fill={stroke} />
        <path d="M50 5 L87 26 L87 74 L50 95 L13 74 L13 26 Z" fill={fill} />
    </g>
);

const Chevron = ({ fill = "url(#gold-grad)", ...props }) => (
    <path d="M-20 -8 L0 0 L-20 8 L-15 8 L0 2 L-15 -8 Z" fill={fill} {...props} />
);

const Star = ({ fill = "url(#gold-grad)", ...props }) => (
  <path d="M0 -10 L2.94 -3.09 L9.51 -3.09 L4.76 1.18 L6.18 8.09 L0 4 L-6.18 8.09 L-4.76 1.18 L-9.51 -3.09 L-2.94 -3.09 Z" fill={fill} {...props} />
);

const Diamond = ({ fill = "url(#gold-grad)", ...props }) => (
    <path d="M0 -8 L8 0 L0 8 L-8 0 Z" fill={fill} {...props} />
);

const Wing = ({ fill = "url(#gold-grad)", ...props }) => (
    <g {...props}>
        <path d="M0 0 L-30 -15 L-20 -15 L-10 -5 Z" fill={fill}/>
        <path d="M0 -2 L-35 -12 L-25 -12 L-5 -7 Z" fill={fill}/>
        <path d="M0 -4 L-40 -7 L-30 -7 L-10 -9 Z" fill={fill}/>
    </g>
);

const InnerShield = ({ fill = "url(#gold-grad)", ...props }) => (
    <path d="M0 -15 L15 0 L0 15 L-15 0 Z" stroke={fill} fill="none" strokeWidth="2" {...props} />
);

// --- RANK BADGES ---

// TIER 1: Gold Chevrons
export const R1_Badge = (props: React.SVGProps<SVGSVGElement>) => (<svg viewBox="0 0 100 100" {...props}><Definitions/><HexShield/><Chevron transform="translate(50, 50)"/></svg>);
export const R2_Badge = (props: React.SVGProps<SVGSVGElement>) => (<svg viewBox="0 0 100 100" {...props}><Definitions/><HexShield/><Chevron transform="translate(50, 45)"/><Chevron transform="translate(50, 55)"/></svg>);
export const R3_Badge = (props: React.SVGProps<SVGSVGElement>) => (<svg viewBox="0 0 100 100" {...props}><Definitions/><HexShield/><Chevron transform="translate(50, 40)"/><Chevron transform="translate(50, 50)"/><Chevron transform="translate(50, 60)"/></svg>);
export const R4_Badge = (props: React.SVGProps<SVGSVGElement>) => (<svg viewBox="0 0 100 100" {...props}><Definitions/><HexShield/><Diamond transform="translate(50, 30)"/><Chevron transform="translate(50, 55)"/></svg>);
export const R5_Badge = (props: React.SVGProps<SVGSVGElement>) => (<svg viewBox="0 0 100 100" {...props}><Definitions/><HexShield/><Diamond transform="translate(50, 30)"/><Chevron transform="translate(50, 50)"/><Chevron transform="translate(50, 60)"/></svg>);
export const R6_Badge = (props: React.SVGProps<SVGSVGElement>) => (<svg viewBox="0 0 100 100" {...props}><Definitions/><HexShield/><Diamond transform="translate(50, 30)"/><Chevron transform="translate(50, 45)"/><Chevron transform="translate(50, 55)"/><Chevron transform="translate(50, 65)"/></svg>);

// TIER 2: Gold Stars
export const R7_Badge = (props: React.SVGProps<SVGSVGElement>) => (<svg viewBox="0 0 100 100" {...props}><Definitions/><HexShield/><Star transform="translate(50, 35) scale(1.2)"/><Chevron transform="translate(50, 60)"/></svg>);
export const R8_Badge = (props: React.SVGProps<SVGSVGElement>) => (<svg viewBox="0 0 100 100" {...props}><Definitions/><HexShield/><Star transform="translate(50, 35) scale(1.2)"/><Chevron transform="translate(50, 55)"/><Chevron transform="translate(50, 65)"/></svg>);
export const R9_Badge = (props: React.SVGProps<SVGSVGElement>) => (<svg viewBox="0 0 100 100" {...props}><Definitions/><HexShield/><Star transform="translate(50, 35) scale(1.2)"/><Chevron transform="translate(50, 50)"/><Chevron transform="translate(50, 60)"/><Chevron transform="translate(50, 70)"/></svg>);
export const R10_Badge = (props: React.SVGProps<SVGSVGElement>) => (<svg viewBox="0 0 100 100" {...props}><Definitions/><HexShield/><Star transform="translate(38, 35) scale(1.2)"/><Star transform="translate(62, 35) scale(1.2)"/><Chevron transform="translate(50, 65)"/></svg>);
export const R11_Badge = (props: React.SVGProps<SVGSVGElement>) => (<svg viewBox="0 0 100 100" {...props}><Definitions/><HexShield/><Star transform="translate(38, 35) scale(1.2)"/><Star transform="translate(62, 35) scale(1.2)"/><Chevron transform="translate(50, 60)"/><Chevron transform="translate(50, 70)"/></svg>);
export const R12_Badge = (props: React.SVGProps<SVGSVGElement>) => (<svg viewBox="0 0 100 100" {...props}><Definitions/><HexShield/><Star transform="translate(28, 35) scale(1.2)"/><Star transform="translate(50, 35) scale(1.2)"/><Star transform="translate(72, 35) scale(1.2)"/><Chevron transform="translate(50, 65)"/></svg>);

// TIER 3: Wings
export const R13_Badge = (props: React.SVGProps<SVGSVGElement>) => (<svg viewBox="0 0 100 100" {...props}><Definitions/><HexShield/><Wing transform="translate(48, 50)"/><Wing transform="translate(52, 50) scale(-1, 1)"/><Star transform="translate(50, 50) scale(1.5)"/></svg>);
export const R14_Badge = (props: React.SVGProps<SVGSVGElement>) => (<svg viewBox="0 0 100 100" {...props}><Definitions/><HexShield/><Wing transform="translate(48, 50)"/><Wing transform="translate(52, 50) scale(-1, 1)"/><Star transform="translate(35, 50) scale(1.5)"/><Star transform="translate(65, 50) scale(1.5)"/></svg>);
export const R15_Badge = (props: React.SVGProps<SVGSVGElement>) => (<svg viewBox="0 0 100 100" {...props}><Definitions/><HexShield/><Wing transform="translate(48, 50)"/><Wing transform="translate(52, 50) scale(-1, 1)"/><Star transform="translate(50, 58) scale(1.5)"/><Star transform="translate(30, 42) scale(1.5)"/><Star transform="translate(70, 42) scale(1.5)"/></svg>);
export const R16_Badge = (props: React.SVGProps<SVGSVGElement>) => (<svg viewBox="0 0 100 100" {...props}><Definitions/><HexShield/><Wing transform="translate(48, 50)"/><Wing transform="translate(52, 50) scale(-1, 1)"/><InnerShield transform="translate(50, 50)"/></svg>);
export const R17_Badge = (props: React.SVGProps<SVGSVGElement>) => (<svg viewBox="0 0 100 100" {...props}><Definitions/><HexShield/><Wing transform="translate(48, 50)"/><Wing transform="translate(52, 50) scale(-1, 1)"/><InnerShield transform="translate(50, 50)"/><Star transform="translate(50, 30) scale(1.2)"/></svg>);
export const R18_Badge = (props: React.SVGProps<SVGSVGElement>) => (<svg viewBox="0 0 100 100" {...props}><Definitions/><HexShield/><Wing transform="translate(48, 50)"/><Wing transform="translate(52, 50) scale(-1, 1)"/><InnerShield transform="translate(50, 50)"/><Star transform="translate(38, 30) scale(1.2)"/><Star transform="translate(62, 30) scale(1.2)"/></svg>);

// TIER 4: Silver
export const R19_Badge = (props: React.SVGProps<SVGSVGElement>) => (<svg viewBox="0 0 100 100" {...props}><Definitions/><HexShield fill="url(#gunmetal-grad)"/><Chevron fill="url(#silver-grad)" transform="translate(50, 50)"/></svg>);
export const R20_Badge = (props: React.SVGProps<SVGSVGElement>) => (<svg viewBox="0 0 100 100" {...props}><Definitions/><HexShield fill="url(#gunmetal-grad)"/><Chevron fill="url(#silver-grad)" transform="translate(50, 45)"/><Chevron fill="url(#silver-grad)" transform="translate(50, 55)"/></svg>);
export const R21_Badge = (props: React.SVGProps<SVGSVGElement>) => (<svg viewBox="0 0 100 100" {...props}><Definitions/><HexShield fill="url(#gunmetal-grad)"/><Diamond fill="url(#silver-grad)" transform="translate(50, 30)"/><Chevron fill="url(#silver-grad)" transform="translate(50, 55)"/></svg>);
export const R22_Badge = (props: React.SVGProps<SVGSVGElement>) => (<svg viewBox="0 0 100 100" {...props}><Definitions/><HexShield fill="url(#gunmetal-grad)"/><Diamond fill="url(#silver-grad)" transform="translate(50, 30)"/><Chevron fill="url(#silver-grad)" transform="translate(50, 50)"/><Chevron fill="url(#silver-grad)" transform="translate(50, 60)"/></svg>);
export const R23_Badge = (props: React.SVGProps<SVGSVGElement>) => (<svg viewBox="0 0 100 100" {...props}><Definitions/><HexShield fill="url(#gunmetal-grad)"/><Star fill="url(#silver-grad)" transform="translate(50, 35) scale(1.2)"/><Chevron fill="url(#silver-grad)" transform="translate(50, 60)"/></svg>);
export const R24_Badge = (props: React.SVGProps<SVGSVGElement>) => (<svg viewBox="0 0 100 100" {...props}><Definitions/><HexShield fill="url(#gunmetal-grad)"/><Star fill="url(#silver-grad)" transform="translate(50, 35) scale(1.2)"/><Chevron fill="url(#silver-grad)" transform="translate(50, 55)"/><Chevron fill="url(#silver-grad)" transform="translate(50, 65)"/></svg>);
export const R25_Badge = (props: React.SVGProps<SVGSVGElement>) => (<svg viewBox="0 0 100 100" {...props}><Definitions/><HexShield fill="url(#gunmetal-grad)"/><Wing fill="url(#silver-grad)" transform="translate(48, 50)"/><Wing fill="url(#silver-grad)" transform="translate(52, 50) scale(-1, 1)"/><Star fill="url(#silver-grad)" transform="translate(50, 50) scale(1.5)"/></svg>);
export const R26_Badge = (props: React.SVGProps<SVGSVGElement>) => (<svg viewBox="0 0 100 100" {...props}><Definitions/><HexShield fill="url(#gunmetal-grad)"/><Wing fill="url(#silver-grad)" transform="translate(48, 50)"/><Wing fill="url(#silver-grad)" transform="translate(52, 50) scale(-1, 1)"/><InnerShield fill="url(#silver-grad)" transform="translate(50, 50)"/></svg>);
export const R27_Badge = (props: React.SVGProps<SVGSVGElement>) => (<svg viewBox="0 0 100 100" {...props}><Definitions/><HexShield fill="url(#gunmetal-grad)"/><Wing fill="url(#silver-grad)" transform="translate(48, 50)"/><Wing fill="url(#silver-grad)" transform="translate(52, 50) scale(-1, 1)"/><InnerShield fill="url(#silver-grad)" transform="translate(50, 50)"/><Star fill="url(#silver-grad)" transform="translate(50, 30) scale(1.2)"/></svg>);

// TIER 5: Platinum
export const R28_Badge = (props: React.SVGProps<SVGSVGElement>) => (<svg viewBox="0 0 100 100" {...props}><Definitions/><HexShield fill="#1C2833"/><Chevron fill="url(#platinum-grad)" transform="translate(50, 50)"/></svg>);
export const R29_Badge = (props: React.SVGProps<SVGSVGElement>) => (<svg viewBox="0 0 100 100" {...props}><Definitions/><HexShield fill="#1C2833"/><Diamond fill="url(#platinum-grad)" transform="translate(50, 30)"/><Chevron fill="url(#platinum-grad)" transform="translate(50, 55)"/></svg>);
export const R30_Badge = (props: React.SVGProps<SVGSVGElement>) => (<svg viewBox="0 0 100 100" {...props}><Definitions/><HexShield fill="#1C2833"/><Star fill="url(#platinum-grad)" transform="translate(50, 35) scale(1.2)"/><Chevron fill="url(#platinum-grad)" transform="translate(50, 60)"/></svg>);
export const R31_Badge = (props: React.SVGProps<SVGSVGElement>) => (<svg viewBox="0 0 100 100" {...props}><Definitions/><HexShield fill="#1C2833"/><Star fill="url(#platinum-grad)" transform="translate(38, 35) scale(1.2)"/><Star fill="url(#platinum-grad)" transform="translate(62, 35) scale(1.2)"/><Chevron fill="url(#platinum-grad)" transform="translate(50, 65)"/></svg>);
export const R32_Badge = (props: React.SVGProps<SVGSVGElement>) => (<svg viewBox="0 0 100 100" {...props}><Definitions/><HexShield fill="#1C2833"/><Wing fill="url(#platinum-grad)" transform="translate(48, 50)"/><Wing fill="url(#platinum-grad)" transform="translate(52, 50) scale(-1, 1)"/><Star fill="url(#platinum-grad)" transform="translate(50, 50) scale(1.5)"/></svg>);
export const R33_Badge = (props: React.SVGProps<SVGSVGElement>) => (<svg viewBox="0 0 100 100" {...props}><Definitions/><HexShield fill="#1C2833"/><Wing fill="url(#platinum-grad)" transform="translate(48, 50)"/><Wing fill="url(#platinum-grad)" transform="translate(52, 50) scale(-1, 1)"/><Star fill="url(#platinum-grad)" transform="translate(35, 50) scale(1.5)"/><Star fill="url(#platinum-grad)" transform="translate(65, 50) scale(1.5)"/></svg>);
export const R34_Badge = (props: React.SVGProps<SVGSVGElement>) => (<svg viewBox="0 0 100 100" {...props}><Definitions/><HexShield fill="#1C2833"/><Wing fill="url(#platinum-grad)" transform="translate(48, 50)"/><Wing fill="url(#platinum-grad)" transform="translate(52, 50) scale(-1, 1)"/><InnerShield fill="url(#platinum-grad)" transform="translate(50, 50)"/></svg>);
export const R35_Badge = (props: React.SVGProps<SVGSVGElement>) => (<svg viewBox="0 0 100 100" {...props}><Definitions/><HexShield fill="#1C2833"/><Wing fill="url(#platinum-grad)" transform="translate(48, 50)"/><Wing fill="url(#platinum-grad)" transform="translate(52, 50) scale(-1, 1)"/><InnerShield fill="url(#platinum-grad)" transform="translate(50, 50)"/><Star fill="url(#platinum-grad)" transform="translate(50, 30) scale(1.2)"/></svg>);
export const R36_Badge = (props: React.SVGProps<SVGSVGElement>) => (<svg viewBox="0 0 100 100" {...props}><Definitions/><HexShield fill="#1C2833"/><Wing fill="url(#platinum-grad)" transform="translate(48, 50)"/><Wing fill="url(#platinum-grad)" transform="translate(52, 50) scale(-1, 1)"/><InnerShield fill="url(#platinum-grad)" transform="translate(50, 50)"/><Star fill="url(#platinum-grad)" transform="translate(38, 30) scale(1.2)"/><Star fill="url(#platinum-grad)" transform="translate(62, 30) scale(1.2)"/></svg>);
export const R37_Badge = (props: React.SVGProps<SVGSVGElement>) => (<svg viewBox="0 0 100 100" {...props}><Definitions/><HexShield fill="#1C2833"/><Wing fill="url(#gold-grad)" transform="translate(48, 50)"/><Wing fill="url(#gold-grad)" transform="translate(52, 50) scale(-1, 1)"/><InnerShield fill="url(#platinum-grad)" transform="translate(50, 50)"/><Star fill="url(#platinum-grad)" transform="translate(50, 30) scale(1.2)"/></svg>);
export const R38_Badge = (props: React.SVGProps<SVGSVGElement>) => (<svg viewBox="0 0 100 100" {...props}><Definitions/><HexShield fill="#1C2833"/><Wing fill="url(#gold-grad)" transform="translate(48, 50)"/><Wing fill="url(#gold-grad)" transform="translate(52, 50) scale(-1, 1)"/><InnerShield fill="url(#platinum-grad)" transform="translate(50, 50)"/><Star fill="url(#platinum-grad)" transform="translate(38, 30) scale(1.2)"/><Star fill="url(#platinum-grad)" transform="translate(62, 30) scale(1.2)"/></svg>);
export const R39_Badge = (props: React.SVGProps<SVGSVGElement>) => (<svg viewBox="0 0 100 100" {...props}><Definitions/><HexShield fill="#1C2833"/><Wing fill="url(#gold-grad)" transform="translate(48, 50)"/><Wing fill="url(#gold-grad)" transform="translate(52, 50) scale(-1, 1)"/><InnerShield fill="url(#gold-grad)" transform="translate(50, 50)"/><Star fill="url(#platinum-grad)" transform="translate(38, 30) scale(1.2)"/><Star fill="url(#platinum-grad)" transform="translate(62, 30) scale(1.2)"/></svg>);
export const R40_Badge = (props: React.SVGProps<SVGSVGElement>) => (<svg viewBox="0 0 100 100" {...props}><Definitions/><HexShield fill="#1C2833"/><Wing fill="url(#platinum-grad)" transform="translate(48, 50)"/><Wing fill="url(#platinum-grad)" transform="translate(52, 50) scale(-1, 1)"/><InnerShield fill="url(#gold-grad)" transform="translate(50, 50)"/><Star fill="url(#gold-grad)" transform="translate(38, 30) scale(1.2)"/><Star fill="url(#gold-grad)" transform="translate(62, 30) scale(1.2)"/></svg>);


// Fallback component
export const UnknownRank = (props: React.SVGProps<SVGSVGElement>) => (
    <svg viewBox="0 0 100 100" {...props}><Definitions/><HexShield /><text x="50" y="55" textAnchor="middle" fontSize="40" fill="white">?</text></svg>
);
