
"use client";

import * as React from 'react';
import type { Broadcast, Mission, Player, Rank, RequiredGearItem, RegisteredPlayer } from "@/lib/types";
import { missions as mockMissions, players as mockPlayers, ranks as mockRanks, missionLog as mockLog } from "@/lib/mock-data";
import { MissionType, Theme } from "@/components/admin/manage-mission-types";
import { LocationType } from "@/app/admin/page";
import type { MissionLogEvent } from "@/components/admin/mission/mission-log";

const LOCAL_STORAGE_KEY = 'bosjol-tactical-ops-data';

type AppData = {
    missions: Mission[];
    players: Player[];
    missionTypes: MissionType[];
    missionThemes: Theme[];
    locations: LocationType[];
    requiredGearItems: RequiredGearItem[];
    missionLogs: MissionLogEvent[];
    broadcasts: Broadcast[];
};

// --- Helper Functions ---
const getNextRank = (currentRankName: string): Rank | null => {
    const currentRankIndex = mockRanks.findIndex(r => r.name === currentRankName);
    if (currentRankIndex === -1 || currentRankIndex + 1 >= mockRanks.length) {
        return null;
    }
    return mockRanks[currentRankIndex + 1];
};

const checkAndPromotePlayer = (player: Player): Player => {
    let nextRank = getNextRank(player.rank);
    let promotedPlayer = { ...player };

    // Keep promoting until the player's XP is no longer sufficient for the next rank
    while (nextRank && promotedPlayer.xp >= nextRank.xp) {
        promotedPlayer.rank = nextRank.name;
        nextRank = getNextRank(promotedPlayer.rank);
    }
    return promotedPlayer;
};


// --- Data Initialization ---
const initialMissionTypes: MissionType[] = [
    {
      id: "search-destroy",
      name: "Search & Destroy",
      description: "Classic tactical mission—Team A plants a bomb, Team B defends.",
      rules: [
        "One life per round.",
        "Team A must plant and detonate the bomb.",
        "Team B defuses or eliminates all attackers."
      ],
      xpActions: [
        { action: "Planting Bomb", value: 100 },
        { action: "Bomb Detonation", value: 250 },
        { action: "Defusing Bomb", value: 200 },
        { action: "Kill", value: 50 },
        { action: "Survived Round", value: 50 },
      ],
    },
    {
      id: "capture-flag",
      name: "Capture the Flag",
      description: "Steal the enemy flag and return it to your base.",
      rules: [
        "Respawn allowed every 1–2 minutes.",
        "You must hold the flag for 30 seconds before capture is counted."
      ],
      xpActions: [
        { action: "Capturing Flag", value: 300 },
        { action: "Returning Flag", value: 150 },
        { action: "Flag Carrier Elimination", value: 75 },
        { action: "Flag Defense Kill", value: 50 },
      ],
    },
];

const initialMissionThemes: Theme[] = [
    {
      id: "urban-raid",
      name: "Urban Raid",
      description: "Concrete buildings, tight corridors, plywood \"rooms\", urban props (cars, barrels).",
      rules: [
        "No full-auto indoors.",
        "Grenades & smokes allowed.",
        "3-minute respawn waves.",
        "Setup Tip: Use spray-painted “breach doors”",
        "Setup Tip: Set up upstairs sniper windows (ladders/crates)",
      ],
      xpActions: [
        { action: "Confirmed kill inside building", value: 50 },
        { action: "Room clear leader", value: 100 }
      ]
    },
    {
      id: "bush-war",
      name: "Bush War Recon (Woodland)",
      description: "Dense bush, trees, hidden trenches, natural cover.",
      rules: [
        "Stealth kills worth double.",
        "Hit = go down, must be revived in 3 mins or bleed out.",
        "Setup Tip: Bury comms boxes / maps for recon targets",
        "Setup Tip: Ghillie suits encouraged",
      ],
      xpActions: [
        { action: "Undetected recon", value: 100 },
        { action: "Revive under fire", value: 50 }
      ]
    },
];

const initialLocations: LocationType[] = [
    { id: "blackwood-forest", name: "Blackwood Forest", address: "123 Forest Drive", mapUrl: "https://maps.app.goo.gl/", imageUrl: "https://placehold.co/600x400/2F4F2F/FFFFFF?text=Blackwood" },
    { id: "delta-park", name: "Delta Industrial Park", address: "456 Industrial Ave", imageUrl: "https://placehold.co/600x400/465362/FFFFFF?text=Delta+Park" },
    { id: "aridian-wastes", name: "Aridian Wastes", address: "789 Desert Road", imageUrl: "https://placehold.co/600x400/C19A6B/FFFFFF?text=Aridian" },
];

const initialRequiredGear: RequiredGearItem[] = [
    { id: "gear-goggles", label: "ANSI Z87.1 Rated Goggles" },
    { id: "gear-facepro", label: "Lower Face Protection (Mesh/Hard)" },
    { id: "gear-comms", label: "Radio Communication Device" },
    { id: "gear-boots", label: "Boots (Ankle Support)" },
    { id: "gear-chrono", label: "All guns must be chronographed" },
];

