
'use server';

import { db, storage } from '@/lib/firebase/config';
import { collection, doc, addDoc, updateDoc, deleteDoc, getDocs, query, where, writeBatch, getDoc, runTransaction, setDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import type { Broadcast, Mission, Player, Rank, RequiredGearItem, RegisteredPlayer, InventoryItem, RentalRecord, GeneratedAsset } from "@/lib/types";
import { MissionType, Theme } from "@/components/admin/manage-mission-types";
import type { LocationType } from "@/app/admin/admin-client-page";
import type { MissionLogEvent } from "@/components/admin/mission/mission-log";
import { ranks as mockRanks, inventory as mockInventory } from "@/lib/mock-data";


const initialMissionThemes: Omit<Theme, 'id'>[] = [
    {
        name: "🏙️ Urban Raid",
        description: "Concrete buildings, tight corridors, plywood 'rooms', urban props (cars, barrels).",
        rules: ["No full-auto indoors.", "Grenades & smokes allowed.", "3-minute respawn waves."],
        xpActions: [
            { action: "Confirmed kill inside building", value: 50 },
            { action: "Room clear leader", value: 100 }
        ]
    },
    {
        name: "🌲 Bush War Recon",
        description: "Dense bush, trees, hidden trenches, natural cover.",
        rules: ["Stealth kills worth double.", "Hit = go down, must be revived in 3 mins or bleed out."],
        xpActions: [
            { action: "Undetected recon", value: 100 },
            { action: "Revive under fire", value: 50 }
        ]
    },
    {
        name: "💰 Heist & Extraction",
        description: "Bank-themed tents, 'vaults', cashbags, armed guards.",
        rules: ["Attackers steal cash bags.", "Guards get no respawns."],
        xpActions: [
            { action: "Per loot bag extracted", value: 250 },
            { action: "Vault defense MVP", value: 150 }
        ]
    },
    {
        name: "☢️ Fallout Zone",
        description: "Post-nuclear disaster area with radiation zones (marked with red/yellow tape), “gas zones”.",
        rules: ["O2 tokens (cards) must be used every 5 mins or you're out.", "Rad zones require masks."],
        xpActions: [
            { action: "Surviving entire round with O2 intact", value: 200 },
            { action: "Per rad zone passed", value: 100 }
        ]
    },
    {
        name: "🕵️ Spy Hunt",
        description: "One player on each team is a double agent.",
        rules: ["Spies sabotage objectives from inside.", "Team must identify and 'vote out' or eliminate spy."],
        xpActions: [
            { action: "Uncovering enemy spy", value: 300 },
            { action: "Spy completes mission", value: 200 }
        ]
    },
    {
        name: "🛰️ Data Uplink",
        description: "Laptops, USB props, satellite dishes, comms gear.",
        rules: ["Upload “intel” by reaching uplink stations and scanning data.", "Must hold for 60 seconds."],
        xpActions: [
            { action: "Per upload", value: 150 },
            { action: "Per defended station", value: 50 }
        ]
    },
    {
        name: "💣 Bomb Run",
        description: "Tactical environment with bomb crates, alarms, LED timers.",
        rules: ["One active bomb carried across field.", "10-minute fuse timer."],
        xpActions: [
            { action: "Successful detonation", value: 200 },
            { action: "Defusing under pressure", value: 100 }
        ]
    },
    {
        name: "🏦 Hostage Rescue",
        description: "One room with a “VIP” (staff or player), ropes or cuffs.",
        rules: ["Rescuers must breach, disarm guards, and extract hostage.", "Hostage must survive."],
        xpActions: [
            { action: "Live hostage return", value: 250 },
            { action: "Per guard eliminated", value: 75 }
        ]
    },
    {
        name: "🏃 VIP Escort",
        description: "Single unarmed VIP escorted across hostile territory.",
        rules: ["No full-auto; protect VIP for 10 minutes.", "Respawn once per team."],
        xpActions: [
            { action: "Successful escort", value: 300 },
            { action: "VIP survival", value: 150 }
        ]
    },
    {
        name: "🎯 Kill Confirmed",
        description: "Fast-paced skirmish with dog tags/cards dropped on death.",
        rules: ["Kills only count if tags collected.", "Reviving removes tag."],
        xpActions: [
            { action: "Per confirmed tag", value: 50 },
            { action: "Preventing tag pickup", value: 25 }
        ]
    }
];

const initialMissionTypes: Omit<MissionType, 'id'>[] = [
    {
        name: "🔫 Search & Destroy",
        description: "Classic tactical mission—Team A plants a bomb, Team B defends.",
        rules: ["One life per round.", "Team A must plant and detonate the bomb.", "Team B defuses or eliminates all attackers."],
        xpActions: [
            { action: "Planting Bomb", value: 100 },
            { action: "Bomb Detonation", value: 250 },
            { action: "Defusing Bomb", value: 200 },
            { action: "Kill", value: 50 },
            { action: "Survived Round", value: 50 },
        ]
    },
    {
        name: "🚩 Capture the Flag",
        description: "Steal the enemy flag and return it to your base.",
        rules: ["Respawn allowed every 1–2 minutes.", "You must hold the flag for 30 seconds before capture is counted."],
        xpActions: [
            { action: "Capturing Flag", value: 300 },
            { action: "Returning Flag", value: 150 },
            { action: "Flag Carrier Elimination", value: 75 },
            { action: "Flag Defense Kill", value: 50 },
        ]
    },
    {
        name: "🏰 Domination",
        description: "Control 3 strategic zones (A, B, C).",
        rules: ["Respawns every 1 minute.", "Must control zones for points to tick."],
        xpActions: [
            { action: "Capturing Point", value: 100 },
            { action: "Holding Point (per minute)", value: 25 },
            { action: "Zone Defense Kill", value: 40 },
            { action: "Neutralizing Enemy Point", value: 50 },
        ]
    },
    {
        name: "🎯 Elimination (Team Deathmatch)",
        description: "Classic all-out team vs team.",
        rules: ["Set kill cap (e.g., 50 kills or 10 minutes).", "Unlimited respawns."],
        xpActions: [
            { action: "Kill", value: 50 },
            { action: "Revive Ally (if allowed)", value: 25 },
            { action: "Assist Kill", value: 20 },
            { action: "MVP (most kills)", value: 200 },
        ]
    },
    {
        name: "💣 Sabotage",
        description: "One bomb, both teams try to plant it at enemy site.",
        rules: ["Bomb starts neutral.", "Respawns every 2 minutes."],
        xpActions: [
            { action: "Carrying Bomb to Site", value: 75 },
            { action: "Successful Bomb Detonation", value: 300 },
            { action: "Defusing Bomb", value: 250 },
            { action: "Kill During Bomb Transport", value: 40 },
        ]
    },
    {
        name: "🕵️ Intel Recovery",
        description: "Teams collect “intel briefcases” scattered across the field.",
        rules: ["Each briefcase = point; secure to base.", "Respawn in 90s waves."],
        xpActions: [
            { action: "Intel Secured", value: 100 },
            { action: "Intercepted Intel Carrier", value: 75 },
            { action: "Base Defender Kill", value: 40 },
        ]
    },
    {
        name: "🏃 VIP Escort",
        description: "Protect a single unarmed VIP to extraction.",
        rules: ["VIP has no gun; wears vest or armband.", "Only one respawn per player."],
        xpActions: [
            { action: "Escorting VIP to Zone", value: 300 },
            { action: "Killing VIP", value: 150 },
            { action: "Bodyguard Kills (within 10m)", value: 50 },
            { action: "Downed Escort Team", value: 100 },
        ]
    },
    {
        name: "🧱 Stronghold Siege",
        description: "One team defends a building, the other assaults it.",
        rules: ["Defense: limited ammo + fortified position.", "Attack: respawn every 2 minutes."],
        xpActions: [
            { action: "Entering Stronghold", value: 75 },
            { action: "Breach Door/Window", value: 50 },
            { action: "Defender Kill", value: 40 },
            { action: "Holding Stronghold till end", value: 150 },
        ]
    },
    {
        name: "🔍 Bounty Hunt",
        description: "Hunt and eliminate marked enemy player (rotates every 2 min).",
        rules: ["Marked player wears a band or prop.", "Both teams have rotating targets."],
        xpActions: [
            { action: "Kill Bounty", value: 250 },
            { action: "Survive as Target", value: 150 },
            { action: "Kill During Bounty Chase", value: 50 },
            { action: "Complete 3 Bounties", value: 100 },
        ]
    },
    {
        name: "📡 Rescue Mission",
        description: "Hostages (AI or players) are rescued from enemy base.",
        rules: ["One hostage = one point.", "If hostage is 'killed', point is lost."],
        xpActions: [
            { action: "Hostage Extraction", value: 200 },
            { action: "No-Death Rescue Bonus", value: 150 },
            { action: "Eliminating Hostage Guard", value: 50 },
            { action: "Escort Kill (near hostage)", value: 40 },
        ]
    }
];

const initialRequiredGearItems: Omit<RequiredGearItem, 'id'>[] = [
    { label: "Airsoft Guns" },
    { label: "Magazines" },
    { label: "BBs (Ammo)" },
    { label: "Batteries & Chargers" },
    { label: "Eye Protection" },
    { label: "Face Masks" },
    { label: "Tactical Vests" },
    { label: "Helmets & Headwear" },
    { label: "Tactical Clothing" },
    { label: "Gloves & Boots" },
    { label: "Knee & Elbow Pads" },
    { label: "Slings" },
    { label: "Radios & Headsets" },
    { label: "Scopes & Sights" },
    { label: "Flashlights & Lasers" },
    { label: "Grenades & Pyros" },
    { label: "Sidearms & Holsters" },
    { label: "Hydration Packs" },
    { label: "Utility & Dump Pouches" },
    { label: "Maintenance Tools" },
    { label: "Storage & Transport Bags" }
];


// --- Helper Functions ---
const getNextRank = (currentRankName: string): Rank | null => {
    const currentRankIndex = mockRanks.findIndex(r => r.name === currentRankName);
    if (currentRankIndex === -1 || currentRankIndex + 1 >= mockRanks.length) {
        return null;
    }
    return mockRanks[currentRankIndex + 1];
};

const checkAndPromotePlayer = async (player: Player): Promise<Player> => {
    let nextRank = getNextRank(player.rank);
    let promotedPlayer = { ...player };

    while (nextRank && promotedPlayer.xp >= nextRank.xp) {
        promotedPlayer.rank = nextRank.name;
        nextRank = getNextRank(promotedPlayer.rank);
    }
    
    // If the rank changed, update it in Firestore
    if (promotedPlayer.rank !== player.rank) {
        const playerRef = doc(db, 'players', player.id);
        await updateDoc(playerRef, { rank: promotedPlayer.rank });
    }

    return promotedPlayer;
};


// --- Service Functions ---

export const getMissions = async (): Promise<Mission[]> => {
    const snapshot = await getDocs(collection(db, 'missions'));
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Mission));
};

