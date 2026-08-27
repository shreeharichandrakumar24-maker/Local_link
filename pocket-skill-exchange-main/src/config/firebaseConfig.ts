// Firebase Configuration Template
// Replace these values with your Firebase project config
// See: https://firebase.google.com/docs/web/setup

/*
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID",
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export default app;
*/

// To connect Firebase later:
// 1. npm install firebase
// 2. Uncomment above and fill in your config
// 3. Replace mock data calls in AuthContext and pages with Firebase calls
// 4. Use getAuth() for authentication
// 5. Use getFirestore() for skill/review data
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


export const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);

export const db = getFirestore(app);


