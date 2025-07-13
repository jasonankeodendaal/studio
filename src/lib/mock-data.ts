
import { 
    LucideIcon, 
    Target, 
    Shield, 
    Users, 
    ChevronUp, 
    ChevronsUp, 
    Star, 
    Gem, 
    Crown, 
    Rocket, 
    Skull,
    Circle,
    Badge,
    Award,
    ShieldCheck,
    Crosshair,
    Swords,
    ShieldHalf,
    UserCog,
    GalleryVertical,
    Map,
    Bird,
    Feather,
    Flame,
    Ghost,
    Bone,
    BrainCircuit,
    HeartPulse,
    MountainSnow,
    User,
    Diamond
} from 'lucide-react';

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
    imageUrl: 'https://placehold.co/800x600.png',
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
    imageUrl: 'https://placehold.co/800x600.png',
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
    imageUrl: 'https://placehold.co/800x600.png',
    details: 'We have located a key enemy command post in the Aridian Wastes. The objective is to lay siege to the outpost, overwhelm their defenses, and capture their commander. The terrain is mostly open sand dunes with sparse cover, favoring long-range combat. Snipers and support gunners will be crucial for controlling the battlefield.',
    date: '2024-07-20',
    commander: 'Cmdr. van der Merwe',
    status: 'Completed',
    location: 'Aridian Wastes',
    missionType: 'Domination'
  },
];

// 🪖 Tier 1: Recruits (0–1,500 XP)
export const ranks: Rank[] = [
    { name: 'Civilian', xp: 0, icon: User },
    { name: 'Recruit', xp: 100, icon: Circle },
    { name: 'Cadet', xp: 250, icon: ChevronUp },
    { name: 'Private', xp: 500, icon: ChevronsUp },
    { name: 'Private First Class', xp: 750, icon: Award },
    { name: 'Lance Corporal', xp: 1000, icon: Badge },
    { name: 'Corporal', xp: 1500, icon: ShieldCheck },
// 🪖 Tier 2: Fighters (2,000–7,500 XP)
    { name: 'Sergeant', xp: 2000, icon: GalleryVertical },
    { name: 'Staff Sergeant', xp: 2500, icon: Star },
    { name: 'Gunnery Sgt.', xp: 3000, icon: Rocket },
    { name: 'Warrant Officer', xp: 3500, icon: Shield },
    { name: 'Field Sergeant', xp: 4000, icon: Crown },
    { name: 'Enforcer', xp: 5000, icon: Crosshair },
    { name: 'Elite Trooper', xp: 6000, icon: Skull },
    { name: 'Drill Commander', xp: 7500, icon: UserCog },
// 🦅 Tier 3: Leaders (8,000–20,000 XP)
    { name: 'Lieutenant', xp: 8000, icon: Star },
    { name: 'Captain', xp: 9000, icon: ShieldHalf },
    { name: 'Tactical Captain', xp: 10000, icon: Star },
    { name: 'Battle Planner', xp: 11000, icon: Map },
    { name: 'Major', xp: 12000, icon: Bird },
    { name: 'Executive Officer', xp: 13500, icon: Feather },
    { name: 'War Chief', xp: 15000, icon: Shield },
    { name: 'Commander', xp: 17500, icon: Gem },
    { name: 'General', xp: 20000, icon: Swords },
// 🧠 Tier 4: Legends (25,000–100,000 XP)
    { name: 'Spec Ops', xp: 25000, icon: Crosshair },
    { name: 'Recon Ghost', xp: 30000, icon: Ghost },
    { name: 'Juggernaut', xp: 35000, icon: Gem },
    { name: 'Slayer', xp: 40000, icon: Skull },
    { name: 'Beast', xp: 45000, icon: Bone },
    { name: 'Warlord', xp: 50000, icon: Crown },
    { name: 'Iron Phantom', xp: 60000, icon: Diamond },
    { name: 'Apex', xp: 70000, icon: MountainSnow },
    { name: 'Overwatch', xp: 80000, icon: BrainCircuit },
    { name: 'Executioner', xp: 90000, icon: Swords },
    { name: 'Legend', xp: 100000, icon: Flame }
];

export const players: Player[] = [
    { id: 'alpha123', codename: 'Ghost_07', rank: 'Sergeant', xp: 2150, missionsCompleted: ['op-001', 'op-003'], avatar: 'https://placehold.co/100x100.png' },
    { id: 'bravo456', codename: 'Blaze', rank: 'Private', xp: 450, missionsCompleted: ['op-002'], avatar: 'https://placehold.co/100x100.png' },
    { id: 'charlie789', codename: 'Viper', rank: 'Corporal', xp: 1800, missionsCompleted: ['op-001', 'op-002', 'op-003'], avatar: 'https://placehold.co/100x100.png' },
    { id: 'delta101', codename: 'Doc', rank: 'Private', xp: 750, missionsCompleted: ['op-001', 'op-003'], avatar: 'https://placehold.co/100x100.png' },
    { id: 'echo212', codename: 'Rook', rank: 'Recruit', xp: 150, missionsCompleted: ['op-003'], avatar: 'https://placehold.co/100x100.png' },
    { id: 'foxtrot313', codename: 'Titan', rank: 'Sergeant', xp: 2600, missionsCompleted: ['op-001', 'op-002', 'op-003'], avatar: 'https://placehold.co/100x100.png' }
];
