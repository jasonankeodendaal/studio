
import { db } from "@/lib/firebase/config";
import { collection, addDoc, doc, setDoc, deleteDoc } from "firebase/firestore";
import type { LocationType } from "@/app/admin/page";
import type { MissionType, Theme } from "@/components/admin/manage-mission-types";

// Locations
export const addLocation = async (location: Omit<LocationType, 'id'>) => {
    // We use the location name as the document ID for easy querying and uniqueness
    const locationRef = doc(db, "locations", location.name);
    await setDoc(locationRef, location);
}

export const deleteLocation = async (locationId: string) => {
    const locationRef = doc(db, "locations", locationId);
    await deleteDoc(locationRef);
}

// Mission Types
export const addMissionType = async (missionType: Omit<MissionType, 'id'>) => {
    const typeRef = doc(db, "missionTypes", missionType.name);
    await setDoc(typeRef, missionType);
}

export const deleteMissionType = async (typeName: string) => {
    const typeRef = doc(db, "missionTypes", typeName);
    await deleteDoc(typeRef);
}

// Mission Themes
export const addMissionTheme = async (missionTheme: Omit<Theme, 'id'>) => {
    const themeRef = doc(db, "missionThemes", missionTheme.name);
    await setDoc(themeRef, missionTheme);
}

export const deleteMissionTheme = async (themeName: string) => {
    const themeRef = doc(db, "missionThemes", themeName);
    await deleteDoc(themeRef);
}