const initialBroadcasts: Broadcast[] = [
    { id: 'broadcast-1', message: "Welcome to the new Tactical Ops Center. All systems are online.", timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString() },
    { id: 'broadcast-2', message: "Reminder: Chrono opens at 8:00 AM sharp for Operation Serpent Strike.", timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString() },
];


// --- Core Service ---

function getInitialData(): AppData {
     return { 
        missions: [], 
        players: [], 
        missionTypes: [], 
        missionThemes: [], 
        locations: [],
        requiredGearItems: [],
        missionLogs: [], 
        broadcasts: [] 
    };
}

function getData(): AppData {
    if (typeof window === 'undefined') {
        return getInitialData();
    }
    const data = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (data) {
        try {
             return JSON.parse(data);
        } catch (e) {
            console.error("Failed to parse data from local storage", e);
            localStorage.removeItem(LOCAL_STORAGE_KEY);
        }
    }
    // Initialize with mock data if nothing is in local storage
    const initialData: AppData = {
        missions: mockMissions,
        players: mockPlayers,
        missionTypes: initialMissionTypes,
        missionThemes: initialMissionThemes,
        locations: initialLocations,
        requiredGearItems: initialRequiredGear,
        missionLogs: mockLog,
        broadcasts: initialBroadcasts
    };
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(initialData));
    return initialData;
}

function saveData(data: AppData) {
    if (typeof window !== 'undefined') {
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(data));
        // Use a custom event to notify other tabs/windows of changes
        window.dispatchEvent(new Event('local-storage'));
    }
}

// --- Data Hooks ---
export function useData() {
    const [data, setData] = React.useState<AppData>(getInitialData());
    const [dataLoaded, setDataLoaded] = React.useState(false);


    React.useEffect(() => {
        const handleStorageChange = () => {
            setData(getData());
        };
        
        // Initial load.
        // Use a timeout to ensure this runs after the initial render, preventing hydration mismatches.
        const timer = setTimeout(() => {
            handleStorageChange();
            setDataLoaded(true);
        }, 0);


        window.addEventListener('local-storage', handleStorageChange);
        window.addEventListener('storage', handleStorageChange);
        
        return () => {
            clearTimeout(timer);
            window.removeEventListener('local-storage', handleStorageChange);
            window.removeEventListener('storage', handleStorageChange);
        };
    }, []);

    return { ...data, dataLoaded };
}

// --- Service Functions ---

const generateId = (prefix: string) => `${prefix}-${new Date().getTime()}-${Math.random().toString(36).substr(2, 9)}`;


export const uploadImage = async (file: File, path: string): Promise<string> => {
    // In a real Firebase setup, this would upload to Firebase Storage.
    // For local storage, we'll convert the image to a Base64 Data URL.
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = (error) => reject(error);
        reader.readAsDataURL(file);
    });
};

export const addMission = async (mission: Omit<Mission, 'id'>): Promise<string> => {
    const data = getData();
    const newMission: Mission = {
        ...mission,
        id: generateId('op'),
        status: 'Upcoming',
        registeredPlayers: [],
    };
    data.missions.push(newMission);
    saveData(data);
    return newMission.id;
};

export const updateMission = async (missionId: string, missionData: Partial<Omit<Mission, 'id'>>) => {
    const data = getData();
    const index = data.missions.findIndex(m => m.id === missionId);
    if (index !== -1) {
        data.missions[index] = { ...data.missions[index], ...missionData };
        saveData(data);
    }
};

export const deleteMission = async (missionId: string) => {
    const data = getData();
    data.missions = data.missions.filter(m => m.id !== missionId);
    data.missionLogs = data.missionLogs.filter(log => log.missionId !== missionId);
    saveData(data);
};

export const cloneMissionService = async (missionData: Omit<Mission, 'id'>): Promise<string> => {
    return addMission(missionData);
};

export const updateMissionStatus = async (missionId: string, status: "Upcoming" | "Active" | "Completed") => {
    const data = getData();
    const mission = data.missions.find(m => m.id === missionId);
    if (mission) {
        mission.status = status;
        saveData(data);
    }
};

export const registerPlayer = async (missionId: string, registration: RegisteredPlayer) => {
    const data = getData();
    const mission = data.missions.find(m => m.id === missionId);
    if (mission && !mission.registeredPlayers.some(p => p.id === registration.id)) {
        mission.registeredPlayers.push(registration);
        saveData(data);
    }
};

export const removePlayer = async (missionId: string, playerId: string) => {
    const data = getData();
    const mission = data.missions.find(m => m.id === missionId);
    if (mission) {
        mission.registeredPlayers = mission.registeredPlayers.filter(p => p.id !== playerId);
        saveData(data);
    }
};

export const togglePlayerPaymentStatus = async (missionId: string, playerId: string) => {
    const data = getData();
    const mission = data.missions.find(m => m.id === missionId);
    if (mission) {
        const playerReg = mission.registeredPlayers.find(p => p.id === playerId);
        if (playerReg) {
            playerReg.paymentStatus = playerReg.paymentStatus === 'Paid' ? 'Unpaid' : 'Paid';
             if (playerReg.paymentStatus === 'Unpaid') {
                playerReg.paymentMethod = 'Unspecified';
            } else if (playerReg.paymentMethod === 'Unspecified') {
                // Default to cash if marking as paid from an unspecified state
                playerReg.paymentMethod = 'Cash';
            }
            saveData(data);
        }
    }
};

