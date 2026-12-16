import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { auth, db, isFirebaseConfigured } from "@/lib/firebase";
import {
  onAuthStateChanged,
  signOut as firebaseSignOut,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
} from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";
import {
  DEMO_ACCOUNTS,
  getSavedUser,
  loginLocalUser,
  registerLocalUser,
  saveCurrentUser,
  type LocalUser,
} from "@/lib/localStore";

export interface AppUser {
  uid: string;
  email: string | null;
}

interface AuthContextType {
  user: AppUser | null;
  userRole: string | null;
  profile: { full_name: string; phone: string; avatar_url: string } | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (params: {
    email: string;
    password: string;
    fullName: string;
    phone: string;
    role: LocalUser["role"];
  }) => Promise<void>;
  demoLogin: (preset: "customer" | "worker" | "admin") => void;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<AppUser | null>(null);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [profile, setProfile] = useState<{ full_name: string; phone: string; avatar_url: string } | null>(null);
  const [loading, setLoading] = useState(true);

  const applyLocalUser = (localUser: LocalUser | null) => {
    if (!localUser) {
      setUser(null);
      setUserRole(null);
      setProfile(null);
      return;
    }
    setUser({ uid: localUser.uid, email: localUser.email });
    setUserRole(localUser.role);
    setProfile({
      full_name: localUser.full_name,
      phone: localUser.phone,
      avatar_url: localUser.avatar_url,
    });
  };

  const fetchFirebaseUserData = async (userId: string) => {
    if (!db) return;
    try {
      const [roleSnap, profileSnap] = await Promise.all([
        getDoc(doc(db, "user_roles", userId)),
        getDoc(doc(db, "profiles", userId)),
      ]);
      if (roleSnap.exists()) setUserRole(roleSnap.data().role);
      if (profileSnap.exists()) setProfile(profileSnap.data() as any);
    } catch (error) {
      console.error("Error fetching user data:", error);
    }
  };

  useEffect(() => {
    // Always restore saved demo/local session if present
    const saved = getSavedUser();
    if (!isFirebaseConfigured || !auth) {
      applyLocalUser(saved);
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (u) => {
      if (u) {
        setUser({ uid: u.uid, email: u.email });
        await fetchFirebaseUserData(u.uid);
      } else if (saved) {
        applyLocalUser(saved);
      } else {
        applyLocalUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const signIn = async (email: string, password: string) => {
    if (isFirebaseConfigured && auth) {
      await signInWithEmailAndPassword(auth, email, password);
      return;
    }
    const localUser = loginLocalUser(email, password);
    applyLocalUser(localUser);
  };

  const signUp = async (params: {
    email: string;
    password: string;
    fullName: string;
    phone: string;
    role: LocalUser["role"];
  }) => {
    if (isFirebaseConfigured && auth && db) {
      const userCredential = await createUserWithEmailAndPassword(auth, params.email, params.password);
      const u = userCredential.user;
      if (u) {
        await updateProfile(u, { displayName: params.fullName });
        await Promise.all([
          setDoc(doc(db, "user_roles", u.uid), { role: params.role, user_id: u.uid }),
          setDoc(doc(db, "profiles", u.uid), {
            full_name: params.fullName,
            phone: params.phone,
            user_id: u.uid,
            created_at: new Date().toISOString(),
          }),
        ]);
        setUserRole(params.role);
        setProfile({ full_name: params.fullName, phone: params.phone, avatar_url: "" });
      }
      return;
    }
    const localUser = registerLocalUser(params);
    applyLocalUser(localUser);
  };

  const demoLogin = (preset: "customer" | "worker" | "admin") => {
    const account = DEMO_ACCOUNTS[preset];
    saveCurrentUser(account);
    applyLocalUser(account);
  };

  const signOut = async () => {
    if (isFirebaseConfigured && auth) {
      try {
        await firebaseSignOut(auth);
      } catch {
        // ignore
      }
    }
    saveCurrentUser(null);
    applyLocalUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, userRole, profile, loading, signIn, signUp, demoLogin, signOut }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};
