

import type { Mission, Player, Rank, InventoryItem } from './types';
import type { MissionLogEvent } from '@/components/admin/mission/mission-log';
import { inventory as mockInventory } from './inventory-data';
import { 
    R1_Badge, R2_Badge, R3_Badge, R4_Badge, R5_Badge, R6_Badge,
    R7_Badge, R8_Badge, R9_Badge, R10_Badge,
    R11_Badge, R12_Badge, R13_Badge,
    R14_Badge, R15_Badge, R16_Badge, R17_Badge,
    R18_Badge, R19_Badge, R20_Badge, R21_Badge, R22_Badge, R23_Badge, R24_Badge,
    R25_Badge, R26_Badge, R27_Badge, R28_Badge, R29_Badge, R30_Badge, R31_Badge,
    R32_Badge, R33_Badge, R34_Badge, R35_Badge, R36_Badge, R37_Badge, R38_Badge,
    R39_Badge, R40_Badge
} from '@/components/cs-rank-badge';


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
    { name: 'Civilian', xp: 0, icon: R1_Badge },
    { name: 'Recruit', xp: 250, icon: R2_Badge },
    { name: 'Cadet', xp: 500, icon: R3_Badge },
    { name: 'Private', xp: 750, icon: R4_Badge },
    { name: 'Private First Class', xp: 1000, icon: R5_Badge },
    { name: 'Lance Corporal', xp: 1250, icon: R6_Badge },
    { name: 'Corporal', xp: 1500, icon: R7_Badge },
    
    // TIER 2: FIGHTERS (2,000 - 7,500 XP)
    { name: 'Sergeant', xp: 2000, icon: R8_Badge },
    { name: 'Staff Sergeant', xp: 2500, icon: R9_Badge },
    { name: 'Gunnery Sgt.', xp: 3000, icon: R10_Badge },
    { name: 'Field Sergeant', xp: 4000, icon: R11_Badge },
    { name: 'Enforcer', xp: 5000, icon: R12_Badge },
    { name: 'Elite Trooper', xp: 6000, icon: R13_Badge },
    { name: 'Drill Commander', xp: 7500, icon: R14_Badge },

    // TIER 3: LEADERS (8,000 - 20,000 XP)
    { name: 'Warrant Officer', xp: 8000, icon: R15_Badge },
    { name: 'Lieutenant', xp: 9000, icon: R16_Badge },
    { name: 'Captain', xp: 10000, icon: R17_Badge },
    { name: 'Tactical Captain', xp: 12000, icon: R18_Badge },
    { name: 'Battle Planner', xp: 14000, icon: R19_Badge },
    { name: 'Major', xp: 16000, icon: R20_Badge },
    { name: 'Executive Officer', xp: 18000, icon: R21_Badge },
    { name: 'War Chief', xp: 20000, icon: R22_Badge },
    
    // TIER 4: LEGENDS (25,000 - 100,000 XP)
    { name: 'Commander', xp: 25000, icon: R23_Badge },
    { name: 'General', xp: 30000, icon: R24_Badge },
    { name: 'Spec Ops', xp: 35000, icon: R25_Badge },
    { name: 'Recon Ghost', xp: 40000, icon: R26_Badge },
    { name: 'Juggernaut', xp: 50000, icon: R27_Badge },
    { name: 'Slayer', xp: 60000, icon: R28_Badge },
    { name: 'Beast', xp: 70000, icon: R29_Badge },
    { name: 'Warlord', xp: 80000, icon: R30_Badge },
    { name: 'Iron Phantom', xp: 90000, icon: R31_Badge },
    { name: 'Apex', xp: 100000, icon: R32_Badge },

    // TIER 5: MYTHIC PRESTIGE (110,000+ XP)
    { name: 'Overwatch', xp: 110000, icon: R33_Badge },
    { name: 'Executioner', xp: 120000, icon: R34_Badge },
    { name: 'Legend', xp: 130000, icon: R35_Badge },
    { name: 'Ghost Prestige', xp: 150000, icon: R36_Badge },
    { name: 'Titan Prestige', xp: 175000, icon: R37_Badge },
    { name: 'Bone Collector', xp: 200000, icon: R38_Badge },
    { name: 'Mastermind', xp: 250000, icon: R39_Badge },
    { name: 'The Warden', xp: 300000, icon: R40_Badge },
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

export const inventory: Omit<InventoryItem, 'id'>[] = mockInventory;
