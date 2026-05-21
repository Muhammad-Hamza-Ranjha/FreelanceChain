"use client";

import { useEffect, useState } from "react";
import { getSession, type AuthSession } from "@/lib/auth";

export function useAuth() {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    getSession().then((nextSession) => {
      if (active) {
        setSession(nextSession);
        setLoading(false);
      }
    });

    return () => {
      active = false;
    };
  }, []);

  return { session, loading, setSession };
}

