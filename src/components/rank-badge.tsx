

"use client";

import * as React from "react";
import { ranks } from "@/lib/mock-data";

// Shared components
const Definitions = () => (
    <defs>
        <linearGradient id="gold-grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fde047" />
            <stop offset="50%" stopColor="#ca8a04" />
            <stop offset="100%" stopColor="#fde047" />
        </linearGradient>
         <linearGradient id="silver-grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#e5e7eb" />
            <stop offset="50%" stopColor="#9ca3af" />
            <stop offset="100%" stopColor="#e5e7eb" />
        </linearGradient>
         <linearGradient id="bronze-grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fcd3a4" />
            <stop offset="50%" stopColor="#b45309" />
            <stop offset="100%" stopColor="#fcd3a4" />
        </linearGradient>
         <linearGradient id="cobalt-grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#3b82f6" />
            <stop offset="50%" stopColor="#1e3a8a" />
            <stop offset="100%" stopColor="#3b82f6" />
        </linearGradient>
        <linearGradient id="mythic-grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#c084fc" />
            <stop offset="50%" stopColor="#7e22ce" />
            <stop offset="100%" stopColor="#c084fc" />
        </linearGradient>
        <filter id="badge-shadow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="3" dy="4" stdDeviation="3" floodColor="#000" floodOpacity="0.5" />
        </filter>
        {/* Background Gradients */}
        <radialGradient id="red-bg" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#b91c1c"/>
            <stop offset="100%" stopColor="#450a0a"/>
        </radialGradient>
        <radialGradient id="green-bg" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#166534"/>
            <stop offset="100%" stopColor="#052e16"/>
        </radialGradient>
        <radialGradient id="blue-bg" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#1e40af"/>
            <stop offset="100%" stopColor="#1e1b4b"/>
        </radialGradient>
        <radialGradient id="purple-bg" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#6b21a8"/>
            <stop offset="100%" stopColor="#2e1065"/>
        </radialGradient>
         <radialGradient id="black-bg" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#27272a"/>
            <stop offset="100%" stopColor="#000000"/>
        </radialGradient>
    </defs>
);

const GoldStar = (props: React.SVGProps<SVGPathElement>) => <path d="M50 25 L59.5 42.5 L78 45 L64 58.5 L67 77 L50 67.5 L33 77 L36 58.5 L22 45 L40.5 42.5 Z" fill="url(#gold-grad)" stroke="#422006" strokeWidth="1.5" {...props} />;
const SilverStar = (props: React.SVGProps<SVGPathElement>) => <path d="M50 25 L59.5 42.5 L78 45 L64 58.5 L67 77 L50 67.5 L33 77 L36 58.5 L22 45 L40.5 42.5 Z" fill="url(#silver-grad)" stroke="#374151" strokeWidth="1.5" {...props} />;
const BronzeStar = (props: React.SVGProps<SVGPathElement>) => <path d="M50 25 L59.5 42.5 L78 45 L64 58.5 L67 77 L50 67.5 L33 77 L36 58.5 L22 45 L40.5 42.5 Z" fill="url(#bronze-grad)" stroke="#4a2c0c" strokeWidth="1.5" {...props} />;

const BronzeRim = () => <circle cx="50" cy="50" r="48" fill="url(#bronze-grad)" stroke="#4a2c0c" strokeWidth="1" />;
const SilverRim = () => <circle cx="50" cy="50" r="48" fill="url(#silver-grad)" stroke="#374151" strokeWidth="1" />;
const GoldShieldRim = () => <path d="M50 2 C 80 10, 98 40, 98 50 C 98 60, 80 90, 50 98 C 20 90, 2 60, 2 50 C 2 40, 20 10, 50 2 Z" fill="url(#gold-grad)" stroke="#422006" strokeWidth="1"/>;
const CobaltShieldRim = () => <path d="M50 2 C 80 10, 98 40, 98 50 C 98 60, 80 90, 50 98 C 20 90, 2 60, 2 50 C 2 40, 20 10, 50 2 Z" fill="url(#cobalt-grad)" stroke="#1e3a8a" strokeWidth="1"/>;
const MythicShieldRim = () => <path d="M50 2 C 80 10, 98 40, 98 50 C 98 60, 80 90, 50 98 C 20 90, 2 60, 2 50 C 2 40, 20 10, 50 2 Z" fill="url(#mythic-grad)" stroke="#581c87" strokeWidth="1"/>;

