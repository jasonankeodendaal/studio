
import type { Mission, Player, Rank, InventoryItem, Badge, BadgeStyle, EmblemShape, Sponsor } from './types';
import type { MissionLogEvent } from '@/components/admin/mission/mission-log';
import { inventory as mockInventory } from './inventory-data';

const tierData: { name: string; emblem: EmblemShape; palette: BadgeStyle['palette'] }[] = [
  { 
     name: 'Rookie', 
     emblem: 'rookie', 
     palette: { 
      frame: ['#4d2c16', '#a97445'], 
      plate: ['#282828', '#424242'], 
      emblem: ['#5a3a22', '#b98a55'], 
      accent: '#ff983d' 
    } 
  },
  { 
     name: 'Veteran', 
     emblem: 'veteran', 
     palette: { 
      frame: ['#4b5563', '#9ca3af'], 
      plate: ['#282828', '#424242'], 
      emblem: ['#6b7280', '#d1d5db'], 
      accent: '#e5e7eb' 
    } 
  },
  { 
     name: 'Elite', 
     emblem: 'elite', 
     palette: { 
      frame: ['#7f5d00', '#facc15'], 
      plate: ['#3a3a3a', '#525252'], 
      emblem: ['#a16207', '#f59e0b'], 
      accent: '#fde047' 
    } 
  },
  { 
     name: 'Pro', 
     emblem: 'pro', 
     palette: { 
      frame: ['#0e7490', '#67e8f9'], 
      plate: ['#283b4d', '#425c6f'], 
      emblem: ['#0891b2', '#22d3ee'], 
      accent: '#67e8f9' 
    } 
  },
  { 
     name: 'Master', 
     emblem: 'master', 
     palette: { 
      frame: ['#6d28d9', '#c084fc'], 
      plate: ['#3a2c4d', '#5c4a6f'], 
      emblem: ['#7e22ce', '#a855f7'], 
      accent: '#d8b4fe' 
    } 
  },
  { 
     name: 'Grand Master', 
     emblem: 'grandMaster', 
     palette: { 
      frame: ['#6d28d9', '#c084fc'], 
      plate: ['#3a3a3a', '#525252'], 
      emblem: ['#a16207', '#f59e0b'], 
      accent: '#fde047' 
    } 
  },
  { 
     name: 'Legendary', 
     emblem: 'legendary', 
     palette: { 
      frame: ['#991b1b', '#fca5a5'], 
      plate: ['#4d2c2c', '#6f4a4a'], 
      emblem: ['#b91c1c', '#ef4444'], 
      accent: '#fee2e2' 
    } 
  },
  { 
     name: 'Mythic', 
     emblem: 'mythic', 
     palette: { 
      frame: ['#065f46', '#6ee7b7'], 
      plate: ['#282828', '#424242'], 
      emblem: ['#059669', '#10b981'], 
      accent: '#a7f3d0' 
    } 
  },
  { 
     name: 'Apex', 
     emblem: 'apex', 
     palette: { 
      frame: ['#1e293b', '#64748b'], 
      plate: ['#111827', '#1f2937'], 
      emblem: ['#991b1b', '#ef4444'], 
      accent: '#fca5a5' 
    } 
  },
  { 
     name: 'Stellar', 
     emblem: 'stellar', 
     palette: { 
      frame: ['#1e1b4b', '#5b21b6'], 
      plate: ['#000000', '#1f2937'], 
      emblem: ['#f5f3ff', '#ffffff'], 
      accent: '#c4b5fd' 
    } 
  },
];

const romanNumerals = ["I", "II", "III", "IV", "V"];

const prebuiltBadges: Badge[] = [];
tierData.forEach((tier) => {
  for (let i = 0; i < 5; i++) {
    const division = i + 1;
    prebuiltBadges.push({
      id: prebuiltBadges.length,
      name: `${tier.name} ${romanNumerals[i]}`,
      description: `Division ${division} of the ${tier.name} tier.`,
      style: {
        emblem: tier.emblem,
        palette: tier.palette,
      },
      division: division,
    });
  }
});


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
        { id: 'alpha123', rentals: [], paymentStatus: 'Paid', paymentMethod: 'Card', totalFee: 200, team: 'Alpha' }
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

