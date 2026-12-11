import {
    createContext,
    useContext,
    useEffect,
    useState,
    useCallback
} from "react";

import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../services/firebase";
import api from "../services/api";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);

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

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(
            auth,
            async (firebaseUser) => {
                setUser(firebaseUser);

                if (firebaseUser) {
                    try {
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
                }

                setLoading(false);
            }
        );

        return () => unsubscribe();
    }, []);

    return (
        <AuthContext.Provider
            value={{
                user,
                profile,
                loading,
                refreshProfile
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
