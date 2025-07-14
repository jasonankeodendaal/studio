
import { db } from "@/lib/firebase/config";
import type { Mission, Player } from "@/lib/types";
import { collection, addDoc, serverTimestamp, doc, deleteDoc, updateDoc, arrayUnion, getDoc, arrayRemove, writeBatch, getDocs, query, where, increment } from "firebase/firestore";
import { MissionLogEvent } from "@/components/admin/mission/mission-log";
import type { RegisteredPlayer } from "@/components/admin/mission/registered-players";

export const addMission = async (mission: Omit<Mission, 'id'>) => {
    try {
        const missionCollection = collection(db, "missions");
        const docRef = await addDoc(missionCollection, { ...mission, createdAt: serverTimestamp() });

        const feedCollection = collection(db, "feed");
        await addDoc(feedCollection, {
            message: `New mission created: ${mission.name}`,
            timestamp: serverTimestamp()
        });
        return docRef.id;
    } catch (error) {
        console.error("Error adding mission: ", error);
        throw new Error("Could not add mission.");
    }
}

export const updateMission = async (missionId: string, missionData: Omit<Mission, 'id'>) => {
    const missionRef = doc(db, "missions", missionId);
    await updateDoc(missionRef, missionData);
};

export const deleteMission = async (missionId: string) => {
    try {
        // Also delete associated logs
        const logsQuery = query(collection(db, "missionLogs"), where("missionId", "==", missionId));
        const logsSnapshot = await getDocs(logsQuery);
        const batch = writeBatch(db);
        logsSnapshot.forEach(doc => {
            batch.delete(doc.ref);
        });
        
        const missionRef = doc(db, "missions", missionId);
        batch.delete(missionRef);
        
        await batch.commit();

    } catch (error) {
        console.error("Error deleting mission: ", error);
        throw new Error("Could not delete mission.");
    }
}


export const updateMissionStatus = async (missionId: string, status: "Upcoming" | "Active" | "Completed") => {
    const missionRef = doc(db, "missions", missionId);
    await updateDoc(missionRef, { status });
};

export const registerPlayer = async (missionId: string, registration: RegisteredPlayer) => {
    const missionRef = doc(db, "missions", missionId);
    await updateDoc(missionRef, {
        registeredPlayers: arrayUnion(registration)
    });
};

export const removePlayer = async (missionId: string, playerId: string) => {
    const missionDoc = await getDoc(doc(db, "missions", missionId));
    if (missionDoc.exists()) {
        const mission = missionDoc.data() as Mission;
        const playerToRemove = mission.registeredPlayers.find(p => p.id === playerId);
        if (playerToRemove) {
            await updateDoc(doc(db, "missions", missionId), {
                registeredPlayers: arrayRemove(playerToRemove)
            });
        }
    }
};

export const updatePlayerXP = async (playerId: string, newXp: number) => {
    const playerRef = doc(db, "players", playerId);
    await updateDoc(playerRef, { xp: newXp });
};

export const addMissionLogEvent = async (log: Omit<MissionLogEvent, 'id'>) => {
    await addDoc(collection(db, "missionLogs"), log);
};

export const finalizeScores = async (missionId: string, deathPenalty: number) => {
    const q = query(collection(db, "missionLogs"), where("missionId", "==", missionId), where("type", "==", "elimination"));
    const querySnapshot = await getDocs(q);
    
    const penalties: { [key: string]: number } = {};

    querySnapshot.forEach(doc => {
        const log = doc.data() as MissionLogEvent;
        if (log.playerId) {
            penalties[log.playerId] = (penalties[log.playerId] || 0) + 1;
        }
    });

    const batch = writeBatch(db);
    for (const playerId in penalties) {
        const playerRef = doc(db, "players", playerId);
        const totalPenalty = penalties[playerId] * deathPenalty;
        batch.update(playerRef, { xp: increment(-totalPenalty) });
    }

    await batch.commit();
};
