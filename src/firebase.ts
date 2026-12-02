import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { initializeApp } from "firebase/app";

const firebaseConfig = {
  apiKey: "AIzaSyAk3qCK4jCgfNu9ZgqPWTWDfTba5xED75g",
  authDomain: "brew-portal-daf31.firebaseapp.com",
  projectId: "brew-portal-daf31",
  storageBucket: "brew-portal-daf31.firebasestorage.app",
  messagingSenderId: "4372348636",
  appId: "1:4372348636:web:e62baad2ccd88d283cfe19",
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
export const auth = getAuth(app);

export default db;
