

"use client";

import * as React from "react";

// --- Base Components & Definitions ---
const Definitions = () => (
    <defs>
        <linearGradient id="gold-grad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FDE047" />
            <stop offset="50%" stopColor="#CA8A04" />
            <stop offset="100%" stopColor="#FACC15" />
        </linearGradient>
        <linearGradient id="silver-grad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#E5E7EB" />
            <stop offset="50%" stopColor="#9CA3AF" />
            <stop offset="100%" stopColor="#D1D5DB" />
        </linearGradient>
        <linearGradient id="bronze-grad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FCD3A4" />
            <stop offset="50%" stopColor="#B45309" />
            <stop offset="100%" stopColor="#FDBA74" />
        </linearGradient>
        <linearGradient id="platinum-grad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#F0F9FF" />
            <stop offset="50%" stopColor="#7DD3FC" />
            <stop offset="100%" stopColor="#E0F2FE" />
        </linearGradient>
        <filter id="badge-shadow" x="-50%" y="-50%" width="200%" height="200%">
            <feDropShadow dx="2" dy="4" stdDeviation="4" floodColor="#000" floodOpacity="0.5" />
        </filter>
        
        {/* Advanced Metal Filter */}
        <filter id="realistic-metal" x="-20%" y="-20%" width="140%" height="140%">
            {/* <!-- Create a noisy texture for the metal grain --> */}
            <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="4" seed="10" result="noise"/>
            
            {/* <!-- Use the noise to displace the input graphic slightly, creating a bumpy surface --> */}
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="2" xChannelSelector="R" yChannelSelector="G" result="bumpy"/>
            
            {/* <!-- Define lighting --> */}
            <feSpecularLighting in="bumpy" surfaceScale="3" specularConstant="1.2" specularExponent="25" lightingColor="#FFFFFF" result="specular_light">
                <fePointLight x="25" y="-50" z="150" />
            </feSpecularLighting>
            <feDiffuseLighting in="bumpy" surfaceScale="2" diffuseConstant="1" lightingColor="#FFFFFF" result="diffuse_light">
                <feDistantLight azimuth="225" elevation="60" />
            </feDiffuseLighting>
            
            {/* <!-- Composite the lighting effects with the original graphic --> */}
            <feComposite in="specular_light" in2="bumpy" operator="in" result="specular"/>
            <feComposite in="diffuse_light" in2="bumpy" operator="in" result="diffuse"/>
            
            {/* <!-- Add highlights and shadows --> */}
            <feBlend in="diffuse" in2="specular" mode="screen" result="lit_metal"/>
            
             {/* <!-- Add a subtle drop shadow for depth --> */}
            <feDropShadow dx="1" dy="2" stdDeviation="2" floodColor="#000" floodOpacity="0.4" result="shadow"/>
            <feMerge>
                <feMergeNode in="shadow"/>
                <feMergeNode in="lit_metal"/>
            </feMerge>
        </filter>
    </defs>
);


const Shield = ({ fill = "#1E3A8A", stroke = "#172554", ...props }) => (
    <g filter="url(#realistic-metal)" {...props}>
        <path d="M50 2 L95 2 L95 70 L50 98 L5 70 L5 2 Z" fill={fill} stroke={stroke} strokeWidth="2" />
    </g>
);

const Star = ({ fill = "url(#gold-grad)", ...props }) => (
    <path d="M0 -10 L2.94 -3.09 L9.51 -3.09 L4.76 1.18 L6.18 8.09 L0 4 L-6.18 8.09 L-4.76 1.18 L-9.51 -3.09 L-2.94 -3.09 Z" fill={fill} {...props} />
);

const Chevron = ({ fill = "url(#gold-grad)", ...props }) => (
    <path d="M-30 0 L0 12 L30 0 L0 6 Z" fill={fill} {...props} />
);

const Bar = ({ fill = "url(#gold-grad)", ...props }) => (
    <rect x="-25" y="-3" width="50" height="6" fill={fill} {...props} />
);


// --- Rank Badge Components ---

