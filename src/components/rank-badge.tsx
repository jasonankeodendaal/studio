
"use client";

import * as React from "react";
import { ranks } from "@/lib/mock-data";

// Define individual badge components based on the provided image
// Each SVG is crafted to resemble the style of the badges in the reference image.

// TIER 1
export const RecruitBadge = (props: React.SVGProps<SVGSVGElement>) => (
    <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
        <defs>
            <linearGradient id="recruit-metal" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#6b7280" />
                <stop offset="50%" stopColor="#4b5563" />
                <stop offset="100%" stopColor="#374151" />
            </linearGradient>
            <filter id="recruit-texture">
                <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" result="noise" />
                <feDiffuseLighting in="noise" lightingColor="#fff" surfaceScale="1">
                    <feDistantLight azimuth="45" elevation="45" />
                </feDiffuseLighting>
                <feComposite operator="in" in2="SourceGraphic" result="textured" />
                <feBlend in="SourceGraphic" in2="textured" mode="multiply" />
            </filter>
            <filter id="recruit-shadow" x="-20%" y="-20%" width="140%" height="140%">
                <feDropShadow dx="2" dy="4" stdDeviation="3" floodColor="#000" floodOpacity="0.4" />
            </filter>
        </defs>
        <g filter="url(#recruit-shadow)">
            <path d="M50 15L85 35V75L50 95L15 75V35L50 15Z" fill="url(#recruit-metal)" stroke="#222" strokeWidth="1" filter="url(#recruit-texture)" />
            <path d="M50 45L70 55L50 65L30 55L50 45Z" stroke="#374151" strokeWidth="1.5" fill="#888" opacity="0.6" />
        </g>
    </svg>
);

export const PrivateFirstClassBadge = (props: React.SVGProps<SVGSVGElement>) => (
    <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
         <defs>
            <linearGradient id="pfc-metal" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#6b7280" />
                <stop offset="50%" stopColor="#4b5563" />
                <stop offset="100%" stopColor="#374151" />
            </linearGradient>
            <filter id="pfc-texture">
                <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="3" result="noise" />
                <feDiffuseLighting in="noise" lightingColor="#fff" surfaceScale="1.2">
                    <feDistantLight azimuth="45" elevation="60" />
                </feDiffuseLighting>
                <feComposite operator="in" in2="SourceGraphic" result="textured" />
                <feBlend in="SourceGraphic" in2="textured" mode="multiply" opacity="0.8" />
            </filter>
             <filter id="pfc-shadow" x="-20%" y="-20%" width="140%" height="140%">
                <feDropShadow dx="2" dy="4" stdDeviation="3" floodColor="#000" floodOpacity="0.4" />
            </filter>
        </defs>
         <g filter="url(#pfc-shadow)">
            <path d="M50 15L85 35V75L50 95L15 75V35L50 15Z" fill="url(#pfc-metal)" stroke="#222" strokeWidth="1" filter="url(#pfc-texture)" />
            <path d="M30 60L50 50L70 60" stroke="#a1a1aa" strokeWidth="4" strokeLinecap="round" />
            <path d="M30 50L50 40L70 50" stroke="#a1a1aa" strokeWidth="4" strokeLinecap="round" />
        </g>
    </svg>
);


// TIER 2
export const CorporalBadge = (props: React.SVGProps<SVGSVGElement>) => (
    <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
        <defs>
            <linearGradient id="corporal-metal" x1="0.5" y1="0" x2="0.5" y2="1">
                <stop stopColor="#e5e7eb"/>
                <stop offset="1" stopColor="#9ca3af"/>
            </linearGradient>
            <filter id="corporal-shadow" x="-20%" y="-20%" width="140%" height="140%">
                <feDropShadow dx="3" dy="5" stdDeviation="3" floodColor="#000" floodOpacity="0.5" />
            </filter>
            <filter id="corporal-bevel">
                <feConvolveMatrix order="3" kernelMatrix="3 0 0 0 1 0 0 0 -3" />
            </filter>
        </defs>
        <g filter="url(#corporal-shadow)">
            <path d="M50 15L85 35V75L50 95L15 75V35L50 15Z" fill="url(#corporal-metal)" stroke="#4b5563" strokeWidth="1.5" />
            <path d="M40 70 L35 65 L60 40 L65 45 Z" fill="#4b5563" stroke="#222" strokeWidth="1"/>
            <path d="M60 70 L65 65 L40 40 L35 45 Z" fill="#4b5563" stroke="#222" strokeWidth="1"/>
            <g filter="url(#corporal-bevel)">
                <path d="M30 65L50 55L70 65" stroke="#d1d5db" strokeWidth="5" strokeLinecap="round"/>
                <path d="M30 55L50 45L70 55" stroke="#d1d5db" strokeWidth="5" strokeLinecap="round"/>
            </g>
        </g>
    </svg>
);


