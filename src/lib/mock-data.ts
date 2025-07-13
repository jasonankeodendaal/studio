
import type { SuggestSquadInput } from '@/ai/flows/suggest-squad';
import { Target, Shield, Users, VenetianMask, MapPin, Award, Gem, Star, LucideIcon } from 'lucide-react';

export type Mission = {
  id: string;
  name: string;
  theme: string;
  location: string;
  date: string;
  missionType: string;
  gear: string; // Player's own gear
  gearRentals: {
    guns: boolean;
    vests: boolean;
    gloves: boolean;
    bbBullets: boolean;
  };
  gameFee: number;
  imageUrl?: string;
  details: string;
  commander: string; // Event Host
  status: 'Upcoming' | 'Active' | 'Completed';
  icon: LucideIcon;
  terrain: string;
  teamLimit: string;
};


export const missions: Mission[] = [
  {
    id: 'op-001',
    name: 'Operation Serpent Strike',
    theme: 'Jungle Infiltration',
    terrain: 'Dense Forest',
    teamLimit: '8 vs 8',
    gear: 'Mid-range AEGs, sidearms',
    gearRentals: { guns: true, vests: true, gloves: false, bbBullets: true },
    gameFee: 25,
    icon: Target,
    details: 'Intel suggests enemy forces are transporting a high-value asset through the Blackwood Forest. Your objective is to intercept the convoy, secure the asset, and extract it to the designated safe zone. The forest is dense with thick underbrush, providing ample cover but limiting long-range visibility. Expect close to mid-range engagements.',
    date: '2024-08-15',
    commander: 'Sgt. Bosjol',
    status: 'Upcoming',
    location: 'Blackwood Forest',
    missionType: 'Assault'
  },
  {
    id: 'op-002',
    name: 'Urban Onslaught',
    theme: 'City Takedown',
    terrain: 'Urban CQB',
    teamLimit: '5 vs 5',
    gear: 'SMGs, shotguns, pistols',
    gearRentals: { guns: true, vests: true, gloves: true, bbBullets: true },
    gameFee: 30,
    icon: Shield,
    details: 'A critical data server is located in an abandoned industrial complex. Your squad must infiltrate the facility, retrieve the data from the main server, and fend off enemy forces attempting to do the same. The environment is a maze of tight corridors, rooms, and multi-level structures. Team coordination and room-clearing skills are paramount.',
    date: '2024-09-01',
    commander: 'Cmdr. Viper',
    status: 'Upcoming',
    location: 'Delta Industrial Park',
    missionType: 'Recon'
  },
  {
    id: 'op-003',
    name: 'Desert Siege',
    theme: 'Wasteland Control',
    terrain: 'Open Desert',
    teamLimit: '12 vs 12',
    gear: 'DMRs, LMGs, sniper rifles',
    gearRentals: { guns: false, vests: false, gloves: false, bbBullets: true },
    gameFee: 20,
    icon: Users,
    details: 'We have located a key enemy command post in the Aridian Wastes. The objective is to lay siege to the outpost, overwhelm their defenses, and capture their commander. The terrain is mostly open sand dunes with sparse cover, favoring long-range combat. Snipers and support gunners will be crucial for controlling the battlefield.',
    date: '2024-07-20',
    commander: 'Sgt. Bosjol',
    status: 'Completed',
    location: 'Aridian Wastes',
    missionType: 'Domination'
  },
];

export const ranks = [
    { name: 'Recruit', xp: 0 },
    { name: 'Private', xp: 500 },
    { name: 'Corporal', xp: 1200 },
    { name: 'Sergeant', xp: 2000 },
    { name: 'Specialist', xp: 3500 },
    { name: 'Lieutenant', xp: 5000 },
    { name: 'Captain', xp: 7500 },
    { name: 'Major', xp: 10000 },
    { name: 'Commander', xp: 15000 },
    { name: 'Tactical General', xp: 20000 },
];

export const players = [
    { id: 'alpha123', codename: 'Ghost_07', rank: 'Sniper', xp: 850, missionsCompleted: ['001', '003'], avatar: 'https://placehold.co/100x100.png' },
    { id: 'bravo456', codename: 'Blaze', rank: 'Operator', xp: 450, missionsCompleted: ['002'], avatar: 'https://placehold.co/100x100.png' },
    { id: 'charlie789', codename: 'Viper', rank: 'Commander', xp: 1100, missionsCompleted: ['001', '002', '003'], avatar: 'https://placehold.co/100x100.png' },
    { id: 'delta101', codename: 'Doc', rank: 'Operator', xp: 350, missionsCompleted: ['001', '003'], avatar: 'https://placehold.co/100x100.png' },
    { id: 'echo212', codename: 'Rook', rank: 'Recruit', xp: 150, missionsCompleted: ['003'], avatar: 'https://placehold.co/100x100.png' },
    { id: 'foxtrot313', codename: 'Titan', rank: 'Elite Commander', xp: 1600, missionsCompleted: ['001', '002', '003'], avatar: 'https://placehold.co/100x100.png' }
];
