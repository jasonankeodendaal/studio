
import { LucideIcon, Target, Shield, Users, User, ChevronUp, ChevronsUp, Star, Wrench, Gem, Crown, Rocket, Skull } from 'lucide-react';

export type Mission = {
  id: string;
  name: string;
  theme: string;
  location: string;
  date: string;
  missionType: string;
  gear: string; // Player's own gear
  gearRentals: {
    guns: { available: boolean, price?: number };
    vests: { available: boolean, price?: number };
    gloves: { available: boolean, price?: number };
    bbBullets: { available: boolean, price?: number };
  };
  gameFee: number;
  deathPenalty: number;
  imageUrl?: string;
  details: string;
  commander: string; // Event Host
  status: 'Upcoming' | 'Active' | 'Completed';
  icon: LucideIcon;
  terrain: string;
  teamLimit: string;
};

export type Player = {
    id: string;
    codename: string;
    rank: string;
    xp: number;
    missionsCompleted: string[];
    avatar: string;
};

export type Rank = {
  name: string;
  xp: number;
  icon: LucideIcon;
};


export const missions: Mission[] = [
  {
    id: 'op-001',
    name: 'Operation Serpent Strike',
    theme: 'Jungle Infiltration',
    terrain: 'Dense Forest',
    teamLimit: '8 vs 8',
    gear: 'Mid-range AEGs, sidearms',
    gearRentals: { 
      guns: { available: true, price: 150 }, 
      vests: { available: true, price: 100 }, 
      gloves: { available: false }, 
      bbBullets: { available: true, price: 80 } 
    },
    gameFee: 250,
    deathPenalty: 20,
    icon: Target,
    details: 'Intel suggests enemy forces are transporting a high-value asset through the Blackwood Forest. Your objective is to intercept the convoy, secure the asset, and extract it to the designated safe zone. The forest is dense with thick underbrush, providing ample cover but limiting long-range visibility. Expect close to mid-range engagements.',
    date: '2024-08-15',
    commander: 'Cmdr. van der Merwe',
    status: 'Upcoming',
    location: 'Blackwood Forest',
    missionType: 'VIP Escort'
  },
  {
    id: 'op-002',
    name: 'Urban Onslaught',
    theme: 'Urban Raid',
    terrain: 'Urban CQB',
    teamLimit: '5 vs 5',
    gear: 'SMGs, shotguns, pistols',
    gearRentals: { 
      guns: { available: true, price: 120 }, 
      vests: { available: true, price: 90 }, 
      gloves: { available: true, price: 50 }, 
      bbBullets: { available: true, price: 80 } 
    },
    gameFee: 300,
    deathPenalty: 15,
    icon: Shield,
    details: 'A critical data server is located in an abandoned industrial complex. Your squad must infiltrate the facility, retrieve the data from the main server, and fend off enemy forces attempting to do the same. The environment is a maze of tight corridors, rooms, and multi-level structures. Team coordination and room-clearing skills are paramount.',
    date: '2024-09-01',
    commander: 'Cmdr. van der Merwe',
    status: 'Upcoming',
    location: 'Delta Industrial Park',
    missionType: 'Search & Destroy'
  },
  {
    id: 'op-003',
    name: 'Desert Siege',
    theme: 'Fallout Zone',
    terrain: 'Open Desert',
    teamLimit: '12 vs 12',
    gear: 'DMRs, LMGs, sniper rifles',
    gearRentals: { 
      guns: { available: false }, 
      vests: { available: false }, 
      gloves: { available: false }, 
      bbBullets: { available: true, price: 100 } 
    },
    gameFee: 200,
    deathPenalty: 10,
    icon: Users,
    details: 'We have located a key enemy command post in the Aridian Wastes. The objective is to lay siege to the outpost, overwhelm their defenses, and capture their commander. The terrain is mostly open sand dunes with sparse cover, favoring long-range combat. Snipers and support gunners will be crucial for controlling the battlefield.',
    date: '2024-07-20',
    commander: 'Cmdr. van der Merwe',
    status: 'Completed',
    location: 'Aridian Wastes',
    missionType: 'Domination'
  },
];

export const ranks: Rank[] = [
    { name: 'Recruit', xp: 0, icon: User },
    { name: 'Private', xp: 500, icon: ChevronUp },
    { name: 'Corporal', xp: 1200, icon: ChevronsUp },
    { name: 'Sergeant', xp: 2000, icon: Star },
    { name: 'Specialist', xp: 3500, icon: Wrench },
    { name: 'Lieutenant', xp: 5000, icon: Gem },
    { name: 'Captain', xp: 7500, icon: Shield },
    { name: 'Major', xp: 10000, icon: Crown },
    { name: 'Commander', xp: 15000, icon: Rocket },
    { name: 'Tactical General', xp: 20000, icon: Skull },
];

export const players: Player[] = [
    { id: 'alpha123', codename: 'Ghost_07', rank: 'Sergeant', xp: 2150, missionsCompleted: ['op-001', 'op-003'], avatar: 'https://placehold.co/100x100.png' },
    { id: 'bravo456', codename: 'Blaze', rank: 'Private', xp: 450, missionsCompleted: ['op-002'], avatar: 'https://placehold.co/100x100.png' },
    { id: 'charlie789', codename: 'Viper', rank: 'Corporal', xp: 1800, missionsCompleted: ['op-001', 'op-002', 'op-003'], avatar: 'https://placehold.co/100x100.png' },
    { id: 'delta101', codename: 'Doc', rank: 'Private', xp: 750, missionsCompleted: ['op-001', 'op-003'], avatar: 'https://placehold.co/100x100.png' },
    { id: 'echo212', codename: 'Rook', rank: 'Recruit', xp: 150, missionsCompleted: ['op-003'], avatar: 'https://placehold.co/100x100.png' },
    { id: 'foxtrot313', codename: 'Titan', rank: 'Sergeant', xp: 2600, missionsCompleted: ['op-001', 'op-002', 'op-003'], avatar: 'https://placehold.co/100x100.png' }
];