// Match existing rank names with new badge styles
export const ranks: Rank[] = [
    { name: 'Civilian', xp: 0, style: prebuiltBadges[0].style, division: prebuiltBadges[0].division, tier: 'Rookie', perks: ["Access to public missions"] },
    { name: 'Recruit', xp: 250, style: prebuiltBadges[1].style, division: prebuiltBadges[1].division, tier: 'Rookie', perks: [] },
    { name: 'Cadet', xp: 500, style: prebuiltBadges[2].style, division: prebuiltBadges[2].division, tier: 'Rookie', perks: [] },
    { name: 'Private', xp: 750, style: prebuiltBadges[3].style, division: prebuiltBadges[3].division, tier: 'Rookie', perks: ["5% discount on gear rental"] },
    { name: 'Private First Class', xp: 1000, style: prebuiltBadges[4].style, division: prebuiltBadges[4].division, tier: 'Rookie', perks: [] },
    { name: 'Lance Corporal', xp: 1250, style: prebuiltBadges[5].style, division: prebuiltBadges[5].division, tier: 'Veteran', perks: [] },
    { name: 'Corporal', xp: 1500, style: prebuiltBadges[6].style, division: prebuiltBadges[6].division, tier: 'Veteran', perks: ["Early mission registration"] },
    
    { name: 'Sergeant', xp: 2000, style: prebuiltBadges[7].style, division: prebuiltBadges[7].division, tier: 'Veteran', perks: [] },
    { name: 'Staff Sergeant', xp: 2500, style: prebuiltBadges[8].style, division: prebuiltBadges[8].division, tier: 'Veteran', perks: [] },
    { name: 'Gunnery Sgt.', xp: 3000, style: prebuiltBadges[9].style, division: prebuiltBadges[9].division, tier: 'Veteran', perks: ["10% discount on gear rental"] },
    { name: 'Field Sergeant', xp: 4000, style: prebuiltBadges[10].style, division: prebuiltBadges[10].division, tier: 'Elite', perks: [] },
    { name: 'Enforcer', xp: 5000, style: prebuiltBadges[11].style, division: prebuiltBadges[11].division, tier: 'Elite', perks: ["Can lead a fireteam"] },
    { name: 'Elite Trooper', xp: 6000, style: prebuiltBadges[12].style, division: prebuiltBadges[12].division, tier: 'Elite', perks: [] },
    { name: 'Drill Commander', xp: 7500, style: prebuiltBadges[13].style, division: prebuiltBadges[13].division, tier: 'Elite', perks: [] },

    { name: 'Warrant Officer', xp: 8000, style: prebuiltBadges[14].style, division: prebuiltBadges[14].division, tier: 'Elite', perks: ["Priority gear selection"] },
    { name: 'Lieutenant', xp: 9000, style: prebuiltBadges[15].style, division: prebuiltBadges[15].division, tier: 'Pro', perks: [] },
    { name: 'Captain', xp: 10000, style: prebuiltBadges[16].style, division: prebuiltBadges[16].division, tier: 'Pro', perks: ["Squad leader privileges"] },
    { name: 'Tactical Captain', xp: 12000, style: prebuiltBadges[17].style, division: prebuiltBadges[17].division, tier: 'Pro', perks: [] },
    { name: 'Battle Planner', xp: 14000, style: prebuiltBadges[18].style, division: prebuiltBadges[18].division, tier: 'Pro', perks: [] },
    { name: 'Major', xp: 16000, style: prebuiltBadges[19].style, division: prebuiltBadges[19].division, tier: 'Pro', perks: ["1 free grenade per mission"] },
    { name: 'Executive Officer', xp: 18000, style: prebuiltBadges[20].style, division: prebuiltBadges[20].division, tier: 'Master', perks: [] },
    { name: 'War Chief', xp: 20000, style: prebuiltBadges[21].style, division: prebuiltBadges[21].division, tier: 'Master', perks: [] },
    
    { name: 'Commander', xp: 25000, style: prebuiltBadges[22].style, division: prebuiltBadges[22].division, tier: 'Master', perks: ["Can suggest mission types"] },
    { name: 'General', xp: 30000, style: prebuiltBadges[23].style, division: prebuiltBadges[23].division, tier: 'Master', perks: [] },
    { name: 'Spec Ops', xp: 35000, style: prebuiltBadges[24].style, division: prebuiltBadges[24].division, tier: 'Master', perks: ["Free BB refills"] },
    { name: 'Recon Ghost', xp: 40000, style: prebuiltBadges[25].style, division: prebuiltBadges[25].division, tier: 'Grand Master', perks: [] },
    { name: 'Juggernaut', xp: 50000, style: prebuiltBadges[26].style, division: prebuiltBadges[26].division, tier: 'Grand Master', perks: [] },
    { name: 'Slayer', xp: 60000, style: prebuiltBadges[27].style, division: prebuiltBadges[27].division, tier: 'Grand Master', perks: [] },
    { name: 'Beast', xp: 70000, style: prebuiltBadges[28].style, division: prebuiltBadges[28].division, tier: 'Grand Master', perks: [] },
    { name: 'Warlord', xp: 80000, style: prebuiltBadges[29].style, division: prebuiltBadges[29].division, tier: 'Grand Master', perks: ["Access to command channel"] },
    { name: 'Iron Phantom', xp: 90000, style: prebuiltBadges[30].style, division: prebuiltBadges[30].division, tier: 'Legendary', perks: [] },
    { name: 'Apex', xp: 100000, style: prebuiltBadges[31].style, division: prebuiltBadges[31].division, tier: 'Legendary', perks: [] },

    { name: 'Overwatch', xp: 110000, style: prebuiltBadges[32].style, division: prebuiltBadges[32].division, tier: 'Legendary', perks: [] },
    { name: 'Executioner', xp: 120000, style: prebuiltBadges[33].style, division: prebuiltBadges[33].division, tier: 'Legendary', perks: [] },
    { name: 'Legend', xp: 130000, style: prebuiltBadges[34].style, division: prebuiltBadges[34].division, tier: 'Legendary', perks: ["Design a custom mission with Command"] },
    { name: 'Ghost Prestige', xp: 150000, style: prebuiltBadges[35].style, division: prebuiltBadges[35].division, tier: 'Mythic', perks: [] },
    { name: 'Titan Prestige', xp: 175000, style: prebuiltBadges[36].style, division: prebuiltBadges[36].division, tier: 'Mythic', perks: [] },
    { name: 'Bone Collector', xp: 200000, style: prebuiltBadges[37].style, division: prebuiltBadges[37].division, tier: 'Mythic', perks: [] },
    { name: 'Mastermind', xp: 250000, style: prebuiltBadges[38].style, division: prebuiltBadges[38].division, tier: 'Mythic', perks: [] },
    { name: 'The Warden', xp: 300000, style: prebuiltBadges[39].style, division: prebuiltBadges[39].division, tier: 'Mythic', perks: ["Free entry to all standard missions"] },
];