export const getMissionById = async (id: string): Promise<Mission | null> => {
    const docRef = doc(db, 'missions', id);
    const docSnap = await getDoc(docRef);
    return docSnap.exists() ? { id: docSnap.id, ...docSnap.data() } as Mission : null;
};

export const getPlayers = async (): Promise<Player[]> => {
    const snapshot = await getDocs(collection(db, 'players'));
    const players = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Player));
    // Sort players by XP descending
    return players.sort((a, b) => b.xp - a.xp);
};

export const getPlayerById = async (id: string): Promise<Player | null> => {
    const docRef = doc(db, 'players', id);
    const docSnap = await getDoc(docRef);
    return docSnap.exists() ? { id: docSnap.id, ...docSnap.data() } as Player : null;
};

export const getMissionTypes = async (): Promise<MissionType[]> => {
    const snapshot = await getDocs(collection(db, 'missionTypes'));
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as MissionType));
};

export const getMissionThemes = async (): Promise<Theme[]> => {
    const snapshot = await getDocs(collection(db, 'missionThemes'));
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Theme));
};

export const getLocations = async (): Promise<LocationType[]> => {
    const snapshot = await getDocs(collection(db, 'locations'));
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as LocationType));
};

export const getRequiredGearItems = async (): Promise<RequiredGearItem[]> => {
    const snapshot = await getDocs(collection(db, 'requiredGearItems'));
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as RequiredGearItem));
};

