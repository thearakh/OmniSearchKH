import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getFunctions } from "firebase/functions";
import { getMessaging } from "firebase/messaging";

// Standard Firebase configuration object. 
// USER should replace this with their actual project credentials.
const firebaseConfig = {
  apiKey: "AIzaSyCLYo-GqHLDvOOIHYr4x9WUvl7NB8GdOXo",
  authDomain: "omnisearchkh.firebaseapp.com",
  projectId: "omnisearchkh",
  storageBucket: "omnisearchkh.firebasestorage.app",
  messagingSenderId: "616512741063",
  appId: "1:616512741063:web:f5c4306920ccd64919a8e2"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const functions = getFunctions(app);
export const messaging = getMessaging(app);

export default app;
