
import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signInWithPopup,
    signOut,
    updateProfile,
    updatePassword,
    EmailAuthProvider,
    reauthenticateWithCredential
} from "firebase/auth";

import { auth, googleProvider } from "./firebase";

// Register
export const registerUser = async (name, email, password) => {
    const result = await createUserWithEmailAndPassword(
        auth,
        email,
        password
    );

    await updateProfile(result.user, {
        displayName: name
    });

    return result.user;
};

// Login
export const loginUser = async (email, password) => {
    const result = await signInWithEmailAndPassword(
        auth,
        email,
        password
    );

    return result.user;
};

// Google login
export const googleLogin = async () => {
    const result = await signInWithPopup(
        auth,
        googleProvider
    );

    return result.user;
};

// Update profile name

export const updateUserProfile = async (name) => {
    const currentUser = auth.currentUser;

    if (!currentUser) {
        throw new Error("No user is currently logged in.");
    }

    // Update Firebase profile
    await updateProfile(currentUser, {
        displayName: name
    });

    // Get fresh Firebase token
    const token = await currentUser.getIdToken(true);

    // Synchronize updated profile with MongoDB
    const response = await fetch(
        "https://ai-syllabus-analyzer.onrender.com/api/users/sync",
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`
            },
            body: JSON.stringify({
                name: name,
                photoURL: currentUser.photoURL || ""
            })
        }
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            data.message || "MongoDB profile synchronization failed."
        );
    }

    return data.user;
};


// Change password
export const changeUserPassword = async (
    currentPassword,
    newPassword
) => {
    const currentUser = auth.currentUser;

    if (!currentUser || !currentUser.email) {
        throw new Error("No user is currently logged in.");
    }

    const credential = EmailAuthProvider.credential(
        currentUser.email,
        currentPassword
    );

    await reauthenticateWithCredential(
        currentUser,
        credential
    );

    await updatePassword(currentUser, newPassword);
};

// Logout
export const logoutUser = async () => {
    await signOut(auth);
};
