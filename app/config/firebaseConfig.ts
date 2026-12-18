import { initializeApp } from "firebase/app";
import { connectAuthEmulator, getAuth } from "firebase/auth";
import { connectFirestoreEmulator, getFirestore } from "firebase/firestore";
import { Platform } from "react-native";

const USE_FIREBASE_EMULATOR =
  process.env.EXPO_PUBLIC_USE_FIREBASE_EMULATOR === "true";
const EMULATOR_PROJECT_ID = "demo-teliet-test";

if (USE_FIREBASE_EMULATOR && !__DEV__) {
  throw new Error(
    "Firebase Emulator mode is only allowed in an Expo development build."
  );
}

const missingFirebaseConfig = [
  ["EXPO_PUBLIC_FIREBASE_API_KEY", process.env.EXPO_PUBLIC_FIREBASE_API_KEY],
  ["EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN", process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN],
  ["EXPO_PUBLIC_FIREBASE_PROJECT_ID", process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID],
  ["EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET", process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET],
  ["EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID", process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID],
  ["EXPO_PUBLIC_FIREBASE_APP_ID", process.env.EXPO_PUBLIC_FIREBASE_APP_ID],
].filter(([, value]) => !value);

if (missingFirebaseConfig.length > 0) {
  throw new Error(
    `Missing Firebase config: ${missingFirebaseConfig
      .map(([name]) => name)
      .join(", ")}. Copy .env.example to .env.local and fill in your Firebase web app settings.`
  );
}

const productionFirebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY!,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN!,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID!,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET!,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID!,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID!,
  ...(process.env.EXPO_PUBLIC_FIREBASE_MEASUREMENT_ID
    ? { measurementId: process.env.EXPO_PUBLIC_FIREBASE_MEASUREMENT_ID }
    : {}),
};

// Use a demo project ID and non-production bucket in emulator mode. Auth and
// Firestore are explicitly routed to their local emulators below.
const firebaseConfig = USE_FIREBASE_EMULATOR
  ? {
      ...productionFirebaseConfig,
      projectId: EMULATOR_PROJECT_ID,
      authDomain: `${EMULATOR_PROJECT_ID}.firebaseapp.com`,
      storageBucket: `${EMULATOR_PROJECT_ID}.firebasestorage.app`,
    }
  : productionFirebaseConfig;

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

if (USE_FIREBASE_EMULATOR) {
  const emulatorHost =
    process.env.EXPO_PUBLIC_FIREBASE_EMULATOR_HOST ||
    (Platform.OS === "android" ? "10.0.2.2" : "127.0.0.1");

  // These must be connected before app code makes Auth or Firestore requests.
  connectAuthEmulator(auth, `http://${emulatorHost}:9099`);
  connectFirestoreEmulator(db, emulatorHost, 8080);

  console.info(
    `[Firebase] Emulator mode enabled (project ${EMULATOR_PROJECT_ID}, host ${emulatorHost}).`
  );
}

export { auth, db };

