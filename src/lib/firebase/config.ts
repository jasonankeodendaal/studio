
// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp, type FirebaseApp } from "firebase/app";
import { getFirestore, type Firestore } from "firebase/firestore";
import { getStorage, type FirebaseStorage } from "firebase/storage";
import { getAuth, signInAnonymously, type Auth } from "firebase/auth";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAW-nJWtuVeAN3WxWYAh4__owQNLk2bmLQ",
  authDomain: "bosjol-tactical-57def.firebaseapp.com",
  projectId: "bosjol-tactical-57def",
  storageBucket: "bosjol-tactical-57def.appspot.com",
  messagingSenderId: "828939140856",
  appId: "1:828939140856:web:64f4bef1393936cfe9850d"
};

// --- Singleton pattern to ensure Firebase is initialized only once ---
let app: FirebaseApp;
let auth: Auth;
let db: Firestore;
let storage: FirebaseStorage;
let authPromise: Promise<void> | null = null;

function initializeFirebase() {
    if (!getApps().length) {
        app = initializeApp(firebaseConfig);
        auth = getAuth(app);
        db = getFirestore(app);
        storage = getStorage(app);
        // Start the anonymous sign-in process
        authPromise = signInAnonymously(auth).then(() => {}).catch((error) => {
            console.error("Anonymous sign-in failed:", error);
            // Even if it fails, we resolve the promise to not block the app
            authPromise = null; 
        });
    } else {
        app = getApp();
        auth = getAuth(app);
        db = getFirestore(app);
        storage = getStorage(app);
    }
}

// Call initialization immediately
initializeFirebase();

// --- Asynchronous getter for Firebase services ---
// This ensures that any service call will wait for authentication to complete.
async function getFirebaseServices() {
    // If authPromise exists, it means sign-in is in progress. Wait for it.
    if (authPromise) {
        await authPromise;
    }
    return { app, db, storage, auth };
}

export { getFirebaseServices, app, db, storage, auth };
