
import * as React from "react";
import { ranks } from "@/lib/mock-data";

// Define individual badge components based on the provided image
// Each SVG is crafted to resemble the style of the badges in the reference image.

// Default/Fallback Badge
export const RecruitBadge = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
    <path d="M50 2L95 26V74L50 98L5 74V26L50 2Z" fill="#111" />
    <path d="M50 2L95 26V74L50 98L5 74V26L50 2Z" stroke="url(#gold-gradient)" strokeWidth="3" />
    <path d="M50 60L35 52.5V37.5L50 30L65 37.5V52.5L50 60Z" fill="#222" />
    <path d="M50 60L35 52.5V37.5L50 30L65 37.5V52.5L50 60Z" stroke="url(#gold-gradient)" strokeWidth="1.5" />
    <path d="M50 45L40 50L50 55L60 50L50 45Z" fill="url(#gold-gradient-fill)" />
    <defs>
      <linearGradient id="gold-gradient" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#FDE047" />
        <stop offset="100%" stopColor="#B45309" />
      </linearGradient>
       <linearGradient id="gold-gradient-fill" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#FDE047" />
        <stop offset="100%" stopColor="#FBBF24" />
      </linearGradient>
    </defs>
  </svg>
);

// Badge with simple stripes
export const PrivateFirstClassBadge = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
    <path d="M50 2L95 26V74L50 98L5 74V26L50 2Z" fill="#111" />
    <path d="M50 2L95 26V74L50 98L5 74V26L50 2Z" stroke="url(#gold-gradient)" strokeWidth="3" />
    <path d="M25 45L50 35L75 45" stroke="url(#gold-gradient)" strokeWidth="4" />
    <path d="M25 55L50 45L75 55" stroke="url(#gold-gradient)" strokeWidth="4" />
    <defs>
      <linearGradient id="gold-gradient" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#FDE047" />
        <stop offset="100%" stopColor="#B45309" />
      </linearGradient>
    </defs>
  </svg>
);

// Badge with stripes + bottom rocker
export const CorporalBadge = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
    <path d="M50 2L95 26V74L50 98L5 74V26L50 2Z" fill="#111" />
    <path d="M50 2L95 26V74L50 98L5 74V26L50 2Z" stroke="url(#gold-gradient)" strokeWidth="3" />
    <path d="M25 40L50 30L75 40" stroke="url(#gold-gradient)" strokeWidth="4" />
    <path d="M25 50L50 40L75 50" stroke="url(#gold-gradient)" strokeWidth="4" />
    <path d="M25 60L50 70L75 60" stroke="url(#gold-gradient)" strokeWidth="4" />
    <defs>
      <linearGradient id="gold-gradient" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#FDE047" />
        <stop offset="100%" stopColor="#B45309" />
      </linearGradient>
    </defs>
  </svg>
);

// Badge with wings and a shield
export const SergeantBadge = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
    <path d="M50 2L95 26V74L50 98L5 74V26L50 2Z" fill="#18181b" />
    <path d="M50 2L95 26V74L50 98L5 74V26L50 2Z" stroke="url(#gold-gradient)" strokeWidth="3" />
    <path d="M50 40L65 48V60L50 68L35 60V48L50 40Z" fill="#27272a" stroke="url(#gold-gradient)" strokeWidth="1.5" />
    <path d="M50 25L75 40V50L50 65L25 50V40L50 25Z" fill="url(#gold-gradient-fill)" />
    <path d="M20 50C20 50 30 40 50 25C70 40 80 50 80 50" stroke="url(#gold-gradient)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
     <path d="M22 55L50 70L78 55" stroke="url(#gold-gradient)" strokeWidth="3" fill="none" strokeLinecap="round" />
    <defs>
      <linearGradient id="gold-gradient" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#FDE047" />
        <stop offset="100%" stopColor="#B45309" />
      </linearGradient>
       <linearGradient id="gold-gradient-fill" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#FDE047" />
        <stop offset="100%" stopColor="#FBBF24" />
      </linearGradient>
    </defs>
  </svg>
);

// Badge with crown and laurels
export const WarrantOfficerBadge = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
    <path d="M50 2L95 26V74L50 98L5 74V26L50 2Z" fill="#18181b" />
    <path d="M50 2L95 26V74L50 98L5 74V26L50 2Z" stroke="url(#gold-gradient)" strokeWidth="3" />
    <path d="M50 45L65 53V65L50 73L35 65V53L50 45Z" fill="#27272a" stroke="url(#gold-gradient)" strokeWidth="1.5" />
    <path d="M45 35L55 35L52 40L48 40L45 35Z" fill="url(#gold-gradient-fill)" />
    <path d="M42 40L58 40" stroke="url(#gold-gradient)" strokeWidth="2" />
    <path d="M25 70 C 35 60, 40 50, 45 45" stroke="url(#gold-gradient)" strokeWidth="2" fill="none" />
    <path d="M75 70 C 65 60, 60 50, 55 45" stroke="url(#gold-gradient)" strokeWidth="2" fill="none" />
    <defs>
      <linearGradient id="gold-gradient" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#FDE047" />
        <stop offset="100%" stopColor="#B45309" />
      </linearGradient>
       <linearGradient id="gold-gradient-fill" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#FDE047" />
        <stop offset="100%" stopColor="#FBBF24" />
      </linearGradient>
    </defs>
  </svg>
);