export const getMissionLog = async (missionId: string): Promise<MissionLogEvent[]> => {
    const logQuery = query(collection(db, 'missionLogs'), where('missionId', '==', missionId));
    const snapshot = await getDocs(logQuery);
    const logs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as MissionLogEvent));
    return logs.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
};

export const getInventory = async (): Promise<InventoryItem[]> => {
    const snapshot = await getDocs(collection(db, 'inventory'));
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as InventoryItem));
};

export const getBroadcasts = async (): Promise<Broadcast[]> => {
    const snapshot = await getDocs(collection(db, 'broadcasts'));
    const broadcasts = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Broadcast));
    return broadcasts.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
};

export const getGeneratedAssets = async (): Promise<GeneratedAsset[]> => {
    const snapshot = await getDocs(collection(db, 'generatedAssets'));
    const assets = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as GeneratedAsset));
    return assets.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
}

export const uploadImage = async (file: File, path: string): Promise<string> => {
    const storageRef = ref(storage, path);
    const metadata = { contentType: file.type };
    try {
        const snapshot = await uploadBytes(storageRef, file, metadata);
        const downloadURL = await getDownloadURL(snapshot.ref);
        return downloadURL;
    } catch (error) {
        console.error("Upload failed:", error);
        throw new Error("File upload failed. Please try again.");
    }
};

