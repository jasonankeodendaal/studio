
"use client";

import * as React from 'react';
import { db, storage } from '@/lib/firebase/config';
import { collection, doc, onSnapshot, addDoc, updateDoc, deleteDoc, setDoc, getDocs, query, where } from 'firebase/firestore';
import { ref, uploadString, getDownloadURL, deleteObject } from 'firebase/storage';
import type { Broadcast, Mission, Player, Rank, RequiredGearItem, RegisteredPlayer } from "@/lib/types";
import { MissionType, Theme } from "@/components/admin/manage-mission-types";
import type { LocationType } from "@/app/admin/page";
import type { MissionLogEvent } from "@/components/admin/mission/mission-log";
import { ranks as mockRanks } from "@/lib/mock-data";


type CollectionData<T> = {
    [key: string]: T[];
};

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

const collectionsToFetch = [
    'missions',
    'players',
    'missionTypes',
    'missionThemes',
    'locations',
    'requiredGearItems',
    'missionLogs',
    'broadcasts'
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


// --- Data Hooks ---
export function useData() {
    const [data, setData] = React.useState<AppData>({
        missions: [],
        players: [],
        missionTypes: [],
        missionThemes: [],
        locations: [],
        requiredGearItems: [],
        missionLogs: [],
        broadcasts: [],
    });
    const [dataLoaded, setDataLoaded] = React.useState(false);

    React.useEffect(() => {
        const unsubscribes = collectionsToFetch.map(collectionName => {
            const q = collection(db, collectionName);
            return onSnapshot(q, (querySnapshot) => {
                const items = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as any[];
                setData(prevData => ({
                    ...prevData,
                    [collectionName]: items,
                }));
                 if (!dataLoaded) setDataLoaded(true);
            }, (error) => {
                console.error(`Error fetching ${collectionName}:`, error);
                // If there's an error (e.g., missing permissions), we can still mark data as "loaded" to stop the spinner
                if (!dataLoaded) setDataLoaded(true);
            });
        });

        return () => unsubscribes.forEach(unsub => unsub());
    }, [dataLoaded]); // Rerun only if dataLoaded state changes, which it won't after the first load.

    return { ...data, dataLoaded };
}


// --- Service Functions ---

const generateId = (prefix: string) => `${prefix}-${new Date().getTime()}-${Math.random().toString(36).substr(2, 9)}`;

export const uploadImage = async (file: File, path: string): Promise<string> => {
  // For production, use Firebase Storage. For this prototype, we'll keep using Data URIs
  // to avoid CORS and storage rule setup for users.
  // The UI will still show "uploading" but it's an instant conversion.
   return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = (error) => reject(error);
        reader.readAsDataURL(file);
    });

  // --- Real Firebase Storage Implementation (for reference) ---
  /*
  const storageRef = ref(storage, path);
  const snapshot = await uploadBytes(file, storageRef);
  const downloadURL = await getDownloadURL(snapshot.ref);
  return downloadURL;
  */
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
    
    // Also delete associated mission logs
    const logsQuery = query(collection(db, 'missionLogs'), where('missionId', '==', missionId));
    const logsSnapshot = await getDocs(logsQuery);
    logsSnapshot.forEach(async (logDoc) => {
        await deleteDoc(doc(db, 'missionLogs', logDoc.id));
    });
};

export const cloneMissionService = async (missionData: Omit<Mission, 'id'>): Promise<string> => {
    return addMission(missionData);
};

export const updateMissionStatus = async (missionId: string, status: "Upcoming" | "Active" | "Completed") => {
    const missionRef = doc(db, 'missions', missionId);
    await updateDoc(missionRef, { status });
};

export const registerPlayer = async (missionId: string, registration: RegisteredPlayer) => {
    const missionRef = doc(db, 'missions', missionId);
    const data = (await getDocs(query(collection(db, 'missions'), where('__name__', '==', missionId)))).docs[0].data() as Mission;
    const existingPlayers = data.registeredPlayers || [];
    if (!existingPlayers.some(p => p.id === registration.id)) {
        await updateDoc(missionRef, { registeredPlayers: [...existingPlayers, registration] });
    }
};

export const removePlayer = async (missionId: string, playerId: string) => {
    const missionRef = doc(db, 'missions', missionId);
    const data = (await getDocs(query(collection(db, 'missions'), where('__name__', '==', missionId)))).docs[0].data() as Mission;
    const updatedPlayers = data.registeredPlayers.filter(p => p.id !== playerId);
    await updateDoc(missionRef, { registeredPlayers: updatedPlayers });
};

export const togglePlayerPaymentStatus = async (missionId: string, playerId: string) => {
    const missionRef = doc(db, 'missions', missionId);
    const data = (await getDocs(query(collection(db, 'missions'), where('__name__', '==', missionId)))).docs[0].data() as Mission;
    const updatedPlayers = data.registeredPlayers.map(p => {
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
    const missionQuery = query(collection(db, 'missions'), where('__name__', '==', missionId));
    const missionSnapshot = await getDocs(missionQuery);
    if(missionSnapshot.empty) return;
    const mission = missionSnapshot.docs[0].data() as Mission;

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
        const playerSnapshot = (await getDocs(query(collection(db, 'players'), where('__name__', '==', playerId)))).docs[0];
        if (playerSnapshot.exists()) {
            const player = playerSnapshot.data() as Player;
            const newXp = player.xp - penalty;
            await updateDoc(playerRef, { xp: newXp });
            await checkAndPromotePlayer({ ...player, xp: newXp });
        }
    }
};

export const updatePlayerXP = async (playerId: string, xpChange: number) => {
    const playerRef = doc(db, 'players', playerId);
    const playerSnapshot = (await getDocs(query(collection(db, 'players'), where('__name__', '==', playerId)))).docs[0];
    if (playerSnapshot.exists()) {
        const player = playerSnapshot.data() as Player;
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
    const playerSnapshot = (await getDocs(query(collection(db, 'players'), where('__name__', '==', playerId)))).docs[0];
    if (playerSnapshot.exists()) {
        const currentStatus = playerSnapshot.data().status;
        await updateDoc(playerRef, { status: currentStatus === 'suspended' ? 'active' : 'suspended' });
    }
};

export const sendBroadcast = async (message: string) => {
    await addDoc(collection(db, 'broadcasts'), {
        message,
        timestamp: new Date().toISOString(),
    });
};

export const addLocation = async (location: Omit<LocationType, 'id'>) => {
    await addDoc(collection(db, 'locations'), location);
};

export const deleteLocation = async (locationId: string) => {
    await deleteDoc(doc(db, 'locations', locationId));
};

export const addMissionType = async (missionType: Omit<MissionType, 'id'>) => {
    await addDoc(collection(db, 'missionTypes'), missionType);
};

export const deleteMissionType = async (typeId: string) => {
    await deleteDoc(doc(db, 'missionTypes', typeId));
};

export const addMissionTheme = async (missionTheme: Omit<Theme, 'id'>) => {
    await addDoc(collection(db, 'missionThemes'), missionTheme);
};

export const deleteMissionTheme = async (themeId: string) => {
    await deleteDoc(doc(db, 'missionThemes', themeId));
};

export const addRequiredGearItem = async (item: Omit<RequiredGearItem, 'id'>) => {
    await addDoc(collection(db, 'requiredGearItems'), item);
};

export const deleteRequiredGearItem = async (itemId: string) => {
    await deleteDoc(doc(db, 'requiredGearItems', itemId));
};
