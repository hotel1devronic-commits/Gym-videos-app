import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

// TODO: Replace with your actual Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBK9eY8GqXiIKFemFoE8vYYTAecjlELNkM",
  authDomain: "hotel-app-24104.firebaseapp.com",
  projectId: "hotel-app-24104",
  storageBucket: "hotel-app-24104.firebasestorage.app",
  messagingSenderId: "822001307029",
  appId: "1:822001307029:web:efc41a4c83952f64227a9c",
  measurementId: "G-FFPDNHFZEW"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
