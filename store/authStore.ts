"use client";

import type { AuthSession } from "@/lib/auth";

type Listener = (session: AuthSession | null) => void;

let sessionState: AuthSession | null = null;
const listeners = new Set<Listener>();

export const authStore = {
  getState() {
    return sessionState;
  },
  setState(session: AuthSession | null) {
    sessionState = session;
    listeners.forEach((listener) => listener(sessionState));
  },
  subscribe(listener: Listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
};

