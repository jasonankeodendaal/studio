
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
    imageUrl: 'https://placehold.co/800x600/2E4053/FFFFFF/?text=Serpent+Strike',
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
    imageUrl: 'https://placehold.co/800x600/4A235A/FFFFFF/?text=Urban+Onslaught',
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
    imageUrl: 'https://placehold.co/800x600/909033/FFFFFF/?text=Desert+Siege',
    details: 'We have located a key enemy command post in the Aridian Wastes. The objective is to lay siege to the outpost, overwhelm their defenses, and capture their commander. The terrain is mostly open sand dunes with sparse cover, favoring long-range combat. Snipers and support gunners will be crucial for controlling the battlefield.',
    date: '2024-07-20',
    commander: 'Cmdr. van der Merwe',
    status: 'Completed',
    location: 'Aridian Wastes',
    registeredPlayers: [
        { id: 'alpha123', rentals: { guns: false, vests: false, gloves: false, bbBullets: false }, paymentStatus: 'Paid', paymentMethod: 'Card', totalFee: 200 },
        { id: 'charlie789', rentals: { guns: false, vests: false, gloves: false, bbBullets: false }, paymentStatus: 'Paid', paymentMethod: 'Cash', totalFee: 200 },
        { id: 'delta101', rentals: { guns: true, vests: false, gloves: false, bbBullets: true }, paymentStatus: 'Unpaid', paymentMethod: 'Unspecified', totalFee: 300 },
        { id: 'echo212', rentals: { guns: false, vests: false, gloves: false, bbBullets: false }, paymentStatus: 'Paid', paymentMethod: 'EFT', totalFee: 200 },
        { id: 'foxtrot313', rentals: { guns: false, vests: false, gloves: false, bbBullets: false }, paymentStatus: 'Paid', paymentMethod: 'Card', totalFee: 200 }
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
        playerCodename: 'Viper',
        xpChange: -10,
        playerId: 'charlie789'
    },
    {
        id: 'log-2',
        missionId: 'op-003',
        type: 'elimination',
        message: 'Eliminated',
        timestamp: new Date(new Date().getTime() - 20 * 60000).toISOString(), // 20 minutes ago
        playerCodename: 'Rook',
        xpChange: -10,
        playerId: 'echo212'
    },
    {
        id: 'log-3',
        missionId: 'op-003',
        type: 'elimination',
        message: 'Eliminated',
        timestamp: new Date(new Date().getTime() - 35 * 60000).toISOString(), // 35 minutes ago
        playerCodename: 'Viper',
        xpChange: -10,
        playerId: 'charlie789'
    }
];

// 🎖️ Airsoft XP Rank & Badge System
export const ranks: Rank[] = [
    // Tier 1: Recruits
    { name: 'Civilian', xp: 0, icon: User },
    { name: 'Recruit', xp: 100, icon: BadgeIcon },
    { name: 'Cadet', xp: 250, icon: ChevronUp },
    { name: 'Private', xp: 500, icon: ChevronsUp },
    { name: 'Private First Class', xp: 750, icon: Award },
    { name: 'Lance Corporal', xp: 1000, icon: ShieldHalf },
    { name: 'Corporal', xp: 1500, icon: ShieldCheck },
    
    // Tier 2: Fighters
    { name: 'Sergeant', xp: 2000, icon: Star },
    { name: 'Staff Sergeant', xp: 2500, icon: Star },
    { name: 'Gunnery Sgt.', xp: 3000, icon: Rocket },
    { name: 'Warrant Officer', xp: 3500, icon: Shield },
    { name: 'Field Sergeant', xp: 4000, icon: Crown },
    { name: 'Enforcer', xp: 5000, icon: Swords },
    { name: 'Elite Trooper', xp: 6000, icon: Skull },
    { name: 'Drill Commander', xp: 7500, icon: UserCog },

    // Tier 3: Leaders
    { name: 'Lieutenant', xp: 8000, icon: Landmark },
    { name: 'Captain', xp: 9000, icon: Shield },
    { name: 'Tactical Captain', xp: 10000, icon: Star },
    { name: 'Battle Planner', xp: 11000, icon: Map },
    { name: 'Major', xp: 12000, icon: Bird },
    { name: 'Executive Officer', xp: 13500, icon: Feather },
    { name: 'War Chief', xp: 15000, icon: Shield },
    { name: 'Commander', xp: 17500, icon: Gem },
    { name: 'General', xp: 20000, icon: Swords },

    // Tier 4: Legends
    { name: 'Spec Ops', xp: 25000, icon: Crosshair },
    { name: 'Recon Ghost', xp: 30000, icon: Ghost },
    { name: 'Juggernaut', xp: 35000, icon: Gem },
    { name: 'Slayer', xp: 40000, icon: Skull },
    { name: 'Beast', xp: 45000, icon: Bone },
    { name: 'Warlord', xp: 50000, icon: Crown },
    { name: 'Iron Phantom', xp: 60000, icon: Bot },
    { name: 'Apex', xp: 70000, icon: MountainSnow },
    { name: 'Overwatch', xp: 80000, icon: Eye },
    { name: 'Executioner', xp: 90000, icon: Hammer },
    { name: 'Legend', xp: 100000, icon: Flame },

    // Tier 5: Mythic Prestige (Conceptual)
    { name: 'Ghost Prestige', xp: 110000, icon: Atom },
    { name: 'Titan Prestige', xp: 125000, icon: Atom },
    { name: 'Bone Collector Prestige', xp: 145000, icon: Atom },
    { name: 'Mastermind Prestige', xp: 170000, icon: Atom },
    { name: 'The Warden Prestige', xp: 200000, icon: Atom },
];


