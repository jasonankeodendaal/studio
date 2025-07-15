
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
    Badge as BadgeIcon,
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
    Diamond,
    Wrench,
    Binary,
    Eye,
    Landmark,
    Hammer,
    Bot,
    Atom
} from 'lucide-react';
import type { Mission, Player, Rank } from './types';
import type { MissionLogEvent } from '@/components/admin/mission/mission-log';
import { RankBadge, RecruitBadge, PrivateFirstClassBadge, CorporalBadge, SergeantBadge, WarrantOfficerBadge, CommanderBadge, SpecOpsBadge, LegendBadge, TitanPrestigeBadge } from '@/components/rank-badge';


export const missions: Mission[] = [
  {
    id: 'op-001',
    name: 'Operation Serpent Strike',
    theme: 'Jungle Infiltration',
    gear: ['Mid-range AEGs, sidearms'],
    gearRentals: { 
      guns: { available: true, price: 150 }, 
      vests: { available: true, price: 100 }, 
      gloves: { available: false }, 
      bbBullets: { available: true, price: 80 } 
    },
    gameFee: 250,
    deathPenalty: 20,
    imageUrl: 'https://iili.io/FVlDOJj.png',
    details: 'Intel suggests enemy forces are transporting a high-value asset through the Blackwood Forest. Your objective is to intercept the convoy, secure the asset, and extract it to the designated safe zone. The forest is dense with thick underbrush, providing ample cover but limiting long-range visibility. Expect close to mid-range engagements.',
    date: '2024-08-15',
    commander: 'Cmdr. van der Merwe',
    status: 'Upcoming',
    location: 'Blackwood Forest',
    missionType: 'VIP Escort',
    registeredPlayers: []
  },
  {
    id: 'op-002',
    name: 'Urban Onslaught',
    theme: 'Urban Raid',
    gear: ['SMGs, shotguns, pistols'],
    gearRentals: { 
      guns: { available: true, price: 120 }, 
      vests: { available: true, price: 90 }, 
      gloves: { available: true, price: 50 }, 
      bbBullets: { available: true, price: 80 } 
    },
    gameFee: 300,
    deathPenalty: 15,
    imageUrl: 'https://iili.io/FVlDMmb.png',
    details: 'A critical data server is located in an abandoned industrial complex. Your squad must infiltrate the facility, retrieve the data from the main server, and fend off enemy forces attempting to do the same. The environment is a maze of tight corridors, rooms, and multi-level structures. Team coordination and room-clearing skills are paramount.',
    date: '2024-09-01',
    commander: 'Cmdr. van der Merwe',
    status: 'Upcoming',
    location: 'Delta Industrial Park',
    missionType: 'Search & Destroy',
    registeredPlayers: []
  },
  {
    id: 'op-003',
    name: 'Desert Siege',
    theme: 'Fallout Zone',
    gear: ['DMRs, LMGs, sniper rifles'],
    gearRentals: { 
      guns: { available: false }, 
      vests: { available: false }, 
      gloves: { available: false }, 
      bbBullets: { available: true, price: 100 } 
    },
    gameFee: 200,
    deathPenalty: 10,
    imageUrl: 'https://iili.io/FVlD1Xn.png',
    details: 'We have located a key enemy command post in the Aridian Wastes. The objective is to lay siege to the outpost, overwhelm their defenses, and capture their commander. The terrain is mostly open sand dunes with sparse cover, favoring long-range combat. Snipers and support gunners will be crucial for controlling the battlefield.',
    date: '2024-07-20',
    commander: 'Cmdr. van der Merwe',
    status: 'Completed',
    registeredPlayers: [
        { id: 'alpha123', rentals: { guns: false, vests: false, gloves: false, bbBullets: false }, paymentStatus: 'Paid', paymentMethod: 'Card', totalFee: 200 }
    ]
  },
];

// Mock log for the completed mission 'op-003'
export const missionLog: MissionLogEvent[] = [
    {
        id: 'log-1',
        missionId: 'op-003',
        type: 'elimination',
        message: 'Eliminated',
        timestamp: new Date(new Date().getTime() - 10 * 60000).toISOString(), // 10 minutes ago
        playerCodename: 'Vlermuis101',
        xpChange: -10,
        playerId: 'bravo456'
    },
    {
        id: 'log-2',
        missionId: 'op-003',
        type: 'achievement',
        message: 'Objective captured',
        timestamp: new Date(new Date().getTime() - 20 * 60000).toISOString(), // 20 minutes ago
        playerCodename: 'gingerbrat',
        xpChange: 100,
        playerId: 'alpha123'
    },
    {
        id: 'log-3',
        missionId: 'op-003',
        type: 'elimination',
        message: 'Eliminated',
        timestamp: new Date(new Date().getTime() - 35 * 60000).toISOString(), // 35 minutes ago
        playerCodename: 'Vlermuis101',
        xpChange: -10,
        playerId: 'bravo456'
    }
];

// 🎖️ Airsoft XP Rank & Badge System
export const ranks: Rank[] = [
    { name: 'Recruit', xp: 0, icon: RecruitBadge },
    { name: 'Private', xp: 500, icon: PrivateFirstClassBadge },
    { name: 'Corporal', xp: 1200, icon: CorporalBadge },
    { name: 'Sergeant', xp: 2000, icon: SergeantBadge },
    { name: 'Specialist', xp: 3500, icon: WarrantOfficerBadge },
    { name: 'Lieutenant', xp: 5000, icon: CommanderBadge },
    { name: 'Captain', xp: 7500, icon: SpecOpsBadge },
    { name: 'Major', xp: 10000, icon: SpecOpsBadge },
    { name: 'Commander', xp: 15000, icon: LegendBadge },
    { name: 'Tactical General', xp: 20000, icon: TitanPrestigeBadge },
];


export const players: Player[] = [
    { 
        id: 'alpha123', 
        codename: 'gingerbrat', 
        fullName: 'Anke Odendaal', 
        email: 'anke@gmail.com', 
        phone: '013 200 5814', 
        age: 24, 
        playerCode: 'GNGR-278', 
        rank: 'Recruit', 
        xp: 120, 
        missionsCompleted: ['op-003'], 
        avatar: 'https://iili.io/FVlD35x.png', 
        status: 'active', 
        location: 'Mokopane, Limpopo', 
        bio: 'I love airsoft so much – it’s fun!', 
        pin: '1234' 
    },
    { 
        id: 'bravo456', 
        codename: 'Vlermuis101', 
        fullName: 'Jason Odendaal', 
        email: 'jason@gmail.com', 
        phone: '082 123 4567', 
        age: 28, 
        playerCode: 'VLMS-101', 
        rank: 'Corporal', 
        xp: 1850, 
        missionsCompleted: ['op-003'], 
        avatar: 'https://iili.io/FVlD2v4.png', 
        status: 'active', 
        location: 'Polokwane, Limpopo', 
        bio: "Airsoft isn't just a game, it's a mindset. Stealth. Precision. Strike like a bat in the dark.", 
        pin: '9876' 
    },
];