const Chevron = (props: React.SVGProps<SVGPathElement>) => <path strokeLinejoin="round" strokeWidth="4" fill="none" {...props}/>
const Skull = (props: React.SVGProps<SVGGElement>) => (
    <g transform="scale(0.8) translate(6, 12)" fill="currentColor" {...props}>
        <path d="M50 28C55 28 58 32 58 38V53H70V60H65V70H58V60H42V70H35V60H30V53H42V38C42 32 45 28 50 28Z" />
        <path d="M43 46C40 46 38 49 38 52H48C48 49 46 46 43 46Z" />
        <path d="M57 46C54 46 52 49 52 52H62C62 49 60 46 57 46Z" />
        <circle cx="43" cy="40" r="3"/>
        <circle cx="57" cy="40" r="3"/>
    </g>
)
const CrossedSwords = (props: React.SVGProps<SVGGElement>) => (
    <g transform="scale(1.2) translate(-9, -8)" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" {...props}>
        <path d="M35 65 L65 35" />
        <path d="M30 30 L40 40" />
        <path d="M60 60 L70 70" />
        <path d="M35 35 L65 65" />
        <path d="M30 70 L40 60" />
        <path d="M60 40 L70 30" />
    </g>
)
const CrossedRifles = (props: React.SVGProps<SVGGElement>) => (
    <g transform="scale(1.3) translate(-12, -12)" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" {...props}>
        <path d="M35 65 L68 32" />
        <path d="M55 45 L68 32 L63 27 Z" fill="currentColor"/>
        <path d="M35 35 L68 68" />
        <path d="M55 55 L68 68 L63 73 Z" fill="currentColor"/>
    </g>
)
const Wings = (props: React.SVGProps<SVGGElement>) => (
    <g fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <path d="M25 50 C 40 40, 45 40, 50 45" />
        <path d="M25 50 C 40 50, 45 50, 50 55" />
        <path d="M25 50 C 40 60, 45 60, 50 65" />
        <path d="M75 50 C 60 40, 55 40, 50 45" />
        <path d="M75 50 C 60 50, 55 50, 50 55" />
        <path d="M75 50 C 60 60, 55 60, 50 65" />
    </g>
)
const Crown = (props: React.SVGProps<SVGGElement>) => (
    <g fill="currentColor" transform="scale(0.8) translate(6, 10)" {...props}>
        <path d="M30 40 L70 40 L75 70 L25 70 Z" />
        <path d="M35 30 L40 40 L50 30 L60 40 L65 30" />
    </g>
)

const Diamond = (props: React.SVGProps<SVGGElement>) => (
    <g fill="currentColor" transform="scale(0.8) translate(6, 10)" {...props}>
        <path d="M50 25 L75 50 L50 75 L25 50 Z" />
        <path d="M50 25 L50 75" stroke="black" strokeWidth="2"/>
        <path d="M25 50 L75 50" stroke="black" strokeWidth="2"/>
    </g>
)