export const players: Player[] = [
    { id: 'alpha123', codename: 'Ghost_07', fullName: 'Alex Mercer', email: 'a.mercer@email.com', phone: '555-0101', age: 28, playerCode: 'GHST-007', rank: 'Sergeant', xp: 2150, missionsCompleted: ['op-001', 'op-003'], avatar: 'https://iili.io/FVlD2v4.png', status: 'active', location: 'Johannesburg, Gauteng', bio: 'CQB specialist with a preference for fast, aggressive play. Always first through the door.', pin: '1234' },
    { id: 'bravo456', codename: 'Blaze', fullName: 'Ben Carter', email: 'b.carter@email.com', phone: '555-0102', age: 24, playerCode: 'BLZE-456', rank: 'Private', xp: 450, missionsCompleted: ['op-002'], avatar: 'https://iili.io/FVlD19s.png', status: 'active', location: 'Pretoria, Gauteng', bio: 'New to the scene but eager to learn. Enjoys support roles and objective play.', pin: '1234' },
    { id: 'charlie789', codename: 'Viper', fullName: 'Chloe Davis', email: 'c.davis@email.com', phone: '555-0103', age: 31, playerCode: 'VIPE-789', rank: 'Corporal', xp: 1800, missionsCompleted: ['op-001', 'op-002', 'op-003'], avatar: 'https://iili.io/FVlD35x.png', status: 'suspended', location: 'Cape Town, Western Cape', bio: 'Designated marksman. Prefers outdoor fields and long-range engagements.', pin: '1234' },
    { id: 'delta101', codename: 'Doc', fullName: 'David Evans', email: 'd.evans@email.com', phone: '555-0104', age: 35, playerCode: 'DOCC-101', rank: 'Private First Class', xp: 750, missionsCompleted: ['op-001', 'op-003'], avatar: 'https://iili.io/FVlDkw2.png', status: 'active', location: 'Durban, KZN', bio: 'Team medic and all-around support. Focuses on keeping the squad in the fight.', pin: '1234' },
    { id: 'echo212', codename: 'Rook', fullName: 'Eve Foster', email: 'e.foster@email.com', phone: '555-0105', age: 22, playerCode: 'ROOK-212', rank: 'Recruit', xp: 150, missionsCompleted: ['op-003'], avatar: 'https://iili.io/FVlDcFv.png', status: 'active', location: 'Johannesburg, Gauteng', bio: 'Just getting started, enjoying learning the ropes.', pin: '1234' },
    { id: 'foxtrot313', codename: 'Titan', fullName: 'Frank Green', email: 'f.green@email.com', phone: '555-0106', age: 29, playerCode: 'TTAN-313', rank: 'Staff Sergeant', xp: 2600, missionsCompleted: ['op-001', 'op-002', 'op-003'], avatar: 'https://iili.io/FVlDu0P.png', status: 'active', location: 'Pretoria, Gauteng', bio: 'LMG operator. Loves laying down suppressive fire and controlling lanes.', pin: '1234' },
    { id: 'golf414', codename: 'Jason Odendaal', fullName: 'Jason Odendaal', email: 'j.odendaal@email.com', phone: '555-0107', age: 26, playerCode: 'ODNL-414', rank: 'Civilian', xp: 0, missionsCompleted: [], avatar: 'https://iili.io/FVlDqgN.png', status: 'active', location: 'Bloemfontein, Free State', bio: 'Ready for the next mission.', pin: '1234' },
    { id: 'hotel515', codename: 'Nightshade', fullName: 'Nora Hill', email: 'n.hill@email.com', phone: '555-0108', age: 27, playerCode: 'NITE-515', rank: 'Civilian', xp: 0, missionsCompleted: [], avatar: 'https://iili.io/FVlDO4b.png', status: 'active', location: 'Port Elizabeth, Eastern Cape', bio: 'Stealth and strategy are my game.', pin: '1234' },
    { id: 'india616', codename: 'Warlock', fullName: 'Ian Jones', email: 'i.jones@email.com', phone: '555-0109', age: 33, playerCode: 'WRLK-616', rank: 'Civilian', xp: 0, missionsCompleted: [], avatar: 'https://iili.io/FVlDPn1.png', status: 'active', location: 'Johannesburg, Gauteng', bio: 'Team player, ready to support.', pin: '1234' }
];