// TIER 1: Bronze Insignia
export const R1_Civilian = (props: React.SVGProps<SVGSVGElement>) => ( <svg viewBox="0 0 100 100" {...props}><Definitions/><Shield /></svg>);
export const R2_Recruit = (props: React.SVGProps<SVGSVGElement>) => ( <svg viewBox="0 0 100 100" {...props}><Definitions/><Shield /><Bar fill="url(#bronze-grad)" transform="translate(50, 30)" /></svg>);
export const R3_Cadet = (props: React.SVGProps<SVGSVGElement>) => ( <svg viewBox="0 0 100 100" {...props}><Definitions/><Shield /><Bar fill="url(#bronze-grad)" transform="translate(50, 25)" /><Bar fill="url(#bronze-grad)" transform="translate(50, 35)" /></svg>);
export const R4_Private = (props: React.SVGProps<SVGSVGElement>) => ( <svg viewBox="0 0 100 100" {...props}><Definitions/><Shield /><Chevron fill="url(#bronze-grad)" transform="translate(50, 50)" /></svg>);
export const R5_PrivateFirstClass = (props: React.SVGProps<SVGSVGElement>) => ( <svg viewBox="0 0 100 100" {...props}><Definitions/><Shield /><Chevron fill="url(#bronze-grad)" transform="translate(50, 45)" /><Chevron fill="url(#bronze-grad)" transform="translate(50, 60)" /></svg>);
export const R6_LanceCorporal = (props: React.SVGProps<SVGSVGElement>) => ( <svg viewBox="0 0 100 100" {...props}><Definitions/><Shield /><Star fill="url(#bronze-grad)" transform="translate(50, 40)" /></svg>);
export const R7_Corporal = (props: React.SVGProps<SVGSVGElement>) => ( <svg viewBox="0 0 100 100" {...props}><Definitions/><Shield /><Star fill="url(#bronze-grad)" transform="translate(38, 40)" /><Star fill="url(#bronze-grad)" transform="translate(62, 40)" /></svg>);

// TIER 2: Silver Insignia
export const R8_Sergeant = (props: React.SVGProps<SVGSVGElement>) => ( <svg viewBox="0 0 100 100" {...props}><Definitions/><Shield /><Chevron fill="url(#silver-grad)" transform="translate(50, 45)" /><Chevron fill="url(#silver-grad)" transform="translate(50, 60)" /><Chevron fill="url(#silver-grad)" transform="translate(50, 75)" /></svg>);
export const R9_StaffSergeant = (props: React.SVGProps<SVGSVGElement>) => ( <svg viewBox="0 0 100 100" {...props}><Definitions/><Shield /><Chevron fill="url(#silver-grad)" transform="translate(50, 55)" /><Chevron fill="url(#silver-grad)" transform="translate(50, 70)" /><Star fill="url(#silver-grad)" transform="translate(50, 30)" /></svg>);
export const R10_GunnerySgt = (props: React.SVGProps<SVGSVGElement>) => ( <svg viewBox="0 0 100 100" {...props}><Definitions/><Shield /><Chevron fill="url(#silver-grad)" transform="translate(50, 55)" /><Chevron fill="url(#silver-grad)" transform="translate(50, 70)" /><Star fill="url(#silver-grad)" transform="translate(38, 30)" /><Star fill="url(#silver-grad)" transform="translate(62, 30)" /></svg>);
export const R11_FieldSergeant = (props: React.SVGProps<SVGSVGElement>) => ( <svg viewBox="0 0 100 100" {...props}><Definitions/><Shield /><Chevron fill="url(#silver-grad)" transform="translate(50, 55)" /><Chevron fill="url(#silver-grad)" transform="translate(50, 70)" /><Star fill="url(#silver-grad)" transform="translate(28, 30)" /><Star fill="url(#silver-grad)" transform="translate(50, 30)" /><Star fill="url(#silver-grad)" transform="translate(72, 30)" /></svg>);
export const R12_Enforcer = (props: React.SVGProps<SVGSVGElement>) => ( <svg viewBox="0 0 100 100" {...props}><Definitions/><Shield fill="#171717" stroke="#000" /><Chevron fill="url(#silver-grad)" transform="translate(50, 55)" /><Chevron fill="url(#silver-grad)" transform="translate(50, 70)" /></svg>);
export const R13_EliteTrooper = (props: React.SVGProps<SVGSVGElement>) => ( <svg viewBox="0 0 100 100" {...props}><Definitions/><Shield fill="#171717" stroke="#000" /><Chevron fill="url(#silver-grad)" transform="translate(50, 65)" /><Star fill="url(#silver-grad)" transform="translate(50, 40)"/></svg>);
export const R14_DrillCommander = (props: React.SVGProps<SVGSVGElement>) => ( <svg viewBox="0 0 100 100" {...props}><Definitions/><Shield fill="#171717" stroke="#000" /><Chevron fill="url(#silver-grad)" transform="translate(50, 65)" /><Star fill="url(#silver-grad)" transform="translate(38, 40)"/><Star fill="url(#silver-grad)" transform="translate(62, 40)"/></svg>);

