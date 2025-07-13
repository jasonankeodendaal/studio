
import { db } from "@/lib/firebase/config";
import type { Mission } from "@/lib/types";
import { collection, addDoc, serverTimestamp, doc, deleteDoc } from "firebase/firestore";

export const addMission = async (mission: Omit<Mission, 'id'>) => {
    try {
        const missionCollection = collection(db, "missions");
        await addDoc(missionCollection, { ...mission, createdAt: serverTimestamp() });

        const feedCollection = collection(db, "feed");
        await addDoc(feedCollection, {
            message: `New mission created: ${mission.name}`,
            timestamp: serverTimestamp()
        });
    } catch (error) {
        console.error("Error adding mission: ", error);
        throw new Error("Could not add mission.");
    }
}

export const deleteMission = async (missionId: string) => {
    try {
        const missionRef = doc(db, "missions", missionId);
        await deleteDoc(missionRef);
    } catch (error) {
        console.error("Error deleting mission: ", error);
        throw new Error("Could not delete mission.");
    }
}
