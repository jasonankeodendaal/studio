
"use client";

import * as React from "react";
import { ranks } from "@/lib/mock-data";

// Define individual badge components based on the provided image
// Each SVG is crafted to resemble the style of the badges in the reference image.

// TIER 1
export const RecruitBadge = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
    <path d="M50 15L85 35V75L50 95L15 75V35L50 15Z" fill="#3f3f46" stroke="#a1a1aa" strokeWidth="2"/>
    <path d="M50 45L70 55L50 65L30 55L50 45Z" stroke="#a1a1aa" strokeWidth="2" fill="#52525b" />
  </svg>
);

export const PrivateFirstClassBadge = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
    <path d="M50 15L85 35V75L50 95L15 75V35L50 15Z" fill="#3f3f46" stroke="#a1a1aa" strokeWidth="2"/>
    <path d="M30 65L50 55L70 65" stroke="#a1a1aa" strokeWidth="4" />
    <path d="M30 55L50 45L70 55" stroke="#a1a1aa" strokeWidth="4" />
  </svg>
);

// TIER 2
export const CorporalBadge = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
    <path d="M50 15L85 35V75L50 95L15 75V35L50 15Z" fill="#3f3f46" stroke="#a1a1aa" strokeWidth="2"/>
    <path d="M30 65L50 55L70 65" stroke="#a1a1aa" strokeWidth="4" />
    <path d="M30 55L50 45L70 55" stroke="#a1a1aa" strokeWidth="4" />
    <path d="M30 45L50 35L70 45" stroke="#a1a1aa" strokeWidth="4" />
  </svg>
);

export const SergeantBadge = (props: React.SVGProps<SVGSVGElement>) => (
    <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
        <path d="M50 15L85 35V75L50 95L15 75V35L50 15Z" fill="#27272a" stroke="#facc15" strokeWidth="2"/>
        <path d="M30 65L50 55L70 65" stroke="#facc15" strokeWidth="4" />
        <path d="M30 55L50 45L70 55" stroke="#facc15" strokeWidth="4" />
        <path d="M30 45L50 35L70 45" stroke="#facc15" strokeWidth="4" />
        <path d="M30 75L50 85L70 75" stroke="#facc15" strokeWidth="4" />
    </svg>
);

// TIER 3
export const WarrantOfficerBadge = (props: React.SVGProps<SVGSVGElement>) => (
    <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
        <path d="M50 15L85 35V75L50 95L15 75V35L50 15Z" fill="#27272a" stroke="#facc15" strokeWidth="2"/>
        <path d="M25 40L50 25L75 40L50 55L25 40Z" fill="#4ade80" stroke="#facc15" strokeWidth="2" />
        <path d="M20 70C30 60 40 50 50 55C60 50 70 60 80 70" stroke="#facc15" strokeWidth="3" fill="none" />
    </svg>
);

export const CommanderBadge = (props: React.SVGProps<SVGSVGElement>) => (
    <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
        <path d="M50 15L85 35V75L50 95L15 75V35L50 15Z" fill="#27272a" stroke="#facc15" strokeWidth="2"/>
        <path d="M25 40L50 25L75 40L50 55L25 40Z" fill="#4ade80" stroke="#facc15" strokeWidth="2" />
        <path d="M20 70C30 60 40 50 50 55C60 50 70 60 80 70" stroke="#facc15" strokeWidth="3" fill="none" />
        <path d="M50 55L50 80" stroke="#facc15" strokeWidth="2"/>
        <circle cx="50" cy="55" r="5" fill="#facc15"/>
    </svg>
);


// TIER 4
export const SpecOpsBadge = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
    <path d="M50 10L90 30V70L50 90L10 70V30L50 10Z" fill="#1e293b" stroke="#60a5fa" strokeWidth="2"/>
    <path d="M20 35L50 20L80 35" stroke="#60a5fa" strokeWidth="4" fill="none"/>
    <path d="M20 45L50 30L80 45" stroke="#60a5fa" strokeWidth="4" fill="none"/>
    <path d="M50 50L75 65L50 80L25 65L50 50Z" fill="#1e293b" stroke="#60a5fa" strokeWidth="2"/>
    <path d="M50 50L25 65" stroke="#60a5fa" strokeWidth="2"/>
    <path d="M50 50L75 65" stroke="#60a5fa" strokeWidth="2"/>
    <circle cx="50" cy="50" r="4" fill="#60a5fa"/>
  </svg>
);

export const LegendBadge = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
    <path d="M50 10L90 30V70L50 90L10 70V30L50 10Z" fill="#1e293b" stroke="#60a5fa" strokeWidth="2"/>
    <path d="M20 35L50 20L80 35" stroke="#60a5fa" strokeWidth="4" fill="none"/>
    <path d="M20 45L50 30L80 45" stroke="#60a5fa" strokeWidth="4" fill="none"/>
    <path d="M50 50L75 65L50 80L25 65L50 50Z" fill="#1e293b" stroke="#60a5fa" strokeWidth="2"/>
    <path d="M50 50L25 65" stroke="#60a5fa" strokeWidth="2"/>
    <path d="M50 50L75 65" stroke="#60a5fa" strokeWidth="2"/>
    <path d="M45 45L50 38L55 45L50 52L45 45Z" fill="#60a5fa"/>
  </svg>
);

// TIER 5
export const TitanPrestigeBadge = (props: React.SVGProps<SVGSVGElement>) => (
    <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
        <path d="M50 5L95 25V75L50 95L5 75V25L50 5Z" fill="#4a044e" stroke="url(#prestige-gradient)" strokeWidth="3"/>
        <path d="M15 35L50 15L85 35" stroke="url(#prestige-gradient)" strokeWidth="4" fill="none"/>
        <path d="M15 45L50 25L85 45" stroke="url(#prestige-gradient)" strokeWidth="4" fill="none"/>
        <path d="M15 55L50 35L85 55" stroke="url(#prestige-gradient)" strokeWidth="4" fill="none"/>
        <path d="M50 50L80 65L50 80L20 65L50 50Z" fill="url(#prestige-gradient-fill)" stroke="#f0abfc" strokeWidth="2"/>
        <circle cx="50" cy="50" r="5" fill="#4a044e" stroke="#f0abfc" strokeWidth="1.5"/>
        <defs>
            <linearGradient id="prestige-gradient" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#f0abfc"/>
                <stop offset="100%" stopColor="#a21caf"/>
            </linearGradient>
            <radialGradient id="prestige-gradient-fill">
                <stop offset="0%" stopColor="#f0abfc" />
                <stop offset="100%" stopColor="#a21caf" />
            </radialGradient>
        </defs>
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
