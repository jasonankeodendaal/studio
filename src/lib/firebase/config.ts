
// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { getAuth } from "firebase/auth";

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
    apiKey: "AIzaSyBp5LuEpRV9Dc6-Qyq1WR1RiVIc2XXfaAw",
    authDomain: "bosjol-tactical-57def.firebaseapp.com",
    projectId: "bosjol-tactical-57def",
    storageBucket: "bosjol-tactical-57def.firebasestorage.app",
    messagingSenderId: "828939140856",
    appId: "1:828939140856:web:64f4bef1393936cfe9850d"
  };

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const db = getFirestore(app);
const storage = getStorage(app);
const auth = getAuth(app);

export { app, db, storage, auth };