// --- TIER 1 ---
export const R1_Civilian = (props: React.SVGProps<SVGSVGElement>) => ( <svg viewBox="0 0 100 100" {...props}><Definitions/><g filter="url(#badge-shadow)"><BronzeRim/><circle cx="50" cy="50" r="40" fill="url(#red-bg)"/></g></svg>);
export const R2_Recruit = (props: React.SVGProps<SVGSVGElement>) => ( <svg viewBox="0 0 100 100" {...props}><Definitions/><g filter="url(#badge-shadow)"><BronzeRim/><circle cx="50" cy="50" r="40" fill="url(#red-bg)"/><BronzeStar transform="scale(0.6) translate(33, 42)"/></g></svg>);
export const R3_Cadet = (props: React.SVGProps<SVGSVGElement>) => ( <svg viewBox="0 0 100 100" {...props}><Definitions/><g filter="url(#badge-shadow)"><BronzeRim/><circle cx="50" cy="50" r="40" fill="url(#red-bg)"/><BronzeStar transform="scale(0.5) translate(20, 50)"/><BronzeStar transform="scale(0.5) translate(80, 50)"/></g></svg>);
export const R4_Private = (props: React.SVGProps<SVGSVGElement>) => ( <svg viewBox="0 0 100 100" {...props}><Definitions/><g filter="url(#badge-shadow)"><BronzeRim/><circle cx="50" cy="50" r="40" fill="url(#red-bg)"/><BronzeStar transform="scale(0.8) translate(12, 16)"/></g></svg>);
export const R5_PrivateFirstClass = (props: React.SVGProps<SVGSVGElement>) => ( <svg viewBox="0 0 100 100" {...props}><Definitions/><g filter="url(#badge-shadow)"><BronzeRim/><circle cx="50" cy="50" r="40" fill="url(#red-bg)"/><BronzeStar transform="scale(0.8) translate(12, 16)"/><Chevron stroke="url(#bronze-grad)" d="M35 75 L50 65 L65 75"/></g></svg>);
export const R6_LanceCorporal = (props: React.SVGProps<SVGSVGElement>) => ( <svg viewBox="0 0 100 100" {...props}><Definitions/><g filter="url(#badge-shadow)"><SilverRim/><circle cx="50" cy="50" r="40" fill="url(#red-bg)"/><Chevron stroke="url(#silver-grad)" d="M35 70 L50 60 L65 70"/><Chevron stroke="url(#silver-grad)" d="M35 80 L50 70 L65 80"/></g></svg>);
export const R7_Corporal = (props: React.SVGProps<SVGSVGElement>) => ( <svg viewBox="0 0 100 100" {...props}><Definitions/><g filter="url(#badge-shadow)"><SilverRim/><circle cx="50" cy="50" r="40" fill="url(#red-bg)"/><CrossedSwords stroke="url(#silver-grad)"/></g></svg>);

// --- TIER 2 ---
export const R8_Sergeant = (props: React.SVGProps<SVGSVGElement>) => ( <svg viewBox="0 0 100 100" {...props}><Definitions/><g filter="url(#badge-shadow)"><SilverRim/><circle cx="50" cy="50" r="40" fill="url(#green-bg)"/><Chevron stroke="url(#silver-grad)" d="M30 60 L50 50 L70 60"/><Chevron stroke="url(#silver-grad)" d="M30 70 L50 60 L70 70"/><Chevron stroke="url(#silver-grad)" d="M30 80 L50 70 L70 80"/></g></svg>);
export const R9_StaffSergeant = (props: React.SVGProps<SVGSVGElement>) => ( <svg viewBox="0 0 100 100" {...props}><Definitions/><g filter="url(#badge-shadow)"><SilverRim/><circle cx="50" cy="50" r="40" fill="url(#green-bg)"/><SilverStar transform="scale(0.5) translate(50, 20)"/><Chevron stroke="url(#silver-grad)" d="M30 70 L50 60 L70 70"/><Chevron stroke="url(#silver-grad)" d="M30 80 L50 70 L70 80"/></g></svg>);
export const R10_GunnerySgt = (props: React.SVGProps<SVGSVGElement>) => ( <svg viewBox="0 0 100 100" {...props}><Definitions/><g filter="url(#badge-shadow)"><SilverRim/><circle cx="50" cy="50" r="40" fill="url(#green-bg)"/><CrossedRifles stroke="url(#silver-grad)"/></g></svg>);
export const R11_FieldSergeant = (props: React.SVGProps<SVGSVGElement>) => ( <svg viewBox="0 0 100 100" {...props}><Definitions/><g filter="url(#badge-shadow)"><SilverRim/><circle cx="50" cy="50" r="40" fill="url(#green-bg)"/><CrossedRifles stroke="url(#silver-grad)"/><circle cx="50" cy="30" r="4" fill="url(#silver-grad)"/></g></svg>);
export const R12_Enforcer = (props: React.SVGProps<SVGSVGElement>) => ( <svg viewBox="0 0 100 100" {...props}><Definitions/><g filter="url(#badge-shadow)"><GoldShieldRim/><circle cx="50" cy="50" r="40" fill="url(#green-bg)"/><Skull fill="url(#gold-grad)"/></g></svg>);
export const R13_EliteTrooper = (props: React.SVGProps<SVGSVGElement>) => ( <svg viewBox="0 0 100 100" {...props}><Definitions/><g filter="url(#badge-shadow)"><GoldShieldRim/><circle cx="50" cy="50" r="40" fill="url(#green-bg)"/><SilverStar transform="scale(0.9) translate(5, 8)"/><circle cx="50" cy="50" r="5" fill="url(#black-bg)"/></g></svg>);
export const R14_DrillCommander = (props: React.SVGProps<SVGSVGElement>) => ( <svg viewBox="0 0 100 100" {...props}><Definitions/><g filter="url(#badge-shadow)"><GoldShieldRim/><circle cx="50" cy="50" r="40" fill="url(#green-bg)"/><GoldStar transform="scale(0.9) translate(5, 8)"/></g></svg>);