// TIER 3: Gold Insignia
export const R15_WarrantOfficer = (props: React.SVGProps<SVGSVGElement>) => ( <svg viewBox="0 0 100 100" {...props}><Definitions/><Shield fill="#166534" stroke="#052E16" /><Chevron fill="url(#gold-grad)" transform="translate(50, 45)" /><Chevron fill="url(#gold-grad)" transform="translate(50, 60)" /><Chevron fill="url(#gold-grad)" transform="translate(50, 75)" /></svg>);
export const R16_Lieutenant = (props: React.SVGProps<SVGSVGElement>) => ( <svg viewBox="0 0 100 100" {...props}><Definitions/><Shield fill="#166534" stroke="#052E16" /><Star fill="url(#gold-grad)" transform="translate(50, 30) scale(1.2)" /><Chevron fill="url(#gold-grad)" transform="translate(50, 55)" /><Chevron fill="url(#gold-grad)" transform="translate(50, 70)" /></svg>);
export const R17_Captain = (props: React.SVGProps<SVGSVGElement>) => ( <svg viewBox="0 0 100 100" {...props}><Definitions/><Shield fill="#166534" stroke="#052E16" /><Star fill="url(#gold-grad)" transform="translate(38, 30) scale(1.2)" /><Star fill="url(#gold-grad)" transform="translate(62, 30) scale(1.2)" /><Chevron fill="url(#gold-grad)" transform="translate(50, 65)" /></svg>);
export const R18_TacticalCaptain = (props: React.SVGProps<SVGSVGElement>) => ( <svg viewBox="0 0 100 100" {...props}><Definitions/><Shield fill="#166534" stroke="#052E16" /><Star fill="url(#gold-grad)" transform="translate(28, 30) scale(1.2)" /><Star fill="url(#gold-grad)" transform="translate(50, 30) scale(1.2)" /><Star fill="url(#gold-grad)" transform="translate(72, 30) scale(1.2)" /><Chevron fill="url(#gold-grad)" transform="translate(50, 65)" /></svg>);
export const R19_BattlePlanner = (props: React.SVGProps<SVGSVGElement>) => ( <svg viewBox="0 0 100 100" {...props}><Definitions/><Shield /><Bar fill="url(#gold-grad)" transform="translate(50, 20)" /><Bar fill="url(#gold-grad)" transform="translate(50, 32)" /><Bar fill="url(#gold-grad)" transform="translate(50, 44)" /></svg>);
export const R20_Major = (props: React.SVGProps<SVGSVGElement>) => ( <svg viewBox="0 0 100 100" {...props}><Definitions/><Shield /><Star fill="url(#gold-grad)" transform="translate(50, 45) scale(1.5)" /></svg>);
export const R21_ExecutiveOfficer = (props: React.SVGProps<SVGSVGElement>) => ( <svg viewBox="0 0 100 100" {...props}><Definitions/><Shield /><Star fill="url(#gold-grad)" transform="translate(35, 45) scale(1.5)" /><Star fill="url(#gold-grad)" transform="translate(65, 45) scale(1.5)" /></svg>);
export const R22_WarChief = (props: React.SVGProps<SVGSVGElement>) => ( <svg viewBox="0 0 100 100" {...props}><Definitions/><Shield /><Star fill="url(#gold-grad)" transform="translate(50, 55) scale(1.5)" /><Star fill="url(#gold-grad)" transform="translate(28, 35) scale(1.5)" /><Star fill="url(#gold-grad)" transform="translate(72, 35) scale(1.5)" /></svg>);

