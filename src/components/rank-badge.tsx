

"use client";

import * as React from "react";
import { ranks } from "@/lib/mock-data";

// Shared components
const GoldRim = () => (
    <g>
        <circle cx="50" cy="50" r="48" fill="url(#gold-grad)" />
        <circle cx="50" cy="50" r="42" fill="url(#gold-grad-inner)" />
    </g>
);

const ShieldRim = () => (
    <g>
        <path d="M50 2 C 80 10, 98 40, 98 50 C 98 60, 80 90, 50 98 C 20 90, 2 60, 2 50 C 2 40, 20 10, 50 2 Z" fill="url(#gold-grad)"/>
        <path d="M50 10 C 75 18, 90 42, 90 50 C 90 58, 75 82, 50 90 C 25 82, 10 58, 10 50 C 10 42, 25 18, 50 10 Z" fill="url(#gold-grad-inner)" />
    </g>
)

const Definitions = () => (
    <defs>
        <linearGradient id="gold-grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fde047" />
            <stop offset="50%" stopColor="#ca8a04" />
            <stop offset="100%" stopColor="#fde047" />
        </linearGradient>
        <linearGradient id="gold-grad-inner" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ca8a04" />
            <stop offset="50%" stopColor="#fef08a" />
            <stop offset="100%" stopColor="#ca8a04" />
        </linearGradient>
        <filter id="badge-shadow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="3" dy="4" stdDeviation="3" floodColor="#000" floodOpacity="0.5" />
        </filter>
        <linearGradient id="red-bg" x1="0.5" y1="0" x2="0.5" y2="1">
            <stop stopColor="#991b1b"/>
            <stop offset="1" stopColor="#450a0a"/>
        </linearGradient>
        <linearGradient id="green-bg" x1="0.5" y1="0" x2="0.5" y2="1">
            <stop stopColor="#166534"/>
            <stop offset="1" stopColor="#052e16"/>
        </linearGradient>
        <linearGradient id="yellow-bg" x1="0.5" y1="0" x2="0.5" y2="1">
            <stop stopColor="#a16207"/>
            <stop offset="1" stopColor="#422006"/>
        </linearGradient>
        <linearGradient id="purple-bg" x1="0.5" y1="0" x2="0.5" y2="1">
            <stop stopColor="#581c87"/>
            <stop offset="1" stopColor="#2e1065"/>
        </linearGradient>
        <linearGradient id="blue-bg" x1="0.5" y1="0" x2="0.5" y2="1">
            <stop stopColor="#1e3a8a"/>
            <stop offset="1" stopColor="#1e1b4b"/>
        </linearGradient>
    </defs>
);

const GoldIcon = ({ children }: { children: React.ReactNode }) => (
    <g fill="url(#gold-grad)" stroke="#422006" strokeWidth="2" strokeLinejoin="round">
        {children}
    </g>
);

// --- TIER 1 ---
export const RecruitBadge = (props: React.SVGProps<SVGSVGElement>) => (
    <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
        <Definitions />
        <g filter="url(#badge-shadow)">
            <GoldRim />
            <circle cx="50" cy="50" r="40" fill="url(#red-bg)" />
            <GoldIcon>
                <path d="M50 35 L60 65 H40 Z" />
            </GoldIcon>
        </g>
    </svg>
);

export const PrivateFirstClassBadge = (props: React.SVGProps<SVGSVGElement>) => (
    <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
        <Definitions />
        <g filter="url(#badge-shadow)">
            <GoldRim />
            <circle cx="50" cy="50" r="40" fill="url(#red-bg)" />
            <GoldIcon>
                <path d="M40 65 L50 45 L60 65" />
                <path d="M40 55 L50 35 L60 55" />
            </GoldIcon>
        </g>
    </svg>
);

// --- TIER 2 ---
export const CorporalBadge = (props: React.SVGProps<SVGSVGElement>) => (
    <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
        <Definitions />
        <g filter="url(#badge-shadow)">
            <GoldRim />
            <circle cx="50" cy="50" r="40" fill="url(#green-bg)" />
            <GoldIcon>
                <path d="M40 65 L50 50 L60 65" />
                <path d="M40 55 L50 40 L60 55" />
                <path d="M40 45 L50 30 L60 45" />
            </GoldIcon>
        </g>
    </svg>
);