// --- TIER 3 ---
export const R15_WarrantOfficer = (props: React.SVGProps<SVGSVGElement>) => ( <svg viewBox="0 0 100 100" {...props}><Definitions/><g filter="url(#badge-shadow)"><GoldShieldRim/><circle cx="50" cy="50" r="40" fill="url(#blue-bg)"/><rect x="47" y="35" width="6" height="30" fill="url(#gold-grad)"/></g></svg>);
export const R16_Lieutenant = (props: React.SVGProps<SVGSVGElement>) => ( <svg viewBox="0 0 100 100" {...props}><Definitions/><g filter="url(#badge-shadow)"><GoldShieldRim/><circle cx="50" cy="50" r="40" fill="url(#blue-bg)"/><rect x="35" y="47" width="30" height="6" fill="url(#gold-grad)"/></g></svg>);
export const R17_Captain = (props: React.SVGProps<SVGSVGElement>) => ( <svg viewBox="0 0 100 100" {...props}><Definitions/><g filter="url(#badge-shadow)"><GoldShieldRim/><circle cx="50" cy="50" r="40" fill="url(#blue-bg)"/><rect x="30" y="47" width="40" height="6" fill="url(#gold-grad)"/><rect x="47" y="30" width="6" height="40" fill="url(#gold-grad)"/></g></svg>);
export const R18_TacticalCaptain = (props: React.SVGProps<SVGSVGElement>) => ( <svg viewBox="0 0 100 100" {...props}><Definitions/><g filter="url(#badge-shadow)"><GoldShieldRim/><circle cx="50" cy="50" r="40" fill="url(#blue-bg)"/><CrossedSwords stroke="url(#gold-grad)" transform="scale(0.8) translate(12, 12)"/><rect x="47" y="30" width="6" height="40" fill="url(#gold-grad)"/></g></svg>);
export const R19_BattlePlanner = (props: React.SVGProps<SVGSVGElement>) => ( <svg viewBox="0 0 100 100" {...props}><Definitions/><g filter="url(#badge-shadow)"><GoldShieldRim/><circle cx="50" cy="50" r="40" fill="url(#blue-bg)"/><Crown fill="url(#gold-grad)"/></g></svg>);
export const R20_Major = (props: React.SVGProps<SVGSVGElement>) => ( <svg viewBox="0 0 100 100" {...props}><Definitions/><g filter="url(#badge-shadow)"><GoldShieldRim/><circle cx="50" cy="50" r="40" fill="url(#blue-bg)"/><GoldStar transform="scale(0.8) translate(12, 16)"/></g></svg>);
export const R21_ExecutiveOfficer = (props: React.SVGProps<SVGSVGElement>) => ( <svg viewBox="0 0 100 100" {...props}><Definitions/><g filter="url(#badge-shadow)"><GoldShieldRim/><circle cx="50" cy="50" r="40" fill="url(#blue-bg)"/><Wings stroke="url(#gold-grad)"/><GoldStar transform="scale(0.5) translate(50, 55)"/></g></svg>);
export const R22_WarChief = (props: React.SVGProps<SVGSVGElement>) => ( <svg viewBox="0 0 100 100" {...props}><Definitions/><g filter="url(#badge-shadow)"><GoldShieldRim/><circle cx="50" cy="50" r="40" fill="url(#blue-bg)"/><Wings stroke="url(#gold-grad)"/><Skull fill="url(#gold-grad)"/></g></svg>);