export const addMission = async (mission: Omit<Mission, 'id'>): Promise<string> => {
    const docRef = await addDoc(collection(db, 'missions'), {
        ...mission,
        status: 'Upcoming',
        registeredPlayers: [],
    });
    return docRef.id;
};

export const updateMission = async (missionId: string, missionData: Partial<Omit<Mission, 'id' | 'registeredPlayers'>>) => {
    const missionRef = doc(db, 'missions', missionId);
    await updateDoc(missionRef, missionData);
};


export const deleteMission = async (missionId: string) => {
    await deleteDoc(doc(db, 'missions', missionId));
    
    const logsQuery = query(collection(db, 'missionLogs'), where('missionId', '==', missionId));
    const logsSnapshot = await getDocs(logsQuery);
    const batch = writeBatch(db);
    logsSnapshot.forEach(logDoc => {
        batch.delete(doc(db, 'missionLogs', logDoc.id));
    });
    await batch.commit();
};

export const cloneMissionService = async (missionData: Omit<Mission, 'id'>): Promise<string> => {
    return addMission(missionData);
};


export const updateMissionStatus = async (missionId: string, status: "Upcoming" | "Active" | "Completed", reconcile: boolean) => {
    const missionRef = doc(db, 'missions', missionId);
    if (reconcile) {
        // This is now handled by the ReconcileInventoryDialog, so we just update the status.
        // The dialog will call reconcileMissionInventory separately before calling this.
    }
    await updateDoc(missionRef, { status });
};

export const reconcileMissionInventory = async (missionId: string, reconciliationData: { [itemId: string]: { returned: number; damaged: number; lost: number } }) => {
    await runTransaction(db, async (transaction) => {
        const missionRef = doc(db, 'missions', missionId);
        const missionDoc = await transaction.get(missionRef);
        if (!missionDoc.exists()) throw new Error("Mission not found");
        const mission = missionDoc.data() as Mission;

        // Aggregate all rented items for the mission
        const rentedItemsCount = new Map<string, {name: string, count: number}>();
        mission.registeredPlayers.forEach(player => {
            (player.rentals || []).forEach(rental => {
                const current = rentedItemsCount.get(rental.itemId) || { name: rental.name, count: 0 };
                rentedItemsCount.set(rental.itemId, { ...current, count: current.count + 1 });
            });
        });
        
        for (const [itemId, data] of rentedItemsCount.entries()) {
            const recon = reconciliationData[itemId] || { returned: data.count, damaged: 0, lost: 0 };
            const itemRef = doc(db, 'inventory', itemId);
            const itemDoc = await transaction.get(itemRef);
            if (!itemDoc.exists()) {
                console.warn(`Inventory item with ID ${itemId} not found during reconciliation.`);
                continue;
            }
            const currentItem = itemDoc.data() as InventoryItem;

            const newCheckedOut = Math.max(0, currentItem.quantity_checked_out - data.count);
            const newDamaged = currentItem.quantity_damaged + recon.damaged;
            const newTotal = currentItem.quantity_total - recon.lost;
            const newAvailable = currentItem.quantity_available + recon.returned;

            transaction.update(itemRef, {
                quantity_checked_out: newCheckedOut,
                quantity_damaged: newDamaged,
                quantity_total: newTotal,
                quantity_available: newAvailable,
                status: newAvailable > 0 ? 'Available' : 'In Use',
                low_stock: newAvailable <= 2,
            });
        }
    });
};

