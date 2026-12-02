import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBD6oiFMy7QcHz4fXJb46fXEBY63m-gugY",
  authDomain: "tolethub-c5a95.firebaseapp.com",
  projectId: "tolethub-c5a95",
  storageBucket: "tolethub-c5a95.firebasestorage.app",
  messagingSenderId: "402867448708",
  appId: "1:402867448708:web:ca74e3007cc4121f88cbd1",
  measurementId: "G-5Y76ZM2Q1D",
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

export const auth = getAuth(app);
export const db = getFirestore(app);