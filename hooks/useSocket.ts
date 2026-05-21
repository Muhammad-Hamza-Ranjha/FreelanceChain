"use client";

import { useEffect, useState } from "react";

export function useSocket(contractId: string) {
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    setConnected(Boolean(contractId));
    return () => setConnected(false);
  }, [contractId]);

  return { connected };
}