// TIER 4: Platinum Insignia
export const R23_Commander = (props: React.SVGProps<SVGSVGElement>) => ( <svg viewBox="0 0 100 100" {...props}><Definitions/><Shield /><Star fill="url(#platinum-grad)" transform="translate(50, 45) scale(1.8)"/></svg>);
export const R24_General = (props: React.SVGProps<SVGSVGElement>) => ( <svg viewBox="0 0 100 100" {...props}><Definitions/><Shield /><Star fill="url(#platinum-grad)" transform="translate(33, 45) scale(1.8)"/><Star fill="url(#platinum-grad)" transform="translate(67, 45) scale(1.8)"/></svg>);
export const R25_SpecOps = (props: React.SVGProps<SVGSVGElement>) => ( <svg viewBox="0 0 100 100" {...props}><Definitions/><Shield /><Star fill="url(#platinum-grad)" transform="translate(25, 45) scale(1.8)"/><Star fill="url(#platinum-grad)" transform="translate(50, 45) scale(1.8)"/><Star fill="url(#platinum-grad)" transform="translate(75, 45) scale(1.8)"/></svg>);
export const R26_ReconGhost = (props: React.SVGProps<SVGSVGElement>) => ( <svg viewBox="0 0 100 100" {...props}><Definitions/><Shield /><Chevron fill="url(#platinum-grad)" transform="translate(50, 45)" /><Chevron fill="url(#platinum-grad)" transform="translate(50, 60)" /><Star fill="url(#platinum-grad)" transform="translate(50, 25)"/></svg>);
export const R27_Juggernaut = (props: React.SVGProps<SVGSVGElement>) => ( <svg viewBox="0 0 100 100" {...props}><Definitions/><Shield /><Chevron fill="url(#platinum-grad)" transform="translate(50, 45)" /><Chevron fill="url(#platinum-grad)" transform="translate(50, 60)" /><Star fill="url(#platinum-grad)" transform="translate(38, 25)"/><Star fill="url(#platinum-grad)" transform="translate(62, 25)"/></svg>);
export const R28_Slayer = (props: React.SVGProps<SVGSVGElement>) => ( <svg viewBox="0 0 100 100" {...props}><Definitions/><Shield fill="#171717" stroke="#000" /><Chevron fill="url(#platinum-grad)" transform="translate(50, 65)" /><Star fill="url(#platinum-grad)" transform="translate(50, 40)"/></svg>);
export const R29_Beast = (props: React.SVGProps<SVGSVGElement>) => ( <svg viewBox="0 0 100 100" {...props}><Definitions/><Shield fill="#171717" stroke="#000" /><Chevron fill="url(#platinum-grad)" transform="translate(50, 65)" /><Star fill="url(#platinum-grad)" transform="translate(38, 40)"/><Star fill="url(#platinum-grad)" transform="translate(62, 40)"/></svg>);
export const R30_Warlord = (props: React.SVGProps<SVGSVGElement>) => ( <svg viewBox="0 0 100 100" {...props}><Definitions/><Shield fill="#171717" stroke="#000" /><Chevron fill="url(#platinum-grad)" transform="translate(50, 65)" /><Star fill="url(#platinum-grad)" transform="translate(28, 40)"/><Star fill="url(#platinum-grad)" transform="translate(50, 40)"/><Star fill="url(#platinum-grad)" transform="translate(72, 40)"/></svg>);
export const R31_IronPhantom = (props: React.SVGProps<SVGSVGElement>) => ( <svg viewBox="0 0 100 100" {...props}><Definitions/><Shield fill="#166534" stroke="#052E16" /><Star fill="url(#platinum-grad)" transform="translate(50, 55) scale(1.5)" /><Star fill="url(#platinum-grad)" transform="translate(28, 35) scale(1.5)" /><Star fill="url(#platinum-grad)" transform="translate(72, 35) scale(1.5)" /></svg>);
export const R32_Apex = (props: React.SVGProps<SVGSVGElement>) => ( <svg viewBox="0 0 100 100" {...props}><Definitions/><Shield fill="#166534" stroke="#052E16" /><Star fill="url(#platinum-grad)" transform="translate(50, 65) scale(1.5)" /><Star fill="url(#platinum-grad)" transform="translate(28, 45) scale(1.5)" /><Star fill="url(#platinum-grad)" transform="translate(72, 45) scale(1.5)" /><Star fill="url(#platinum-grad)" transform="translate(50, 25) scale(1.5)" /></svg>);

