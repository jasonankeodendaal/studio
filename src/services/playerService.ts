
import { db } from "@/lib/firebase/config";
import { doc, updateDoc, serverTimestamp, collection, addDoc } from "firebase/firestore";

export const updatePlayerXP = async (playerId: string, newXp: number) => {
    const playerRef = doc(db, "players", playerId);
    await updateDoc(playerRef, { xp: newXp });

    const playerDoc = (await (await playerRef.get()).data())
    const feedCollection = collection(db, "feed");
    await addDoc(feedCollection, {
        message: `XP updated for ${playerDoc?.codename}. New total: ${newXp}`,
        timestamp: serverTimestamp()
    });
};

export const promotePlayer = async (playerId: string, newRank: string) => {
    const playerRef = doc(db, "players", playerId);
    await updateDoc(playerRef, { rank: newRank });

    const playerDoc = (await (await playerRef.get()).data())
    const feedCollection = collection(db, "feed");
    await addDoc(feedCollection, {
        message: `${playerDoc?.codename} promoted to ${newRank}!`,
        timestamp: serverTimestamp()
    });
};

export const suspendPlayer = async (playerId: string) => {
    const playerRef = doc(db, "players", playerId);
    await updateDoc(playerRef, { status: 'suspended' });

    const playerDoc = (await (await playerRef.get()).data())
    const feedCollection = collection(db, "feed");
    await addDoc(feedCollection, {
        message: `Player ${playerDoc?.codename} has been suspended.`,
        timestamp: serverTimestamp()
    });
}