export const SergeantBadge = (props: React.SVGProps<SVGSVGElement>) => (
    <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
         <defs>
            <linearGradient id="sergeant-metal" x1="0.5" y1="0" x2="0.5" y2="1">
                <stop stopColor="#fde047"/>
                <stop offset="1" stopColor="#ca8a04"/>
            </linearGradient>
             <linearGradient id="sergeant-base" x1="0.5" y1="0" x2="0.5" y2="1">
                <stop stopColor="#404040"/>
                <stop offset="1" stopColor="#171717"/>
            </linearGradient>
            <filter id="sergeant-shadow" x="-20%" y="-20%" width="140%" height="140%">
                <feDropShadow dx="3" dy="5" stdDeviation="3" floodColor="#000" floodOpacity="0.5" />
            </filter>
        </defs>
        <g filter="url(#sergeant-shadow)">
            <path d="M50 15L85 35V75L50 95L15 75V35L50 15Z" fill="url(#sergeant-base)" stroke="#000" strokeWidth="2"/>
            <path d="M50 70 L40 75 L45 65 L55 65 L60 75 Z" fill="#78716c" />
            <path d="M50 70 L50 45 L45 40 L55 40 Z" fill="#78716c" />
            <path d="M30 65L50 55L70 65" stroke="url(#sergeant-metal)" strokeWidth="5" strokeLinecap="round"/>
            <path d="M30 55L50 45L70 55" stroke="url(#sergeant-metal)" strokeWidth="5" strokeLinecap="round"/>
            <path d="M30 45L50 35L70 45" stroke="url(#sergeant-metal)" strokeWidth="5" strokeLinecap="round"/>
        </g>
    </svg>
);


// TIER 3
export const WarrantOfficerBadge = (props: React.SVGProps<SVGSVGElement>) => (
    <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
        <defs>
            <linearGradient id="wo-base-metal" x1="0.5" y1="0" x2="0.5" y2="1">
                <stop stopColor="#52525b"/>
                <stop offset="1" stopColor="#27272a"/>
            </linearGradient>
            <linearGradient id="wo-gold" x1="0.5" y1="0" x2="0.5" y2="1">
                <stop stopColor="#fef08a"/>
                <stop offset="1" stopColor="#eab308"/>
            </linearGradient>
            <filter id="wo-shadow" x="-20%" y="-20%" width="140%" height="140%">
                <feDropShadow dx="4" dy="6" stdDeviation="4" floodColor="#000" floodOpacity="0.6"/>
            </filter>
            <symbol id="wo-wing" viewBox="0 0 30 20">
                <path d="M0 10 C 10 0, 20 0, 30 10 C 20 15, 10 15, 0 10 Z" />
            </symbol>
        </defs>
        <g filter="url(#wo-shadow)">
            <path d="M50 15L85 35V75L50 95L15 75V35L50 15Z" fill="url(#wo-base-metal)" stroke="#000" strokeWidth="2"/>
            <use href="#wo-wing" x="18" y="40" width="30" height="20" fill="url(#wo-gold)" stroke="#713f12" strokeWidth="1.5"/>
            <use href="#wo-wing" x="52" y="40" width="30" height="20" fill="url(#wo-gold)" stroke="#713f12" strokeWidth="1.5" transform="scale(-1, 1) translate(-100, 0)"/>
        </g>
    </svg>
);

export const CommanderBadge = (props: React.SVGProps<SVGSVGElement>) => (
     <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
        <defs>
             <linearGradient id="commander-base-metal" x1="0.5" y1="0" x2="0.5" y2="1">
                <stop stopColor="#78716c"/>
                <stop offset="1" stopColor="#44403c"/>
            </linearGradient>
             <linearGradient id="commander-gold" x1="0.5" y1="0" x2="0.5" y2="1">
                <stop stopColor="#fef08a"/>
                <stop offset="1" stopColor="#eab308"/>
            </linearGradient>
             <filter id="commander-shadow" x="-20%" y="-20%" width="140%" height="140%">
                <feDropShadow dx="4" dy="6" stdDeviation="4" floodColor="#000" floodOpacity="0.6"/>
            </filter>
             <path id="skull" d="M42 35 C 40 25, 60 25, 58 35 C 65 45, 35 45, 42 35 M 40 50 C 35 60, 45 65, 50 60 C 55 65, 65 60, 60 50" fill="url(#commander-gold)"/>
        </defs>
        <g filter="url(#commander-shadow)">
            <path d="M50 15L85 35V75L50 95L15 75V35L50 15Z" fill="url(#commander-base-metal)" stroke="#1c1917" strokeWidth="2"/>
            <use href="#skull" />
            <path d="M20 70C30 60 40 50 50 55C60 50 70 60 80 70" stroke="url(#commander-gold)" strokeWidth="3" fill="none" />
        </g>
    </svg>
);