export const registerPlayer = async (missionId: string, registration: RegisteredPlayer) => {
    await runTransaction(db, async (transaction) => {
        const missionRef = doc(db, 'missions', missionId);
        const missionDoc = await transaction.get(missionRef);
        if (!missionDoc.exists()) throw new Error("Mission not found");
        
        const mission = missionDoc.data() as Mission;
        const existingPlayers = mission.registeredPlayers || [];
        
        if (existingPlayers.some(p => p.id === registration.id)) {
            // Player already registered, no need to do anything.
            return;
        }

        // Update inventory quantities
        for (const rental of registration.rentals) {
            const itemRef = doc(db, 'inventory', rental.itemId);
            const itemDoc = await transaction.get(itemRef);
            if (!itemDoc.exists()) throw new Error(`Rented item ${rental.name} not found in inventory.`);
            
            const currentItem = itemDoc.data() as InventoryItem;
            if (currentItem.quantity_available < 1) {
                throw new Error(`Not enough stock for ${rental.name}.`);
            }
            
            const newAvailable = currentItem.quantity_available - 1;
            const newCheckedOut = currentItem.quantity_checked_out + 1;
            transaction.update(itemRef, {
                quantity_available: newAvailable,
                quantity_checked_out: newCheckedOut,
                status: newAvailable > 0 ? 'Available' : 'In Use',
                low_stock: newAvailable <= 2,
            });
        }
        
        // Add player to mission
        transaction.update(missionRef, { registeredPlayers: [...existingPlayers, registration] });
    });
};

export const removePlayer = async (missionId: string, playerId: string) => {
     await runTransaction(db, async (transaction) => {
        const missionRef = doc(db, 'missions', missionId);
        const missionDoc = await transaction.get(missionRef);
        if (!missionDoc.exists()) throw new Error("Mission not found");

        const mission = missionDoc.data() as Mission;
        const playerToRemove = mission.registeredPlayers.find(p => p.id === playerId);
        if (!playerToRemove) return;

        // Return their rented items to stock
        for (const rental of playerToRemove.rentals) {
            const itemRef = doc(db, 'inventory', rental.itemId);
            const itemDoc = await transaction.get(itemRef);
            if (itemDoc.exists()) {
                const currentItem = itemDoc.data() as InventoryItem;
                const newAvailable = currentItem.quantity_available + 1;
                const newCheckedOut = Math.max(0, currentItem.quantity_checked_out - 1);
                
                transaction.update(itemRef, {
                    quantity_available: newAvailable,
                    quantity_checked_out: newCheckedOut,
                    status: 'Available', // Should be available now
                    low_stock: newAvailable <= 2,
                });
            }
        }
        
        // Remove player from mission
        const updatedPlayers = mission.registeredPlayers.filter(p => p.id !== playerId);
        transaction.update(missionRef, { registeredPlayers: updatedPlayers });
    });
};

export const togglePlayerPaymentStatus = async (missionId: string, playerId: string) => {
    const missionRef = doc(db, 'missions', missionId);
    const missionDoc = await getDoc(missionRef);
    if (!missionDoc.exists()) throw new Error("Mission not found");

    const missionData = missionDoc.data() as Mission;
    const updatedPlayers = missionData.registeredPlayers.map(p => {
        if (p.id === playerId) {
            const newStatus = p.paymentStatus === 'Paid' ? 'Unpaid' : 'Paid';
            const newMethod = newStatus === 'Paid' ? (p.paymentMethod === 'Unspecified' ? 'Cash' : p.paymentMethod) : 'Unspecified';
            return { ...p, paymentStatus: newStatus, paymentMethod: newMethod };
        }
        return p;
    });
    await updateDoc(missionRef, { registeredPlayers: updatedPlayers });
};

export const addMissionLogEvent = async (log: Omit<MissionLogEvent, 'id'>) => {
    await addDoc(collection(db, 'missionLogs'), log);
};

