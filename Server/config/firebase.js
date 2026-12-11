
import "dotenv/config";

import {
    initializeApp,
    getApps,
    cert
} from "firebase-admin/app";

import { getAuth } from "firebase-admin/auth";

// Firebase service account credentials
const serviceAccount = {
    projectId: process.env.FIREBASE_PROJECT_ID,
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
    privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n")
};

// Initialize Firebase Admin
if (!getApps().length) {
    initializeApp({
        credential: cert(serviceAccount)
    });
}

// Export Firebase Authentication
export const adminAuth = getAuth();
