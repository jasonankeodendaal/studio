'use server';

import '@/ai/dev';
import { db } from "@/lib/firebase/config";
import { doc, updateDoc, serverTimestamp, collection, addDoc, getDoc, setDoc } from "firebase/firestore";

export const updatePlayerXP = async (playerId: string, newXp: number) => {
    const playerRef = doc(db, "players", playerId);
    await updateDoc(playerRef, { xp: newXp });

    const playerDocSnap = await getDoc(playerRef);
    if(playerDocSnap.exists()) {
        const playerDoc = playerDocSnap.data();
        const feedCollection = collection(db, "feed");
        await addDoc(feedCollection, {
            message: `XP updated for ${playerDoc?.codename}. New total: ${newXp}`,
            timestamp: serverTimestamp()
        });
    }
};

export const promotePlayer = async (playerId: string, newRank: string) => {
    const playerRef = doc(db, "players", playerId);
    await updateDoc(playerRef, { rank: newRank });
    
    const playerDocSnap = await getDoc(playerRef);
    if(playerDocSnap.exists()) {
        const playerDoc = playerDocSnap.data();
        const feedCollection = collection(db, "feed");
        await addDoc(feedCollection, {
            message: `${playerDoc?.codename} promoted to ${newRank}!`,
            timestamp: serverTimestamp()
        });
    }
};

export const suspendPlayer = async (playerId: string) => {
    const playerRef = doc(db, "players", playerId);
    await updateDoc(playerRef, { status: 'suspended' });
    
    const playerDocSnap = await getDoc(playerRef);
    if(playerDocSnap.exists()) {
        const playerDoc = playerDocSnap.data();
        const feedCollection = collection(db, "feed");
        await addDoc(feedCollection, {
            message: `Player ${playerDoc?.codename} has been suspended.`,
            timestamp: serverTimestamp()
        });
    }
}

export const getCommandersLog = async (): Promise<string> => {
    const configRef = doc(db, "app_config", "commanders_log");
    const docSnap = await getDoc(configRef);
    if (docSnap.exists()) {
        return docSnap.data().notes || "";
    }
    return "";
};

export const saveCommandersLog = async (notes: string) => {
    const configRef = doc(db, "app_config", "commanders_log");
    await setDoc(configRef, { notes, lastUpdated: serverTimestamp() });
};