// TIER 4
export const SpecOpsBadge = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
    <defs>
        <linearGradient id="specops-metal" x1="0.5" y1="0" x2="0.5" y2="1">
            <stop stopColor="#374151" />
            <stop offset="1" stopColor="#111827" />
        </linearGradient>
        <linearGradient id="specops-accent" x1="0.5" y1="0" x2="0.5" y2="1">
            <stop stopColor="#93c5fd" />
            <stop offset="1" stopColor="#3b82f6" />
        </linearGradient>
         <filter id="specops-shadow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="5" dy="8" stdDeviation="5" floodColor="#000" floodOpacity="0.7"/>
        </filter>
        <g id="rifle" transform="translate(50 50) scale(0.4) translate(-50 -50)">
            <rect x="10" y="45" width="80" height="10" fill="#a1a1aa" />
            <rect x="20" y="35" width="15" height="10" fill="#a1a1aa" />
            <rect x="70" y="40" width="20" height="5" fill="#a1a1aa" />
            <rect x="90" y="47" width="10" height="6" fill="#a1a1aa" />
        </g>
    </defs>
    <g filter="url(#specops-shadow)">
        <path d="M50 10L90 30V70L50 90L10 70V30L50 10Z" fill="url(#specops-metal)" stroke="#000" strokeWidth="2"/>
        <use href="#rifle" transform="rotate(-45 50 50)"/>
        <use href="#rifle" transform="rotate(45 50 50)"/>
        <circle cx="50" cy="50" r="10" fill="none" stroke="url(#specops-accent)" strokeWidth="3"/>
    </g>
  </svg>
);


export const LegendBadge = (props: React.SVGProps<SVGSVGElement>) => (
   <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
    <defs>
        <linearGradient id="legend-metal" x1="0.5" y1="0" x2="0.5" y2="1">
            <stop stopColor="#374151" />
            <stop offset="1" stopColor="#111827" />
        </linearGradient>
        <linearGradient id="legend-accent" x1="0.5" y1="0" x2="0.5" y2="1">
            <stop stopColor="#fca5a5" />
            <stop offset="1" stopColor="#b91c1c" />
        </linearGradient>
         <filter id="legend-shadow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="5" dy="8" stdDeviation="5" floodColor="#000" floodOpacity="0.7"/>
        </filter>
        <path id="legend-skull" d="M42 35 C 40 25, 60 25, 58 35 C 65 45, 35 45, 42 35 M 40 50 C 35 60, 45 65, 50 60 C 55 65, 65 60, 60 50 M45 42 L55 42" stroke="url(#legend-accent)" stroke-width="2" />
    </defs>
    <g filter="url(#legend-shadow)">
        <path d="M50 10L90 30V70L50 90L10 70V30L50 10Z" fill="url(#legend-metal)" stroke="#000" strokeWidth="2"/>
        <use href="#legend-skull" fill="#111827" />
        <path d="M25 25L40 40 M75 25L60 40 M25 75L40 60 M75 75L60 60" stroke="url(#legend-accent)" strokeWidth="3" />
    </g>
  </svg>
);

// TIER 5
export const TitanPrestigeBadge = (props: React.SVGProps<SVGSVGElement>) => (
    <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
        <defs>
            <linearGradient id="titan-metal" x1="0.5" y1="0" x2="0.5" y2="1">
                <stop stopColor="#4a044e" />
                <stop offset="1" stopColor="#1e1b4b" />
            </linearGradient>
            <radialGradient id="titan-glow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#f0abfc" />
                <stop offset="100%" stopColor="#a21caf" stopOpacity="0" />
            </radialGradient>
            <filter id="titan-shadow" x="-50%" y="-50%" width="200%" height="200%">
                <feDropShadow dx="0" dy="0" stdDeviation="8" floodColor="#e879f9" floodOpacity="1" />
            </filter>
            <path id="titan-wing" d="M10 50 Q 30 20, 50 50 Q 30 80, 10 50 Z" />
        </defs>
        <g>
            <use href="#titan-wing" fill="url(#titan-metal)" stroke="#f0abfc" strokeWidth="1.5" filter="url(#titan-shadow)" />
            <use href="#titan-wing" transform="translate(100, 100) scale(-1, -1)" fill="url(#titan-metal)" stroke="#f0abfc" strokeWidth="1.5" filter="url(#titan-shadow)" />
            <circle cx="50" cy="50" r="12" fill="url(#titan-glow)" />
            <path d="M45 45 L 55 55 M 55 45 L 45 55" stroke="#fff" strokeWidth="2" strokeLinecap="round"/>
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
