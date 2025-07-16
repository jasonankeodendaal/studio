

import type { Mission, Player, Rank, InventoryItem } from './types';
import type { MissionLogEvent } from '@/components/admin/mission/mission-log';
import { inventory as mockInventory } from './inventory-data';

const newRankStyles = [
  { "id": 0, "name": "Rookie I", "style": { "emblem": "rookie", "palette": { "frame": [ "#a16207", "#f59e0b" ], "plate": [ "#282828", "#1e293b" ], "emblem": [ "#eab308", "#fde047" ], "accent": "#fde047", "sawtooth": "#424242" } }, "division": 1 },
  { "id": 1, "name": "Rookie II", "style": { "emblem": "rookie", "palette": { "frame": [ "#a16207", "#f59e0b" ], "plate": [ "#282828", "#1e293b" ], "emblem": [ "#eab308", "#fde047" ], "accent": "#fde047", "sawtooth": "#424242" } }, "division": 2 },
  { "id": 2, "name": "Rookie III", "style": { "emblem": "rookie", "palette": { "frame": [ "#a16207", "#f59e0b" ], "plate": [ "#282828", "#1e293b" ], "emblem": [ "#eab308", "#fde047" ], "accent": "#fde047", "sawtooth": "#424242" } }, "division": 3 },
  { "id": 3, "name": "Rookie IV", "style": { "emblem": "rookie", "palette": { "frame": [ "#a16207", "#f59e0b" ], "plate": [ "#282828", "#1e293b" ], "emblem": [ "#eab308", "#fde047" ], "accent": "#fde047", "sawtooth": "#424242" } }, "division": 4 },
  { "id": 4, "name": "Rookie V", "style": { "emblem": "rookie", "palette": { "frame": [ "#a16207", "#f59e0b" ], "plate": [ "#282828", "#1e293b" ], "emblem": [ "#eab308", "#fde047" ], "accent": "#fde047", "sawtooth": "#424242" } }, "division": 5 },
  { "id": 5, "name": "Veteran I", "style": { "emblem": "veteran", "palette": { "frame": [ "#6b7280", "#d1d5db" ], "plate": [ "#282828", "#1e293b" ], "emblem": [ "#9ca3af", "#e5e7eb" ], "accent": "#e5e7eb", "sawtooth": "#4b5563" } }, "division": 1 },
  { "id": 6, "name": "Veteran II", "style": { "emblem": "veteran", "palette": { "frame": [ "#6b7280", "#d1d5db" ], "plate": [ "#282828", "#1e293b" ], "emblem": [ "#9ca3af", "#e5e7eb" ], "accent": "#e5e7eb", "sawtooth": "#4b5563" } }, "division": 2 },
  { "id": 7, "name": "Veteran III", "style": { "emblem": "veteran", "palette": { "frame": [ "#6b7280", "#d1d5db" ], "plate": [ "#282828", "#1e293b" ], "emblem": [ "#9ca3af", "#e5e7eb" ], "accent": "#e5e7eb", "sawtooth": "#4b5563" } }, "division": 3 },
  { "id": 8, "name": "Veteran IV", "style": { "emblem": "veteran", "palette": { "frame": [ "#6b7280", "#d1d5db" ], "plate": [ "#282828", "#1e293b" ], "emblem": [ "#9ca3af", "#e5e7eb" ], "accent": "#e5e7eb", "sawtooth": "#4b5563" } }, "division": 4 },
  { "id": 9, "name": "Veteran V", "style": { "emblem": "veteran", "palette": { "frame": [ "#6b7280", "#d1d5db" ], "plate": [ "#282828", "#1e293b" ], "emblem": [ "#9ca3af", "#e5e7eb" ], "accent": "#e5e7eb", "sawtooth": "#4b5563" } }, "division": 5 },
  { "id": 10, "name": "Elite I", "style": { "emblem": "elite", "palette": { "frame": [ "#047857", "#34d399" ], "plate": [ "#282828", "#1e293b" ], "emblem": [ "#10b981", "#6ee7b7" ], "accent": "#6ee7b7", "sawtooth": "#166534" } }, "division": 1 },
  { "id": 11, "name": "Elite II", "style": { "emblem": "elite", "palette": { "frame": [ "#047857", "#34d399" ], "plate": [ "#282828", "#1e293b" ], "emblem": [ "#10b981", "#6ee7b7" ], "accent": "#6ee7b7", "sawtooth": "#166534" } }, "division": 2 },
  { "id": 12, "name": "Elite III", "style": { "emblem": "elite", "palette": { "frame": [ "#047857", "#34d399" ], "plate": [ "#282828", "#1e293b" ], "emblem": [ "#10b981", "#6ee7b7" ], "accent": "#6ee7b7", "sawtooth": "#166534" } }, "division": 3 },
  { "id": 13, "name": "Elite IV", "style": { "emblem": "elite", "palette": { "frame": [ "#047857", "#34d399" ], "plate": [ "#282828", "#1e293b" ], "emblem": [ "#10b981", "#6ee7b7" ], "accent": "#6ee7b7", "sawtooth": "#166534" } }, "division": 4 },
  { "id": 14, "name": "Elite V", "style": { "emblem": "elite", "palette": { "frame": [ "#047857", "#34d399" ], "plate": [ "#282828", "#1e293b" ], "emblem": [ "#10b981", "#6ee7b7" ], "accent": "#6ee7b7", "sawtooth": "#166534" } }, "division": 5 },
  { "id": 15, "name": "Pro I", "style": { "emblem": "pro", "palette": { "frame": [ "#0e7490", "#22d3ee" ], "plate": [ "#282828", "#1e293b" ], "emblem": [ "#06b6d4", "#67e8f9" ], "accent": "#67e8f9", "sawtooth": "#164e63" } }, "division": 1 },
  { "id": 16, "name": "Pro II", "style": { "emblem": "pro", "palette": { "frame": [ "#0e7490", "#22d3ee" ], "plate": [ "#282828", "#1e293b" ], "emblem": [ "#06b6d4", "#67e8f9" ], "accent": "#67e8f9", "sawtooth": "#164e63" } }, "division": 2 },
  { "id": 17, "name": "Pro III", "style": { "emblem": "pro", "palette": { "frame": [ "#0e7490", "#22d3ee" ], "plate": [ "#282828", "#1e293b" ], "emblem": [ "#06b6d4", "#67e8f9" ], "accent": "#67e8f9", "sawtooth": "#164e63" } }, "division": 3 },
  { "id": 18, "name": "Pro IV", "style": { "emblem": "pro", "palette": { "frame": [ "#0e7490", "#22d3ee" ], "plate": [ "#282828", "#1e293b" ], "emblem": [ "#06b6d4", "#67e8f9" ], "accent": "#67e8f9", "sawtooth": "#164e63" } }, "division": 4 },
  { "id": 19, "name": "Pro V", "style": { "emblem": "pro", "palette": { "frame": [ "#0e7490", "#22d3ee" ], "plate": [ "#282828", "#1e293b" ], "emblem": [ "#06b6d4", "#67e8f9" ], "accent": "#67e8f9", "sawtooth": "#164e63" } }, "division": 5 },
  { "id": 20, "name": "Master I", "style": { "emblem": "master", "palette": { "frame": [ "#7e22ce", "#c084fc" ], "plate": [ "#282828", "#1e293b" ], "emblem": [ "#a855f7", "#d8b4fe" ], "accent": "#d8b4fe", "sawtooth": "#581c87" } }, "division": 1 },
  { "id": 21, "name": "Master II", "style": { "emblem": "master", "palette": { "frame": [ "#7e22ce", "#c084fc" ], "plate": [ "#282828", "#1e293b" ], "emblem": [ "#a855f7", "#d8b4fe" ], "accent": "#d8b4fe", "sawtooth": "#581c87" } }, "division": 2 },
  { "id": 22, "name": "Master III", "style": { "emblem": "master", "palette": { "frame": [ "#7e22ce", "#c084fc" ], "plate": [ "#282828", "#1e293b" ], "emblem": [ "#a855f7", "#d8b4fe" ], "accent": "#d8b4fe", "sawtooth": "#581c87" } }, "division": 3 },
  { "id": 23, "name": "Master IV", "style": { "emblem": "master", "palette": { "frame": [ "#7e22ce", "#c084fc" ], "plate": [ "#282828", "#1e293b" ], "emblem": [ "#a855f7", "#d8b4fe" ], "accent": "#d8b4fe", "sawtooth": "#581c87" } }, "division": 4 },
  { "id": 24, "name": "Master V", "style": { "emblem": "master", "palette": { "frame": [ "#7e22ce", "#c084fc" ], "plate": [ "#282828", "#1e293b" ], "emblem": [ "#a855f7", "#d8b4fe" ], "accent": "#d8b4fe", "sawtooth": "#581c87" } }, "division": 5 },
  { "id": 25, "name": "Grand Master I", "style": { "emblem": "grandMaster", "palette": { "frame": [ "#be185d", "#f472b6" ], "plate": [ "#282828", "#1e293b" ], "emblem": [ "#ec4899", "#f9a8d4" ], "accent": "#f9a8d4", "sawtooth": "#831843" } }, "division": 1 },
  { "id": 26, "name": "Grand Master II", "style": { "emblem": "grandMaster", "palette": { "frame": [ "#be185d", "#f472b6" ], "plate": [ "#282828", "#1e293b" ], "emblem": [ "#ec4899", "#f9a8d4" ], "accent": "#f9a8d4", "sawtooth": "#831843" } }, "division": 2 },
  { "id": 27, "name": "Grand Master III", "style": { "emblem": "grandMaster", "palette": { "frame": [ "#be185d", "#f472b6" ], "plate": [ "#282828", "#1e293b" ], "emblem": [ "#ec4899", "#f9a8d4" ], "accent": "#f9a8d4", "sawtooth": "#831843" } }, "division": 3 },
  { "id": 28, "name": "Grand Master IV", "style": { "emblem": "grandMaster", "palette": { "frame": [ "#be185d", "#f472b6" ], "plate": [ "#282828", "#1e293b" ], "emblem": [ "#ec4899", "#f9a8d4" ], "accent": "#f9a8d4", "sawtooth": "#831843" } }, "division": 4 },
  { "id": 29, "name": "Grand Master V", "style": { "emblem": "grandMaster", "palette": { "frame": [ "#be185d", "#f472b6" ], "plate": [ "#282828", "#1e293b" ], "emblem": [ "#ec4899", "#f9a8d4" ], "accent": "#f9a8d4", "sawtooth": "#831843" } }, "division": 5 },
  { "id": 30, "name": "Legendary I", "style": { "emblem": "legendary", "palette": { "frame": [ "#b91c1c", "#ef4444" ], "plate": [ "#4d2c2c", "#1e293b" ], "emblem": [ "#dc2626", "#f87171" ], "accent": "#f87171", "sawtooth": "#7f1d1d" } }, "division": 1 },
  { "id": 31, "name": "Legendary II", "style": { "emblem": "legendary", "palette": { "frame": [ "#b91c1c", "#ef4444" ], "plate": [ "#4d2c2c", "#1e293b" ], "emblem": [ "#dc2626", "#f87171" ], "accent": "#f87171", "sawtooth": "#7f1d1d" } }, "division": 2 },
  { "id": 32, "name": "Legendary III", "style": { "emblem": "legendary", "palette": { "frame": [ "#b91c1c", "#ef4444" ], "plate": [ "#4d2c2c", "#1e293b" ], "emblem": [ "#dc2626", "#f87171" ], "accent": "#f87171", "sawtooth": "#7f1d1d" } }, "division": 3 },
  { "id": 33, "name": "Legendary IV", "style": { "emblem": "legendary", "palette": { "frame": [ "#b91c1c", "#ef4444" ], "plate": [ "#4d2c2c", "#1e293b" ], "emblem": [ "#dc2626", "#f87171" ], "accent": "#f87171", "sawtooth": "#7f1d1d" } }, "division": 4 },
  { "id": 34, "name": "Legendary V", "style": { "emblem": "legendary", "palette": { "frame": [ "#b91c1c", "#ef4444" ], "plate": [ "#4d2c2c", "#1e293b" ], "emblem": [ "#dc2626", "#f87171" ], "accent": "#f87171", "sawtooth": "#7f1d1d" } }, "division": 5 },
  { "id": 35, "name": "Mythic I", "style": { "emblem": "mythic", "palette": { "frame": [ "#065f46", "#6ee7b7" ], "plate": [ "#282828", "#1e293b" ], "emblem": [ "#059669", "#10b981" ], "accent": "#a7f3d0", "sawtooth": "#064e3b" } }, "division": 1 },
  { "id": 36, "name": "Mythic II", "style": { "emblem": "mythic", "palette": { "frame": [ "#065f46", "#6ee7b7" ], "plate": [ "#282828", "#1e293b" ], "emblem": [ "#059669", "#10b981" ], "accent": "#a7f3d0", "sawtooth": "#064e3b" } }, "division": 2 },
  { "id": 37, "name": "Mythic III", "style": { "emblem": "mythic", "palette": { "frame": [ "#065f46", "#6ee7b7" ], "plate": [ "#282828", "#1e293b" ], "emblem": [ "#059669", "#10b981" ], "accent": "#a7f3d0", "sawtooth": "#064e3b" } }, "division": 3 },
  { "id": 38, "name": "Mythic IV", "style": { "emblem": "mythic", "palette": { "frame": [ "#065f46", "#6ee7b7" ], "plate": [ "#282828", "#1e293b" ], "emblem": [ "#059669", "#10b981" ], "accent": "#a7f3d0", "sawtooth": "#064e3b" } }, "division": 4 },
  { "id": 39, "name": "Mythic V", "style": { "emblem": "mythic", "palette": { "frame": [ "#065f46", "#6ee7b7" ], "plate": [ "#282828", "#1e293b" ], "emblem": [ "#059669", "#10b981" ], "accent": "#a7f3d0", "sawtooth": "#064e3b" } }, "division": 5 },
];