export const addMissionLogEvent = async (log: Omit<MissionLogEvent, 'id'>) => {
    const data = getData();
    const newLog: MissionLogEvent = {
        ...log,
        id: generateId('log'),
    };
    data.missionLogs.push(newLog);
    saveData(data);
};

export const finalizeScores = async (missionId: string) => {
    const data = getData();
    const mission = data.missions.find(m => m.id === missionId);
    if (!mission) return;

    const logsForMission = data.missionLogs.filter(log => log.missionId === missionId && log.type === 'elimination' && log.playerId);
    
    const penaltyMap = new Map<string, number>();
    logsForMission.forEach(log => {
        if(log.playerId) {
            penaltyMap.set(log.playerId, (penaltyMap.get(log.playerId) || 0) + mission.deathPenalty);
        }
    });

    data.players = data.players.map(player => {
        if (penaltyMap.has(player.id)) {
            const totalPenalty = penaltyMap.get(player.id) || 0;
            const updatedPlayer = { ...player, xp: player.xp - totalPenalty };
            return checkAndPromotePlayer(updatedPlayer);
        }
        return player;
    });

    saveData(data);
};

export const updatePlayerXP = async (playerId: string, xpChange: number) => {
    const data = getData();
    const playerIndex = data.players.findIndex(p => p.id === playerId);
    if (playerIndex !== -1) {
        const player = data.players[playerIndex];
        player.xp += xpChange;
        data.players[playerIndex] = checkAndPromotePlayer(player);
        saveData(data);
    }
};

export const addPlayer = async (player: Omit<Player, 'id'>): Promise<string> => {
    const data = getData();
    const newPlayer: Player = {
        ...player,
        id: generateId('player'),
    };
    data.players.push(newPlayer);
    saveData(data);
    return newPlayer.id;
};

export const updatePlayer = async (playerId: string, playerData: Partial<Omit<Player, 'id'>>) => {
    const data = getData();
    const index = data.players.findIndex(p => p.id === playerId);
    if (index !== -1) {
        data.players[index] = { ...data.players[index], ...playerData };
        saveData(data);
    }
};

export const resetPlayerPin = async (playerId: string, newPin: string) => {
    const data = getData();
    const player = data.players.find(p => p.id === playerId);
    if (player) {
        player.pin = newPin;
        saveData(data);
    }
};

export const promotePlayer = async (playerId: string, newRank: string) => {
    const data = getData();
    const player = data.players.find(p => p.id === playerId);
    if (player) {
        player.rank = newRank;
        saveData(data);
    }
};

export const suspendPlayer = async (playerId: string) => {
    const data = getData();
    const player = data.players.find(p => p.id === playerId);
    if (player) {
        player.status = player.status === 'suspended' ? 'active' : 'suspended';
        saveData(data);
    }
};

export const sendBroadcast = async (message: string) => {
    const data = getData();
    const newBroadcast: Broadcast = {
        id: generateId('broadcast'),
        message,
        timestamp: new Date().toISOString(),
    };
    data.broadcasts.unshift(newBroadcast);
    data.broadcasts = data.broadcasts.slice(0, 20); // Keep only the latest 20 broadcasts
    saveData(data);
};

export const addLocation = async (location: Omit<LocationType, 'id'>) => {
    const data = getData();
    const newLocation: LocationType = { ...location, id: generateId('loc') };
    data.locations.push(newLocation);
    saveData(data);
};

export const deleteLocation = async (locationId: string) => {
    const data = getData();
    data.locations = data.locations.filter(l => l.id !== locationId);
    saveData(data);
};

export const addMissionType = async (missionType: Omit<MissionType, 'id'>) => {
    const data = getData();
    const newType: MissionType = { ...missionType, id: generateId('type') };
    data.missionTypes.push(newType);
    saveData(data);
};

export const deleteMissionType = async (typeId: string) => {
    const data = getData();
    data.missionTypes = data.missionTypes.filter(t => t.id !== typeId);
    saveData(data);
};

export const addMissionTheme = async (missionTheme: Omit<Theme, 'id'>) => {
    const data = getData();
    const newTheme: Theme = { ...missionTheme, id: generateId('theme') };
    data.missionThemes.push(newTheme);
    saveData(data);
};

export const deleteMissionTheme = async (themeId: string) => {
    const data = getData();
    data.missionThemes = data.missionThemes.filter(t => t.id !== themeId);
    saveData(data);
};

export const addRequiredGearItem = async (item: Omit<RequiredGearItem, 'id'>) => {
    const data = getData();
    const newItem: RequiredGearItem = { ...item, id: generateId('gear') };
    data.requiredGearItems.push(newItem);
    saveData(data);
};

export const deleteRequiredGearItem = async (itemId: string) => {
    const data = getData();
    data.requiredGearItems = data.requiredGearItems.filter(i => i.id !== itemId);
    saveData(data);
};