// --- TIER 4 ---
export const R23_Commander = (props: React.SVGProps<SVGSVGElement>) => ( <svg viewBox="0 0 100 100" {...props}><Definitions/><g filter="url(#badge-shadow)"><CobaltShieldRim/><path d="M50 12 C 73 20, 88 42, 88 50 C 88 58, 73 80, 50 88 C 27 80, 12 58, 12 50 C 12 42, 27 20, 50 12 Z" fill="url(#purple-bg)"/><SilverStar transform="scale(1.2) translate(-8, -4)"/></g></svg>);
export const R24_General = (props: React.SVGProps<SVGSVGElement>) => ( <svg viewBox="0 0 100 100" {...props}><Definitions/><g filter="url(#badge-shadow)"><CobaltShieldRim/><path d="M50 12 C 73 20, 88 42, 88 50 C 88 58, 73 80, 50 88 C 27 80, 12 58, 12 50 C 12 42, 27 20, 50 12 Z" fill="url(#purple-bg)"/><SilverStar transform="scale(0.5) translate(0, 55)"/><SilverStar transform="scale(0.5) translate(100, 55)"/></g></svg>);
export const R25_SpecOps = (props: React.SVGProps<SVGSVGElement>) => ( <svg viewBox="0 0 100 100" {...props}><Definitions/><g filter="url(#badge-shadow)"><CobaltShieldRim/><path d="M50 12 C 73 20, 88 42, 88 50 C 88 58, 73 80, 50 88 C 27 80, 12 58, 12 50 C 12 42, 27 20, 50 12 Z" fill="url(#purple-bg)"/><CrossedRifles stroke="url(#silver-grad)"/><Skull fill="url(#silver-grad)"/></g></svg>);
export const R26_ReconGhost = (props: React.SVGProps<SVGSVGElement>) => ( <svg viewBox="0 0 100 100" {...props}><Definitions/><g filter="url(#badge-shadow)"><CobaltShieldRim/><path d="M50 12 C 73 20, 88 42, 88 50 C 88 58, 73 80, 50 88 C 27 80, 12 58, 12 50 C 12 42, 27 20, 50 12 Z" fill="url(#purple-bg)"/><path d="M50 30 L60 40 L50 70 L40 40 Z M 50 70 L55 80 L45 80 Z" fill="url(#silver-grad)"/></g></svg>);
export const R27_Juggernaut = (props: React.SVGProps<SVGSVGElement>) => ( <svg viewBox="0 0 100 100" {...props}><Definitions/><g filter="url(#badge-shadow)"><CobaltShieldRim/><path d="M50 12 C 73 20, 88 42, 88 50 C 88 58, 73 80, 50 88 C 27 80, 12 58, 12 50 C 12 42, 27 20, 50 12 Z" fill="url(#purple-bg)"/><path d="M35 35 H 65 L 70 50 L 65 65 H 35 L 30 50 Z" fill="url(#silver-grad)"/></g></svg>);
export const R28_Slayer = (props: React.SVGProps<SVGSVGElement>) => ( <svg viewBox="0 0 100 100" {...props}><Definitions/><g filter="url(#badge-shadow)"><CobaltShieldRim/><path d="M50 12 C 73 20, 88 42, 88 50 C 88 58, 73 80, 50 88 C 27 80, 12 58, 12 50 C 12 42, 27 20, 50 12 Z" fill="url(#purple-bg)"/><Skull fill="url(#silver-grad)" transform="scale(1.2) translate(-4, -5)"/><CrossedSwords stroke="url(#silver-grad)"/></g></svg>);
export const R29_Beast = (props: React.SVGProps<SVGSVGElement>) => ( <svg viewBox="0 0 100 100" {...props}><Definitions/><g filter="url(#badge-shadow)"><CobaltShieldRim/><path d="M50 12 C 73 20, 88 42, 88 50 C 88 58, 73 80, 50 88 C 27 80, 12 58, 12 50 C 12 42, 27 20, 50 12 Z" fill="url(#purple-bg)"/><path d="M40 30 L60 30 L75 50 L60 70 L40 70 L25 50 Z" fill="url(#gold-grad)"/></g></svg>);
export const R30_Warlord = (props: React.SVGProps<SVGSVGElement>) => ( <svg viewBox="0 0 100 100" {...props}><Definitions/><g filter="url(#badge-shadow)"><CobaltShieldRim/><path d="M50 12 C 73 20, 88 42, 88 50 C 88 58, 73 80, 50 88 C 27 80, 12 58, 12 50 C 12 42, 27 20, 50 12 Z" fill="url(#purple-bg)"/><Wings stroke="url(#gold-grad)"/><Crown fill="url(#gold-grad)"/></g></svg>);
export const R31_IronPhantom = (props: React.SVGProps<SVGSVGElement>) => ( <svg viewBox="0 0 100 100" {...props}><Definitions/><g filter="url(#badge-shadow)"><CobaltShieldRim/><path d="M50 12 C 73 20, 88 42, 88 50 C 88 58, 73 80, 50 88 C 27 80, 12 58, 12 50 C 12 42, 27 20, 50 12 Z" fill="url(#purple-bg)"/><path d="M50 30 L60 40 L50 70 L40 40 Z M 50 70 L55 80 L45 80 Z" fill="url(#gold-grad)"/></g></svg>);
export const R32_Apex = (props: React.SVGProps<SVGSVGElement>) => ( <svg viewBox="0 0 100 100" {...props}><Definitions/><g filter="url(#badge-shadow)"><CobaltShieldRim/><path d="M50 12 C 73 20, 88 42, 88 50 C 88 58, 73 80, 50 88 C 27 80, 12 58, 12 50 C 12 42, 27 20, 50 12 Z" fill="url(#purple-bg)"/><GoldStar transform="scale(1.2) translate(-8, -4)"/></g></svg>);