export const missions: Mission[] = [
  {
    id: 'op-001',
    name: 'Operation Serpent Strike',
    theme: 'Jungle Infiltration',
    gear: ['Mid-range AEGs, sidearms'],
    availableRentals: [],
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
    availableRentals: [],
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
    availableRentals: [],
    gameFee: 200,
    deathPenalty: 10,
    imageUrl: 'https://iili.io/FVlD1Xn.png',
    details: 'We have located a key enemy command post in the Aridian Wastes. The objective is to lay siege to the outpost, overwhelm their defenses, and capture their commander. The terrain is mostly open sand dunes with sparse cover, favoring long-range combat. Snipers and support gunners will be crucial for controlling the battlefield.',
    date: '2024-07-20',
    commander: 'Cmdr. van der Merwe',
    status: 'Completed',
    registeredPlayers: [
        { id: 'alpha123', rentals: [], paymentStatus: 'Paid', paymentMethod: 'Card', totalFee: 200 }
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
    { name: 'Civilian', xp: 0, style: newRankStyles[0].style, tier: 'Rookie' },
    { name: 'Recruit', xp: 250, style: newRankStyles[1].style, tier: 'Rookie' },
    { name: 'Cadet', xp: 500, style: newRankStyles[2].style, tier: 'Rookie' },
    { name: 'Private', xp: 750, style: newRankStyles[3].style, tier: 'Rookie' },
    { name: 'Private First Class', xp: 1000, style: newRankStyles[4].style, tier: 'Rookie' },
    { name: 'Lance Corporal', xp: 1250, style: newRankStyles[5].style, tier: 'Rookie' },
    { name: 'Corporal', xp: 1500, style: newRankStyles[6].style, tier: 'Veteran' },
    
    // TIER 2: FIGHTERS (2,000 - 7,500 XP)
    { name: 'Sergeant', xp: 2000, style: newRankStyles[7].style, tier: 'Veteran' },
    { name: 'Staff Sergeant', xp: 2500, style: newRankStyles[8].style, tier: 'Veteran' },
    { name: 'Gunnery Sgt.', xp: 3000, style: newRankStyles[9].style, tier: 'Veteran' },
    { name: 'Field Sergeant', xp: 4000, style: newRankStyles[10].style, tier: 'Elite' },
    { name: 'Enforcer', xp: 5000, style: newRankStyles[11].style, tier: 'Elite' },
    { name: 'Elite Trooper', xp: 6000, style: newRankStyles[12].style, tier: 'Elite' },
    { name: 'Drill Commander', xp: 7500, style: newRankStyles[13].style, tier: 'Elite' },

    // TIER 3: LEADERS (8,000 - 20,000 XP)
    { name: 'Warrant Officer', xp: 8000, style: newRankStyles[14].style, tier: 'Elite' },
    { name: 'Lieutenant', xp: 9000, style: newRankStyles[15].style, tier: 'Pro' },
    { name: 'Captain', xp: 10000, style: newRankStyles[16].style, tier: 'Pro' },
    { name: 'Tactical Captain', xp: 12000, style: newRankStyles[17].style, tier: 'Pro' },
    { name: 'Battle Planner', xp: 14000, style: newRankStyles[18].style, tier: 'Pro' },
    { name: 'Major', xp: 16000, style: newRankStyles[19].style, tier: 'Pro' },
    { name: 'Executive Officer', xp: 18000, style: newRankStyles[20].style, tier: 'Master' },
    { name: 'War Chief', xp: 20000, style: newRankStyles[21].style, tier: 'Master' },
    
    // TIER 4: LEGENDS (25,000 - 100,000 XP)
    { name: 'Commander', xp: 25000, style: newRankStyles[22].style, tier: 'Master' },
    { name: 'General', xp: 30000, style: newRankStyles[23].style, tier: 'Master' },
    { name: 'Spec Ops', xp: 35000, style: newRankStyles[24].style, tier: 'Master' },
    { name: 'Recon Ghost', xp: 40000, style: newRankStyles[25].style, tier: 'Grand Master' },
    { name: 'Juggernaut', xp: 50000, style: newRankStyles[26].style, tier: 'Grand Master' },
    { name: 'Slayer', xp: 60000, style: newRankStyles[27].style, tier: 'Grand Master' },
    { name: 'Beast', xp: 70000, style: newRankStyles[28].style, tier: 'Grand Master' },
    { name: 'Warlord', xp: 80000, style: newRankStyles[29].style, tier: 'Grand Master' },
    { name: 'Iron Phantom', xp: 90000, style: newRankStyles[30].style, tier: 'Legendary' },
    { name: 'Apex', xp: 100000, style: newRankStyles[31].style, tier: 'Legendary' },

    // TIER 5: MYTHIC PRESTIGE (110,000+ XP)
    { name: 'Overwatch', xp: 110000, style: newRankStyles[32].style, tier: 'Legendary' },
    { name: 'Executioner', xp: 120000, style: newRankStyles[33].style, tier: 'Legendary' },
    { name: 'Legend', xp: 130000, style: newRankStyles[34].style, tier: 'Legendary' },
    { name: 'Ghost Prestige', xp: 150000, style: newRankStyles[35].style, tier: 'Mythic' },
    { name: 'Titan Prestige', xp: 175000, style: newRankStyles[36].style, tier: 'Mythic' },
    { name: 'Bone Collector', xp: 200000, style: newRankStyles[37].style, tier: 'Mythic' },
    { name: 'Mastermind', xp: 250000, style: newRankStyles[38].style, tier: 'Mythic' },
    { name: 'The Warden', xp: 300000, style: newRankStyles[39].style, tier: 'Mythic' },
];

export const tiers = [
    { name: "Rookie", ranks: ranks.slice(0, 6) },
    { name: "Veteran", ranks: ranks.slice(6, 10) },
    { name: "Elite", ranks: ranks.slice(10, 15) },
    { name: "Pro", ranks: ranks.slice(15, 20) },
    { name: "Master", ranks: ranks.slice(20, 25) },
    { name: "Grand Master", ranks: ranks.slice(25, 30) },
    { name: "Legendary", ranks: ranks.slice(30, 35) },
    { name: "Mythic", ranks: ranks.slice(35, 40) }
].map(tier => {
    const representativeRankName = tier.ranks[Math.floor(tier.ranks.length / 2)].name;
    return {
        ...tier,
        representativeRank: ranks.find(r => r.name === representativeRankName)!
    }
});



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
