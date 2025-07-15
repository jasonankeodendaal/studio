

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
import type { Mission, Player, Rank, InventoryItem } from './types';
import type { MissionLogEvent } from '@/components/admin/mission/mission-log';
import { 
    R1_Civilian, R2_Recruit, R3_Cadet, R4_Private, R5_PrivateFirstClass, R6_LanceCorporal, R7_Corporal,
    R8_Sergeant, R9_StaffSergeant, R10_GunnerySgt, R11_FieldSergeant, R12_Enforcer, R13_EliteTrooper, R14_DrillCommander,
    R15_WarrantOfficer, R16_Lieutenant, R17_Captain, R18_TacticalCaptain, R19_BattlePlanner, R20_Major, R21_ExecutiveOfficer, R22_WarChief,
    R23_Commander, R24_General, R25_SpecOps, R26_ReconGhost, R27_Juggernaut, R28_Slayer, R29_Beast, R30_Warlord, R31_IronPhantom, R32_Apex,
    R33_Overwatch, R34_Executioner, R35_Legend, R36_GhostPrestige, R37_TitanPrestige, R38_BoneCollector, R39_Mastermind, R40_TheWarden
} from '@/components/rank-badge';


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

export const ranks: Rank[] = [
    // TIER 1: RECRUITS (0 - 1,500 XP)
    { name: 'Civilian', xp: 0, icon: R1_Civilian },
    { name: 'Recruit', xp: 250, icon: R2_Recruit },
    { name: 'Cadet', xp: 500, icon: R3_Cadet },
    { name: 'Private', xp: 750, icon: R4_Private },
    { name: 'Private First Class', xp: 1000, icon: R5_PrivateFirstClass },
    { name: 'Lance Corporal', xp: 1250, icon: R6_LanceCorporal },
    { name: 'Corporal', xp: 1500, icon: R7_Corporal },
    
    // TIER 2: FIGHTERS (2,000 - 7,500 XP)
    { name: 'Sergeant', xp: 2000, icon: R8_Sergeant },
    { name: 'Staff Sergeant', xp: 2500, icon: R9_StaffSergeant },
    { name: 'Gunnery Sgt.', xp: 3000, icon: R10_GunnerySgt },
    { name: 'Field Sergeant', xp: 4000, icon: R11_FieldSergeant },
    { name: 'Enforcer', xp: 5000, icon: R12_Enforcer },
    { name: 'Elite Trooper', xp: 6000, icon: R13_EliteTrooper },
    { name: 'Drill Commander', xp: 7500, icon: R14_DrillCommander },

    // TIER 3: LEADERS (8,000 - 20,000 XP)
    { name: 'Warrant Officer', xp: 8000, icon: R15_WarrantOfficer },
    { name: 'Lieutenant', xp: 9000, icon: R16_Lieutenant },
    { name: 'Captain', xp: 10000, icon: R17_Captain },
    { name: 'Tactical Captain', xp: 12000, icon: R18_TacticalCaptain },
    { name: 'Battle Planner', xp: 14000, icon: R19_BattlePlanner },
    { name: 'Major', xp: 16000, icon: R20_Major },
    { name: 'Executive Officer', xp: 18000, icon: R21_ExecutiveOfficer },
    { name: 'War Chief', xp: 20000, icon: R22_WarChief },
    
    // TIER 4: LEGENDS (25,000 - 100,000 XP)
    { name: 'Commander', xp: 25000, icon: R23_Commander },
    { name: 'General', xp: 30000, icon: R24_General },
    { name: 'Spec Ops', xp: 35000, icon: R25_SpecOps },
    { name: 'Recon Ghost', xp: 40000, icon: R26_ReconGhost },
    { name: 'Juggernaut', xp: 50000, icon: R27_Juggernaut },
    { name: 'Slayer', xp: 60000, icon: R28_Slayer },
    { name: 'Beast', xp: 70000, icon: R29_Beast },
    { name: 'Warlord', xp: 80000, icon: R30_Warlord },
    { name: 'Iron Phantom', xp: 90000, icon: R31_IronPhantom },
    { name: 'Apex', xp: 100000, icon: R32_Apex },

    // TIER 5: MYTHIC PRESTIGE (110,000+ XP)
    { name: 'Overwatch', xp: 110000, icon: R33_Overwatch },
    { name: 'Executioner', xp: 120000, icon: R34_Executioner },
    { name: 'Legend', xp: 130000, icon: R35_Legend },
    { name: 'Ghost Prestige', xp: 150000, icon: R36_GhostPrestige },
    { name: 'Titan Prestige', xp: 175000, icon: R37_TitanPrestige },
    { name: 'Bone Collector Prestige', xp: 200000, icon: R38_BoneCollector },
    { name: 'Mastermind Prestige', xp: 250000, icon: R39_Mastermind },
    { name: 'The Warden Prestige', xp: 300000, icon: R40_TheWarden },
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

export const inventory: Omit<InventoryItem, 'id'>[] = [
    {
        category: "Weapons",
        name: "CM16 Raider AEG",
        quantity_total: 10,
        quantity_available: 6,
        quantity_checked_out: 2,
        quantity_damaged: 2,
        rental: true,
        condition: "Good",
        status: "Available",
        notes: "Last serviced June 2025. Stock #2 has a wobbly handguard.",
        serial_number: "CM16-0102",
        image_url: "https://iili.io/Jc9P2uV.png",
        low_stock: false
    },
    {
        category: "Protective Gear",
        name: "Valken MI-7 Goggles",
        quantity_total: 20,
        quantity_available: 15,
        quantity_checked_out: 5,
        quantity_damaged: 0,
        rental: true,
        condition: "New",
        status: "Available",
        notes: "New shipment received.",
        image_url: "https://iili.io/Jc9P2uV.png",
        low_stock: false
    },
    {
        category: "Consumables",
        name: "0.25g Bio BBs (Bag)",
        quantity_total: 50,
        quantity_available: 30,
        quantity_checked_out: 20,
        quantity_damaged: 0,
        rental: false,
        condition: "New",
        status: "Available",
        notes: "Reorder when stock hits 10 bags.",
        low_stock: false
    },
    {
        category: "Accessories",
        name: "Baofeng UV-5R Radio",
        quantity_total: 8,
        quantity_available: 7,
        quantity_checked_out: 0,
        quantity_damaged: 1,
        rental: true,
        condition: "Fair",
        status: "Maintenance",
        notes: "Radio #5 has a broken antenna, needs repair.",
        serial_number: "BF-UV5R-007",
        image_url: "https://iili.io/Jc9P2uV.png",
        low_stock: true
    }
];
