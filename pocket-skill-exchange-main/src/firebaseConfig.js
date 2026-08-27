import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
    apiKey: "AIzaSyC0l9QoDRFG6Vd0EaWbjjGrcRKrkPDD5P0",
    authDomain: "breaking-bugs.firebaseapp.com",
    projectId: "breaking-bugs",
    storageBucket: "breaking-bugs.firebasestorage.app",
    messagingSenderId: "513709456133",
    appId: "1:513709456133:web:f8bf5866016947419dd56c"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
