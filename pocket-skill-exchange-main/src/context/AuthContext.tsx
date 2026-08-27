import React, { createContext, useContext, useState, useEffect } from "react";
import type { User } from "@/data/mockData";
import { auth, db } from "@/firebaseConfig";
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from "firebase/auth";
import { doc, setDoc, getDoc, onSnapshot } from "firebase/firestore";

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  register: (
    name: string,
    email: string,
    password: string,
    role: "provider" | "seeker" | "both",
    location: string
  ) => Promise<boolean>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {

  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Restore session when page reloads
  useEffect(() => {

    let userUnsub: (() => void) | undefined;

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {

      if (firebaseUser) {
        const userRef = doc(db, "users", firebaseUser.uid);
        
        // Use onSnapshot to instantly detect database changes (like credit updates)
        userUnsub = onSnapshot(userRef, (userDoc) => {
          if (userDoc.exists()) {
            setUser({
              id: firebaseUser.uid,
              ...(userDoc.data() as Omit<User, "id">),
            });
          }
          setLoading(false);
        });

      } else {
        setUser(null);
        setLoading(false);
      }

    });

    return () => {
      unsubscribe();
      if (userUnsub) userUnsub();
    }

  }, []);

  const login = async (email: string, password: string): Promise<boolean> => {
    try {

      const res = await signInWithEmailAndPassword(auth, email, password);

      const userDoc = await getDoc(doc(db, "users", res.user.uid));

      if (userDoc.exists()) {

        setUser({
          id: res.user.uid,
          ...(userDoc.data() as Omit<User, "id">),
        });

      }

      return true;

    } catch (error) {

      console.error(error);
      return false;

    }
  };

  const register = async (
    name: string,
    email: string,
    password: string,
    role: "provider" | "seeker" | "both",
    location: string
  ): Promise<boolean> => {

    try {

      const res = await createUserWithEmailAndPassword(auth, email, password);

      const newUser = {
        name,
        email,
        role,
        location,
        avatar: "",
        bio: "",
        rating: 0,
        joinedAt: new Date().toISOString().split("T")[0],
        skillCredits: 50, // Sign-up bonus
      };

      await setDoc(doc(db, "users", res.user.uid), newUser);

      setUser({
        id: res.user.uid,
        ...newUser,
      });

      return true;

    } catch (error) {

      console.error(error);
      return false;

    }
  };

  const logout = async () => {

    await signOut(auth);
    setUser(null);

  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {

  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }

  return context;
};