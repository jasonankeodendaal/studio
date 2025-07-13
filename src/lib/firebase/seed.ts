
import { initializeApp, getApps } from "firebase/app";
import { getFirestore, collection, writeBatch, doc } from "firebase/firestore";
import 'dotenv/config'

import { missions as mockMissions, players as mockPlayers, ranks as mockRanks } from "../mock-data";
import { MissionType, Theme } from "@/components/admin/manage-mission-types";
import { LocationType } from "@/app/admin/page";

const firebaseConfig = {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

if (!getApps().length) {
  initializeApp(firebaseConfig);
}

const db = getFirestore();

const missionTypes: Omit<MissionType, "id">[] = [
    {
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

const missionThemes: Omit<Theme, "id">[] = [
    {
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

const locations: Omit<LocationType, "id">[] = [
    { name: "Blackwood Forest", address: "123 Forest Drive", mapUrl: "https://maps.app.goo.gl/", imageUrl: "https://placehold.co/600x400.png" },
    { name: "Delta Industrial Park", address: "456 Industrial Ave", imageUrl: "https://placehold.co/600x400.png" },
    { name: "Aridian Wastes", address: "789 Desert Road", imageUrl: "https://placehold.co/600x400.png" },
];

async function seedDatabase() {
  console.log("Starting to seed database...");
  const batch = writeBatch(db);

  // Seed Missions
  mockMissions.forEach((mission) => {
    const { id, icon, ...missionData } = mission;
    const missionRef = doc(db, "missions", id);
    batch.set(missionRef, missionData);
  });
  console.log(`${mockMissions.length} missions prepared.`);

  // Seed Players
  mockPlayers.forEach((player) => {
    const { id, ...playerData } = player;
    const playerRef = doc(db, "players", id);
    batch.set(playerRef, playerData);
  });
  console.log(`${mockPlayers.length} players prepared.`);

  // Seed Ranks
  mockRanks.forEach((rank) => {
    const { icon, ...rankData } = rank;
    const rankRef = doc(collection(db, "ranks"), rank.name);
    batch.set(rankRef, rankData);
  });
  console.log(`${mockRanks.length} ranks prepared.`);

  // Seed Mission Types
  missionTypes.forEach((type) => {
      const typeRef = doc(collection(db, 'missionTypes'), type.name);
      batch.set(typeRef, type);
  });
  console.log(`${missionTypes.length} mission types prepared.`);

  // Seed Mission Themes
  missionThemes.forEach((theme) => {
      const themeRef = doc(collection(db, 'missionThemes'), theme.name);
      batch.set(themeRef, theme);
  });
  console.log(`${missionThemes.length} mission themes prepared.`);

  // Seed Locations
  locations.forEach((location) => {
      const locRef = doc(collection(db, 'locations'), location.name);
      batch.set(locRef, location);
  });
  console.log(`${locations.length} locations prepared.`);


  try {
    await batch.commit();
    console.log("Database seeded successfully!");
  } catch (error) {
    console.error("Error seeding database:", error);
  }
}

seedDatabase();
