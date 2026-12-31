"use client";

import { getApp, getApps, initializeApp, type FirebaseApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, type Auth } from "firebase/auth";
import { getFirestore, type Firestore } from "firebase/firestore";
import { getFunctions, type Functions } from "firebase/functions";
import { env } from "@/config/env";

export interface FirebaseClientInstances {
  app: FirebaseApp;
  auth: Auth;
  db: Firestore;
  functions: Functions;
  googleProvider: GoogleAuthProvider;
}

let cached: FirebaseClientInstances | null = null;

export function isFirebaseConfigured(): boolean {
  return Boolean(env.firebase.apiKey && env.firebase.projectId);
}

/**
 * Lazily initializes the Firebase Web SDK on the client.
 * Returns null if NEXT_PUBLIC_FIREBASE_* env vars are not configured yet.
 */
export function getFirebaseClient(): FirebaseClientInstances | null {
  if (typeof window === "undefined") return null;
  if (!isFirebaseConfigured()) return null;
  if (cached) return cached;

  const app = getApps().length > 0 ? getApp() : initializeApp(env.firebase);
  const auth = getAuth(app);
  const db = getFirestore(app);
  const functions = getFunctions(app, "us-central1");

  const googleProvider = new GoogleAuthProvider();
  googleProvider.setCustomParameters({ prompt: "select_account" });

  cached = { app, auth, db, functions, googleProvider };
  return cached;
}