export const tiers = [
    { name: "Rookie", ranks: ranks.slice(0, 5) },
    { name: "Veteran", ranks: ranks.slice(5, 10) },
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
        id: 'superadmin_bosjol', 
        codename: 'Bosjol', 
        fullName: 'Super Admin', 
        email: 'admin@bosjol.com', 
        phone: 'N/A', 
        age: 99, 
        playerCode: 'ROOT-001', 
        rank: 'The Warden', 
        xp: 999999,
        missionsCompleted: [],
        avatar: 'https://iili.io/FXMqacX.png', 
        status: 'active', 
        location: 'Command Center', 
        bio: 'System Administrator.', 
        pin: 'tactical123',
        role: 'admin',
        missionsAttended: 999,
    },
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
        avatar: 'https://placehold.co/100x100.png', 
        status: 'active', 
        location: 'Mokopane, Limpopo', 
        bio: 'I love airsoft so much – it’s fun!', 
        pin: '1234',
        missionsAttended: 1,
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
        avatar: 'https://placehold.co/100x100.png', 
        status: 'active', 
        location: 'Polokwane, Limpopo', 
        bio: "Airsoft isn't just a game, it's a mindset. Stealth. Precision. Strike like a bat in the dark.", 
        pin: '1723',
        missionsAttended: 1,
    },
];

export const inventory: Omit<InventoryItem, 'id'>[] = mockInventory;

export const sponsors: Omit<Sponsor, 'id'>[] = [
    {
        name: "Valken",
        logoUrl: "https://iili.io/Jc9PZfS.png",
        sponsorshipDetails: "Gear for monthly giveaways",
        gratitudeMessage: "A big thanks to Valken for their continued support!",
    },
    {
        name: "G&G Armament",
        logoUrl: "https://iili.io/Jc9P44x.png",
        sponsorshipDetails: "Provided CM16 Raider rentals",
        gratitudeMessage: "Shoutout to G&G for our reliable rental fleet.",
    },
    {
        name: "Evike.com",
        logoUrl: "https://iili.io/Jc9PSvV.png",
        sponsorshipDetails: "Online Store Partner",
        gratitudeMessage: "Check out Evike.com for all your airsoft needs!",
    },
];
    