export const finalizeScores = async (missionId: string) => {
    const missionDocRef = doc(db, 'missions', missionId);
    const missionDoc = await getDoc(missionDocRef);
    if(!missionDoc.exists()) return;
    const mission = missionDoc.data() as Mission;

    const logsQuery = query(collection(db, 'missionLogs'), where('missionId', '==', missionId), where('type', '==', 'elimination'));
    const logsSnapshot = await getDocs(logsQuery);

    const penaltyMap = new Map<string, number>();
    logsSnapshot.docs.forEach(logDoc => {
        const log = logDoc.data() as MissionLogEvent;
        if(log.playerId) {
            penaltyMap.set(log.playerId, (penaltyMap.get(log.playerId) || 0) + mission.deathPenalty);
        }
    });

    for (const [playerId, penalty] of penaltyMap.entries()) {
        const playerRef = doc(db, 'players', playerId);
        const playerDoc = await getDoc(playerRef);
        if (playerDoc.exists()) {
            const player = playerDoc.data() as Player;
            const newXp = player.xp - penalty;
            await updateDoc(playerRef, { xp: newXp });
            await checkAndPromotePlayer({ ...player, id: playerId, xp: newXp });
        }
    }
};

export const updatePlayerXP = async (playerId: string, xpChange: number) => {
    const playerRef = doc(db, 'players', playerId);
    const playerDoc = await getDoc(playerRef);
    if (playerDoc.exists()) {
        const player = playerDoc.data() as Player;
        const newXp = player.xp + xpChange;
        await updateDoc(playerRef, { xp: newXp });
        await checkAndPromotePlayer({ ...player, id: playerId, xp: newXp });
    }
};

export const addPlayer = async (player: Omit<Player, 'id'>): Promise<string> => {
    const docRef = await addDoc(collection(db, 'players'), player);
    return docRef.id;
};

export const updatePlayer = async (playerId: string, playerData: Partial<Omit<Player, 'id'>>) => {
    const playerRef = doc(db, 'players', playerId);
    await updateDoc(playerRef, playerData);
};

export const resetPlayerPin = async (playerId: string, newPin: string) => {
    await updateDoc(doc(db, 'players', playerId), { pin: newPin });
};

export const promotePlayer = async (playerId: string, newRank: string) => {
    await updateDoc(doc(db, 'players', playerId), { rank: newRank });
};

export const suspendPlayer = async (playerId: string) => {
    const playerRef = doc(db, 'players', playerId);
    const playerDoc = await getDoc(playerRef);
    if (playerDoc.exists()) {
        const currentStatus = playerDoc.data().status;
        await updateDoc(playerRef, { status: currentStatus === 'suspended' ? 'active' : 'suspended' });
    }
};

export const sendBroadcast = async (message: string) => {
    await addDoc(collection(db, 'broadcasts'), {
        message,
        timestamp: new Date().toISOString(),
    });
};

export async function addLocation(location: Omit<LocationType, 'id'>) {
    const locationData = { ...location };
    if (!locationData.mapUrl) delete (locationData as Partial<LocationType>).mapUrl;
    if (!locationData.imageUrl) delete (locationData as Partial<LocationType>).imageUrl;
    await addDoc(collection(db, 'locations'), locationData);
};

export const deleteLocation = async (locationId: string) => {
    await deleteDoc(doc(db, 'locations', locationId));
};

export async function addMissionType(missionType: Omit<MissionType, 'id'>) {
    const typeData = { 
        ...missionType,
        isDeleted: false, 
        xpActions: missionType.xpActions.map(a => ({action: a.action, value: a.value})) // Ensure plain object
    };
    if (!typeData.imageUrl) delete (typeData as Partial<MissionType>).imageUrl;
    await addDoc(collection(db, 'missionTypes'), typeData);
};

export const updateMissionType = async (typeId: string, data: Partial<MissionType>) => {
    await updateDoc(doc(db, 'missionTypes', typeId), data);
}

export const deleteMissionType = async (typeId: string, permanent: boolean = false) => {
    if (permanent) {
        await deleteDoc(doc(db, 'missionTypes', typeId));
    } else {
        await updateDoc(doc(db, 'missionTypes', typeId), { isDeleted: true });
    }
};

export async function addMissionTheme(missionTheme: Omit<Theme, 'id'>) {
    const themeData = { 
        ...missionTheme,
        isDeleted: false, 
        xpActions: missionTheme.xpActions.map(a => ({action: a.action, value: a.value})) // Ensure plain object
    };
    if (!themeData.imageUrl) delete (themeData as Partial<Theme>).imageUrl;
    await addDoc(collection(db, 'missionThemes'), themeData);
};