// --- TIER 5 ---
export const R33_Overwatch = (props: React.SVGProps<SVGSVGElement>) => ( <svg viewBox="0 0 100 100" {...props}><Definitions/><g filter="url(#badge-shadow)"><MythicShieldRim/><path d="M50 12 C 73 20, 88 42, 88 50 C 88 58, 73 80, 50 88 C 27 80, 12 58, 12 50 C 12 42, 27 20, 50 12 Z" fill="url(#black-bg)"/><circle cx="50" cy="50" r="15" fill="none" stroke="url(#mythic-grad)" strokeWidth="3"/><circle cx="50" cy="50" r="5" fill="url(#mythic-grad)"/></g></svg>);
export const R34_Executioner = (props: React.SVGProps<SVGSVGElement>) => ( <svg viewBox="0 0 100 100" {...props}><Definitions/><g filter="url(#badge-shadow)"><MythicShieldRim/><path d="M50 12 C 73 20, 88 42, 88 50 C 88 58, 73 80, 50 88 C 27 80, 12 58, 12 50 C 12 42, 27 20, 50 12 Z" fill="url(#black-bg)"/><CrossedSwords stroke="url(#mythic-grad)"/><Skull fill="url(#mythic-grad)"/></g></svg>);
export const R35_Legend = (props: React.SVGProps<SVGSVGElement>) => ( <svg viewBox="0 0 100 100" {...props}><Definitions/><g filter="url(#badge-shadow)"><MythicShieldRim/><path d="M50 12 C 73 20, 88 42, 88 50 C 88 58, 73 80, 50 88 C 27 80, 12 58, 12 50 C 12 42, 27 20, 50 12 Z" fill="url(#black-bg)"/><GoldStar transform="scale(0.8) translate(12, 16)"/></g></svg>);
export const R36_GhostPrestige = (props: React.SVGProps<SVGSVGElement>) => ( <svg viewBox="0 0 100 100" {...props}><Definitions/><g filter="url(#badge-shadow)"><MythicShieldRim/><path d="M50 12 C 73 20, 88 42, 88 50 C 88 58, 73 80, 50 88 C 27 80, 12 58, 12 50 C 12 42, 27 20, 50 12 Z" fill="url(#black-bg)"/><Wings stroke="url(#mythic-grad)"/><path d="M50 30 L60 40 L50 70 L40 40 Z M 50 70 L55 80 L45 80 Z" fill="url(#mythic-grad)"/></g></svg>);
export const R37_TitanPrestige = (props: React.SVGProps<SVGSVGElement>) => ( <svg viewBox="0 0 100 100" {...props}><Definitions/><g filter="url(#badge-shadow)"><MythicShieldRim/><path d="M50 12 C 73 20, 88 42, 88 50 C 88 58, 73 80, 50 88 C 27 80, 12 58, 12 50 C 12 42, 27 20, 50 12 Z" fill="url(#black-bg)"/><path d="M30 30 H 70 V 40 H 60 V 70 H 40 V 40 H 30 Z" fill="url(#mythic-grad)"/></g></svg>);
export const R38_BoneCollector = (props: React.SVGProps<SVGSVGElement>) => ( <svg viewBox="0 0 100 100" {...props}><Definitions/><g filter="url(#badge-shadow)"><MythicShieldRim/><path d="M50 12 C 73 20, 88 42, 88 50 C 88 58, 73 80, 50 88 C 27 80, 12 58, 12 50 C 12 42, 27 20, 50 12 Z" fill="url(#black-bg)"/><Skull fill="url(#mythic-grad)"/><path d="M40 75 L45 85 M60 75 L55 85" stroke="url(#mythic-grad)" strokeWidth="3"/></g></svg>);
export const R39_Mastermind = (props: React.SVGProps<SVGSVGElement>) => ( <svg viewBox="0 0 100 100" {...props}><Definitions/><g filter="url(#badge-shadow)"><MythicShieldRim/><path d="M50 12 C 73 20, 88 42, 88 50 C 88 58, 73 80, 50 88 C 27 80, 12 58, 12 50 C 12 42, 27 20, 50 12 Z" fill="url(#black-bg)"/><Crown fill="url(#mythic-grad)"/><Diamond fill="url(#mythic-grad)" transform="translate(0, 15)"/></g></svg>);
export const R40_TheWarden = (props: React.SVGProps<SVGSVGElement>) => ( <svg viewBox="0 0 100 100" {...props}><Definitions/><g filter="url(#badge-shadow)"><MythicShieldRim/><path d="M50 12 C 73 20, 88 42, 88 50 C 88 58, 73 80, 50 88 C 27 80, 12 58, 12 50 C 12 42, 27 20, 50 12 Z" fill="url(#black-bg)"/><Wings stroke="url(#mythic-grad)"/><GoldStar/></g></svg>);



// Main component to render the correct badge
type RankBadgeProps = {
    rankName: string;
};

export const RankBadge = ({ rankName, ...props }: RankBadgeProps & React.SVGProps<SVGSVGElement>) => {
    const rank = ranks.find(r => r.name === rankName);
    const IconComponent = rank ? rank.icon : R1_Civilian;
    return <IconComponent {...props} />;
};
