
import {
    createContext,
    useContext,
    useEffect,
    useState,
    useCallback
} from "react";

import {
    onAuthStateChanged,
    signOut
} from "firebase/auth";

import { auth } from "../services/firebase";
import api from "../services/api";

const AuthContext = createContext();

const SESSION_DURATION = 3 * 60 * 60 * 1000; // 3 hours
const SESSION_STORAGE_KEY = "syllabusai_session";

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [sessionExpiresAt, setSessionExpiresAt] = useState(null);

    // Refresh MongoDB profile
    const refreshProfile = useCallback(async () => {
        try {
            const response = await api.get("/api/users/me");

            setProfile(response.data.user);

            return response.data.user;
        } catch (error) {
            console.error(
                "Profile refresh failed:",
                error.message
            );

            throw error;
        }
    }, []);

    // Logout when the session expires
    const expireSession = useCallback(async () => {
        try {
            localStorage.removeItem(SESSION_STORAGE_KEY);
            setProfile(null);
            setSessionExpiresAt(null);

            await signOut(auth);
        } catch (error) {
            console.error("Session logout failed:", error);
        }
    }, []);

    // Listen for Firebase authentication changes
    useEffect(() => {
        const unsubscribe = onAuthStateChanged(
            auth,
            async (firebaseUser) => {
                setUser(firebaseUser);

                if (firebaseUser) {
                    try {
                        const savedSession = localStorage.getItem(
                            SESSION_STORAGE_KEY
                        );

                        let session = savedSession
                            ? JSON.parse(savedSession)
                            : null;

                        // Start a new 3-hour session if needed
                        if (
                            !session ||
                            session.uid !== firebaseUser.uid
                        ) {
                            session = {
                                uid: firebaseUser.uid,
                                expiresAt: Date.now() + SESSION_DURATION
                            };

                            localStorage.setItem(
                                SESSION_STORAGE_KEY,
                                JSON.stringify(session)
                            );
                        }

                        // Check whether the session has expired
                        if (Date.now() >= session.expiresAt) {
                            await expireSession();
                            setLoading(false);
                            return;
                        }

                        setSessionExpiresAt(session.expiresAt);

                        // Sync Firebase user with MongoDB
                        const response = await api.post(
                            "/api/users/sync",
                            {
                                name: firebaseUser.displayName || "Student",
                                photoURL: firebaseUser.photoURL || ""
                            }
                        );

                        setProfile(response.data.user);

                    } catch (error) {
                        console.error(
                            "Profile sync failed:",
                            error.message
                        );

                        setProfile(null);
                    }
                } else {
                    setProfile(null);
                    setSessionExpiresAt(null);

                    localStorage.removeItem(SESSION_STORAGE_KEY);
                }

                setLoading(false);
            }
        );

        return () => unsubscribe();
    }, [expireSession]);

    // Automatically logout after 3 hours
    useEffect(() => {
        if (!user || !sessionExpiresAt) return;

        const remainingTime = sessionExpiresAt - Date.now();

        if (remainingTime <= 0) {
            expireSession();
            return;
        }

        const timer = setTimeout(() => {
            expireSession();
        }, remainingTime);

        return () => clearTimeout(timer);
    }, [user, sessionExpiresAt, expireSession]);

    // Synchronize session expiry across browser tabs
    useEffect(() => {
        const handleStorageChange = (event) => {
            if (event.key !== SESSION_STORAGE_KEY) return;

            if (!event.newValue) {
                setSessionExpiresAt(null);
                return;
            }

            try {
                const session = JSON.parse(event.newValue);

                if (user && session.uid === user.uid) {
                    setSessionExpiresAt(session.expiresAt);
                }
            } catch (error) {
                console.error("Session sync failed:", error);
            }
        };

        window.addEventListener("storage", handleStorageChange);

        return () => {
            window.removeEventListener(
                "storage",
                handleStorageChange
            );
        };
    }, [user]);

    return (
        <AuthContext.Provider
            value={{
                user,
                profile,
                loading,
                refreshProfile,
                sessionExpiresAt
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