export const updateMissionTheme = async (themeId: string, data: Partial<Theme>) => {
    await updateDoc(doc(db, 'missionThemes', themeId), data);
};

export const deleteMissionTheme = async (themeId: string, permanent: boolean = false) => {
    if (permanent) {
        await deleteDoc(doc(db, 'missionThemes', themeId));
    } else {
        await updateDoc(doc(db, 'missionThemes', themeId), { isDeleted: true });
    }
};

export async function addRequiredGearItem(item: Omit<RequiredGearItem, 'id'>) {
    const itemData = { ...item };
    if (!itemData.imageUrl) delete (itemData as Partial<RequiredGearItem>).imageUrl;
    await addDoc(collection(db, 'requiredGearItems'), itemData);
};

export const deleteRequiredGearItem = async (itemId: string) => {
    await deleteDoc(doc(db, 'requiredGearItems', itemId));
};

// Marketing / Generated Asset Functions
export const addGeneratedAsset = async (asset: Omit<GeneratedAsset, 'id'>) => {
    await addDoc(collection(db, 'generatedAssets'), asset);
};

// INVENTORY SERVICE FUNCTIONS
export const addInventoryItem = async (item: Omit<InventoryItem, 'id'>): Promise<string> => {
    const docRef = await addDoc(collection(db, 'inventory'), item);
    return docRef.id;
};

export const updateInventoryItem = async (itemId: string, itemData: Partial<InventoryItem>) => {
    const itemRef = doc(db, 'inventory', itemId);
    const updateData = { ...itemData };

    // Recalculate derived fields if necessary
    const itemDoc = await getDoc(itemRef);
    if (itemDoc.exists()) {
        const currentItem = itemDoc.data() as InventoryItem;
        
        const quantity_total = updateData.quantity_total ?? currentItem.quantity_total;
        const quantity_checked_out = updateData.quantity_checked_out ?? currentItem.quantity_checked_out;
        const quantity_damaged = updateData.quantity_damaged ?? currentItem.quantity_damaged;
        
        const quantity_available = quantity_total - quantity_checked_out - quantity_damaged;
        updateData.quantity_available = quantity_available;
        
        const condition = updateData.condition ?? currentItem.condition;
        updateData.status = condition === 'Damaged' || condition === 'Maintenance' 
            ? condition
            : quantity_available > 0 ? 'Available' : 'In Use';

        updateData.low_stock = quantity_available <= 2;
    }
    
    await updateDoc(itemRef, updateData);
};

export const deleteInventoryItem = async (itemId: string) => {
    await deleteDoc(doc(db, 'inventory', itemId));
};

// -- SETTINGS --
export const getSettings = async (): Promise<{ [key: string]: any }> => {
    const settingsRef = doc(db, 'app_settings', 'global');
    const docSnap = await getDoc(settingsRef);
    if (docSnap.exists()) {
        return docSnap.data();
    }
    // Return default settings if none are found
    return {
        companyName: "BOSJOL Tactical Ops",
        companySlogan: "Squad management and mission planning for airsoft enthusiasts.",
        logoUrl: "",
        defaultCommander: "Cmdr. van der Merwe",
        defaultGameFee: 250,
        defaultDeathPenalty: 10,
    };
};

export const updateSettings = async (settings: { [key: string]: any }) => {
    const settingsRef = doc(db, 'app_settings', 'global');
    await setDoc(settingsRef, settings, { merge: true });
};

export const getRanks = async (): Promise<Rank[]> => {
    const snapshot = await getDocs(query(collection(db, 'ranks')));
    if (snapshot.empty) {
        // If no ranks in DB, populate from mock data and return that
        const batch = writeBatch(db);
        mockRanks.forEach((rank, index) => {
            const rankRef = doc(db, 'ranks', `rank_${index}`);
            batch.set(rankRef, rank);
        });
        await batch.commit();
        return mockRanks.map((r, i) => ({...r, id: `rank_${i}`}));
    }
    const ranks = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Rank));
    return ranks.sort((a, b) => a.xp - b.xp);
};

export const updateRank = async (rankId: string, data: Partial<Rank>) => {
    const rankRef = doc(db, 'ranks', rankId);
    await updateDoc(rankRef, data);
};