// TIER 5: MYTHIC PRESTIGE
export const R33_Overwatch = (props: React.SVGProps<SVGSVGElement>) => ( <svg viewBox="0 0 100 100" {...props}><Definitions/><Shield fill="#171717" stroke="#000" /><path d="M50,15 L77.5,30 L90,60 L50,85 L10,60 L22.5,30 Z" fill="none" stroke="url(#gold-grad)" strokeWidth="3" /><Star fill="url(#gold-grad)" transform="translate(50,50) scale(2)" /></svg>);
export const R34_Executioner = (props: React.SVGProps<SVGSVGElement>) => ( <svg viewBox="0 0 100 100" {...props}><Definitions/><Shield fill="#171717" stroke="#000" /><path d="M50,15 L77.5,30 L90,60 L50,85 L10,60 L22.5,30 Z" fill="none" stroke="url(#gold-grad)" strokeWidth="3" /><Star fill="url(#gold-grad)" transform="translate(50,60) scale(1.5)" /><Star fill="url(#gold-grad)" transform="translate(50,35) scale(1.5)" /></svg>);
export const R35_Legend = (props: React.SVGProps<SVGSVGElement>) => ( <svg viewBox="0 0 100 100" {...props}><Definitions/><Shield fill="#171717" stroke="#000" /><path d="M50,15 L77.5,30 L90,60 L50,85 L10,60 L22.5,30 Z" fill="none" stroke="url(#gold-grad)" strokeWidth="3" /><Star fill="url(#gold-grad)" transform="translate(50,50) scale(1.5)" /><Star fill="url(#gold-grad)" transform="translate(30,50) scale(1.5)" /><Star fill="url(#gold-grad)" transform="translate(70,50) scale(1.5)" /></svg>);
export const R36_GhostPrestige = (props: React.SVGProps<SVGSVGElement>) => ( <svg viewBox="0 0 100 100" {...props}><Definitions/><Shield fill="#171717" stroke="#000" /><path d="M50,15 L77.5,30 L90,60 L50,85 L10,60 L22.5,30 Z" fill="none" stroke="url(#platinum-grad)" strokeWidth="3" /><Star fill="url(#platinum-grad)" transform="translate(50,50) scale(2)" /></svg>);
export const R37_TitanPrestige = (props: React.SVGProps<SVGSVGElement>) => ( <svg viewBox="0 0 100 100" {...props}><Definitions/><Shield fill="#171717" stroke="#000" /><path d="M50,15 L77.5,30 L90,60 L50,85 L10,60 L22.5,30 Z" fill="none" stroke="url(#platinum-grad)" strokeWidth="3" /><Star fill="url(#platinum-grad)" transform="translate(50,60) scale(1.5)" /><Star fill="url(#platinum-grad)" transform="translate(50,35) scale(1.5)" /></svg>);
export const R38_BoneCollector = (props: React.SVGProps<SVGSVGElement>) => ( <svg viewBox="0 0 100 100" {...props}><Definitions/><Shield fill="#171717" stroke="#000" /><path d="M50,15 L77.5,30 L90,60 L50,85 L10,60 L22.5,30 Z" fill="none" stroke="url(#platinum-grad)" strokeWidth="3" /><Star fill="url(#platinum-grad)" transform="translate(50,50) scale(1.5)" /><Star fill="url(#platinum-grad)" transform="translate(30,50) scale(1.5)" /><Star fill="url(#platinum-grad)" transform="translate(70,50) scale(1.5)" /></svg>);
export const R39_Mastermind = (props: React.SVGProps<SVGSVGElement>) => ( <svg viewBox="0 0 100 100" {...props}><Definitions/><Shield fill="#171717" stroke="#000" /><path d="M50,15 L77.5,30 L90,60 L50,85 L10,60 L22.5,30 Z" fill="none" stroke="url(#gold-grad)" strokeWidth="3" /><Star fill="url(#gold-grad)" transform="translate(50,50) scale(1.5)" /><path d="M25 25 L75 25 M25 75 L75 75" stroke="url(#gold-grad)" strokeWidth="2" /></svg>);
export const R40_TheWarden = (props: React.SVGProps<SVGSVGElement>) => ( <svg viewBox="0 0 100 100" {...props}><Definitions/><Shield fill="#171717" stroke="#000" /><path d="M50,15 L77.5,30 L90,60 L50,85 L10,60 L22.5,30 Z" fill="none" stroke="url(#platinum-grad)" strokeWidth="3" /><Star fill="url(#platinum-grad)" transform="translate(50,50) scale(1.5)" /><path d="M25 25 L75 25 M25 75 L75 75" stroke="url(#platinum-grad)" strokeWidth="2" /></svg>);

// Fallback component
export const UnknownRank = (props: React.SVGProps<SVGSVGElement>) => (
    <svg viewBox="0 0 100 100" {...props}><Definitions/><Shield /><text x="50" y="55" textAnchor="middle" fontSize="40" fill="white">?</text></svg>
);
