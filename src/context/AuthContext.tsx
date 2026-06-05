import React, { createContext, useContext, useState, ReactNode, useEffect } from "react";
import { onAuthStateChanged, User as FirebaseUser, signOut } from "firebase/auth";
import { 
  doc, 
  getDoc, 
  setDoc, 
  updateDoc, 
  collection, 
  onSnapshot, 
  query, 
  orderBy,
  serverTimestamp,
  addDoc,
  runTransaction
} from "firebase/firestore";
import { auth, db } from "../lib/firebase";

export interface Booking {
  id: string;
  type: string;
  from: string;
  to: string;
  date: string;
  time: string;
  status: 'Confirmed' | 'Upcoming' | 'Cancelled';
  company: string;
  price: number;
  seats: string[];
  createdAt?: any;
}

interface UserProfile {
  name: string;
  email: string;
  walletBalance: number;
  photoURL?: string | null;
}

interface User extends UserProfile {
  id: string;
  bookings: Booking[];
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  logout: () => Promise<void>;
  updateWallet: (amount: number) => Promise<void>;
  addBooking: (booking: Omit<Booking, 'id'>) => Promise<string>;
  cancelBooking: (bookingId: string) => Promise<void>;
  resetWallet: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  // Sync combined user state
  useEffect(() => {
    if (auth.currentUser && profile) {
      setUser({
        id: auth.currentUser.uid,
        ...profile,
        bookings: bookings
      });
    } else {
      setUser(null);
    }
  }, [profile, bookings]);

  useEffect(() => {
    let unsubProfile: (() => void) | null = null;
    let unsubBookings: (() => void) | null = null;

    const unsubscribeAuth = onAuthStateChanged(auth, async (firebaseUser) => {
      // Cleanup previous listeners
      if (unsubProfile) unsubProfile();
      if (unsubBookings) unsubBookings();
      
      if (firebaseUser) {
        setLoading(true);
        const userRef = doc(db, 'users', firebaseUser.uid);
        
        // 1. Profile Listener
        unsubProfile = onSnapshot(userRef, async (docSnap) => {
          if (!docSnap.exists()) {
            console.log("Initializing new user profile for:", firebaseUser.email);
            const initialProfile: UserProfile = {
              name: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'User',
              email: firebaseUser.email || '',
              walletBalance: 0, // NEW ACCOUNTS GET 0
              photoURL: firebaseUser.photoURL || null
            };
            try {
              await setDoc(userRef, initialProfile);
            } catch (err) {
              console.error("Error creating user profile:", err);
            }
          } else {
            const data = docSnap.data() as UserProfile;
            // LEGACY RESET: If user has the old test balance (15000), reset it to 0 as requested
            if (data.walletBalance === 15000) {
              console.log("Legacy test balance detected. Resetting to 0...");
              updateDoc(userRef, { walletBalance: 0 });
              data.walletBalance = 0;
            }
            setProfile(data);
          }
        }, (err) => {
          console.error("Profile listener error:", err);
          setLoading(false);
        });

        // 2. Bookings Listener
        const bookingsRef = collection(db, 'users', firebaseUser.uid, 'bookings');
        const bookingsQuery = query(bookingsRef, orderBy('createdAt', 'desc'));
        
        unsubBookings = onSnapshot(bookingsQuery, (snapshot) => {
          const fetchedBookings = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
          })) as Booking[];
          setBookings(fetchedBookings);
          setLoading(false); // Only finish loading when we have both profile and bookings
        }, (err) => {
          console.error("Bookings listener error:", err);
          // Fallback: still show profile even if bookings fail
          setBookings([]);
          setLoading(false);
        });

      } else {
        setProfile(null);
        setBookings([]);
        setUser(null);
        setLoading(false);
      }
    });

    return () => {
      unsubscribeAuth();
      if (unsubProfile) unsubProfile();
      if (unsubBookings) unsubBookings();
    };
  }, []);

  const logout = async () => {
    await signOut(auth);
  };

  const updateWallet = async (amount: number) => {
    if (!auth.currentUser) return;
    const userRef = doc(db, 'users', auth.currentUser.uid);
    try {
      await runTransaction(db, async (transaction) => {
        const docSnap = await transaction.get(userRef);
        if (!docSnap.exists()) throw new Error("User profile not found");
        const currentBalance = docSnap.data().walletBalance || 0;
        transaction.update(userRef, { walletBalance: currentBalance + amount });
      });
    } catch (err) {
      console.error("Wallet update failed:", err);
      throw err;
    }
  };

  const addBooking = async (bookingData: Omit<Booking, 'id'>) => {
    if (!auth.currentUser) return "";
    const bookingsRef = collection(db, 'users', auth.currentUser.uid, 'bookings');
    try {
      console.log("Adding booking...");
      const docRef = await addDoc(bookingsRef, {
        ...bookingData,
        createdAt: serverTimestamp()
      });
      return docRef.id;
    } catch (err) {
      console.error("Add booking failed:", err);
      throw err;
    }
  };

  const cancelBooking = async (bookingId: string) => {
    if (!auth.currentUser || !user) return;
    const booking = user.bookings.find(b => b.id === bookingId);
    if (!booking || booking.status === 'Cancelled') return;

    const userRef = doc(db, 'users', auth.currentUser.uid);
    const bookingRef = doc(db, 'users', auth.currentUser.uid, 'bookings', bookingId);
    
    try {
      await runTransaction(db, async (transaction) => {
        const userDoc = await transaction.get(userRef);
        const bookingDoc = await transaction.get(bookingRef);
        
        if (!userDoc.exists() || !bookingDoc.exists()) throw new Error("Data missing");

        const currentBalance = userDoc.data().walletBalance || 0;
        transaction.update(userRef, { walletBalance: currentBalance + booking.price });
        transaction.update(bookingRef, { status: 'Cancelled' });
      });
    } catch (err) {
      console.error("Cancellation failed:", err);
      throw err;
    }
  };

  const resetWallet = async () => {
    if (!auth.currentUser) return;
    const userRef = doc(db, 'users', auth.currentUser.uid);
    await updateDoc(userRef, { walletBalance: 0 });
  };

  return (
    <AuthContext.Provider value={{ user, loading, logout, updateWallet, addBooking, cancelBooking, resetWallet }}>
      {!loading && children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