// Intricate badge with wings and a shield
export const CommanderBadge = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
    <path d="M50 2L95 26V74L50 98L5 74V26L50 2Z" fill="#18181b" />
    <path d="M50 2L95 26V74L50 98L5 74V26L50 2Z" stroke="url(#gold-gradient)" strokeWidth="3" />
    <path d="M10 40L50 15L90 40" stroke="url(#gold-gradient-fill)" strokeWidth="4" fill="none" />
    <path d="M15 50L50 25L85 50" stroke="url(#gold-gradient-fill)" strokeWidth="4" fill="none" />
    <path d="M20 60L50 35L80 60" stroke="url(#gold-gradient-fill)" strokeWidth="4" fill="none" />
    <path d="M50 50L70 60V75L50 85L30 75V60L50 50Z" fill="#27272a" stroke="url(#gold-gradient)" strokeWidth="2"/>
    <defs>
      <linearGradient id="gold-gradient" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#FDE047" />
        <stop offset="100%" stopColor="#B45309" />
      </linearGradient>
       <linearGradient id="gold-gradient-fill" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#FDE047" />
        <stop offset="100%" stopColor="#FBBF24" />
      </linearGradient>
    </defs>
  </svg>
);

// Badge with sharp wings and a central gem
export const SpecOpsBadge = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
    <path d="M50 2L95 26V74L50 98L5 74V26L50 2Z" fill="#111" />
    <path d="M50 2L95 26V74L50 98L5 74V26L50 2Z" stroke="url(#gold-gradient)" strokeWidth="3" />
    <path d="M50 48L60 53L50 78L40 53L50 48Z" fill="url(#gold-gradient-fill)" />
    <path d="M50 20L90 50L50 80L10 50L50 20Z" fill="none" stroke="url(#gold-gradient)" strokeWidth="2" />
    <path d="M20 40L50 28L80 40" stroke="url(#gold-gradient-fill)" strokeWidth="3" fill="none" />
    <path d="M25 50L50 38L75 50" stroke="url(#gold-gradient-fill)" strokeWidth="3" fill="none" />
    <defs>
      <linearGradient id="gold-gradient" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#FDE047" />
        <stop offset="100%" stopColor="#B45309" />
      </linearGradient>
       <linearGradient id="gold-gradient-fill" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#FDE047" />
        <stop offset="100%" stopColor="#FBBF24" />
      </linearGradient>
    </defs>
  </svg>
);

// The most prestigious badge with layered wings and a central shield
export const LegendBadge = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
    <path d="M50 2L95 26V74L50 98L5 74V26L50 2Z" fill="#18181b" />
    <path d="M50 2L95 26V74L50 98L5 74V26L50 2Z" stroke="url(#gold-gradient)" strokeWidth="3" />
    <path d="M50 50L70 60V75L50 85L30 75V60L50 50Z" fill="#27272a" stroke="url(#gold-gradient)" strokeWidth="2"/>
    <path d="M10 40L50 15L90 40" stroke="url(#gold-gradient-fill)" strokeWidth="4" fill="none" />
    <path d="M15 50L50 25L85 50" stroke="url(#gold-gradient-fill)" strokeWidth="4" fill="none" />
    <path d="M20 60L50 35L80 60" stroke="url(#gold-gradient-fill)" strokeWidth="4" fill="none" />
    <path d="M5 60L50 80L95 60" stroke="url(#gold-gradient)" strokeWidth="2" fill="none"/>
    <defs>
      <linearGradient id="gold-gradient" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#FDE047" />
        <stop offset="100%" stopColor="#B45309" />
      </linearGradient>
       <linearGradient id="gold-gradient-fill" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#FEF08A" />
        <stop offset="100%" stopColor="#D97706" />
      </linearGradient>
    </defs>
  </svg>
);

// The ultimate badge, highly detailed
export const TitanPrestigeBadge = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
    <path d="M50 2L95 26V74L50 98L5 74V26L50 2Z" fill="#111" />
    <path d="M50 2L95 26V74L50 98L5 74V26L50 2Z" stroke="url(#gold-gradient)" strokeWidth="3" />
    <path d="M50 50L70 60V75L50 85L30 75V60L50 50Z" fill="#27272a" stroke="url(#gold-gradient)" strokeWidth="2"/>
    <path d="M10 40L50 15L90 40" stroke="url(#gold-gradient-fill)" strokeWidth="4" fill="none" />
    <path d="M15 50L50 25L85 50" stroke="url(#gold-gradient-fill)" strokeWidth="4" fill="none" />
    <path d="M50 60 L60 55 L50 35 L40 55 L50 60Z" fill="url(#gold-gradient-fill)" />
    <path d="M5 60L50 80L95 60" stroke="url(#gold-gradient)" strokeWidth="2" fill="none"/>
     <path d="M45 45L55 45L52 50L48 50L45 45Z" fill="url(#gold-gradient-fill)" />
    <defs>
      <linearGradient id="gold-gradient" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#FEF9C3" />
        <stop offset="100%" stopColor="#F59E0B" />
      </linearGradient>
       <linearGradient id="gold-gradient-fill" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#FEF08A" />
        <stop offset="100%" stopColor="#D97706" />
      </linearGradient>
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