export const SergeantBadge = (props: React.SVGProps<SVGSVGElement>) => (
    <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
        <Definitions />
        <g filter="url(#badge-shadow)">
            <GoldRim />
            <circle cx="50" cy="50" r="40" fill="url(#green-bg)" />
            <GoldIcon>
                 <path d="M30 70 L40 40 L50 70 L60 40 L70 70" strokeWidth="3" fill="none" />
            </GoldIcon>
        </g>
    </svg>
);

// --- TIER 3 ---
export const WarrantOfficerBadge = (props: React.SVGProps<SVGSVGElement>) => (
    <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
        <Definitions />
        <g filter="url(#badge-shadow)">
            <GoldRim />
            <circle cx="50" cy="50" r="40" fill="url(#yellow-bg)" />
            <GoldIcon>
                <path d="M45 35 L 55 35 L 55 65 L 45 65 Z" />
                <path d="M35 50 L 65 50" />
            </GoldIcon>
        </g>
    </svg>
);

export const CommanderBadge = (props: React.SVGProps<SVGSVGElement>) => (
     <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
        <Definitions />
        <g filter="url(#badge-shadow)">
            <GoldRim />
            <circle cx="50" cy="50" r="40" fill="url(#yellow-bg)" />
            <GoldIcon>
                <path d="M30 65 L70 65 L70 55 L55 55 L55 35 L45 35 L45 55 L30 55 Z" />
            </GoldIcon>
        </g>
    </svg>
);

// --- TIER 4 ---
export const SpecOpsBadge = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
    <Definitions />
    <g filter="url(#badge-shadow)">
        <ShieldRim />
        <path d="M50 12 C 73 20, 88 42, 88 50 C 88 58, 73 80, 50 88 C 27 80, 12 58, 12 50 C 12 42, 27 20, 50 12 Z" fill="url(#purple-bg)" />
        <GoldIcon>
            <path d="M50 30 L65 40 L60 60 L50 70 L40 60 L35 40 Z" />
            <circle cx="50" cy="50" r="5" />
        </GoldIcon>
    </g>
  </svg>
);


export const LegendBadge = (props: React.SVGProps<SVGSVGElement>) => (
   <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
        <Definitions />
        <g filter="url(#badge-shadow)">
            <ShieldRim />
            <path d="M50 12 C 73 20, 88 42, 88 50 C 88 58, 73 80, 50 88 C 27 80, 12 58, 12 50 C 12 42, 27 20, 50 12 Z" fill="url(#purple-bg)" />
            <GoldIcon>
                <path d="M40 35 L60 35 L70 50 L60 65 L40 65 L30 50 Z" />
                <path d="M45 40 L55 40 L60 50 L55 60 L45 60 L40 50 Z" fill="#581c87" stroke="none" />
            </GoldIcon>
        </g>
  </svg>
);

// --- TIER 5 ---
export const TitanPrestigeBadge = (props: React.SVGProps<SVGSVGElement>) => (
    <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
        <Definitions />
        <g filter="url(#badge-shadow)">
            <ShieldRim />
            <path d="M50 12 C 73 20, 88 42, 88 50 C 88 58, 73 80, 50 88 C 27 80, 12 58, 12 50 C 12 42, 27 20, 50 12 Z" fill="url(#blue-bg)" />
            <GoldIcon>
                 <path d="M50 30 L 70 45 L 60 70 L 40 70 L 30 45 Z" />
                 <path d="M50 38 L 63 48 L 57 65 H 43 L 37 48 Z" fill="url(#blue-bg)" stroke="none" />
                 <circle cx="50" cy="45" r="4" />
            </GoldIcon>
        </g>
    </svg>
);


// Main component to render the correct badge
type RankBadgeProps = {
    rankName: string;
};

export const RankBadge = ({ rankName, ...props }: RankBadgeProps & React.SVGProps<SVGSVGElement>) => {
    const rank = ranks.find(r => r.name === rankName);
    const IconComponent = rank ? rank.icon : RecruitBadge;
    return <IconComponent {...props} />;
};
