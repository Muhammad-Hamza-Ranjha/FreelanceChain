"use client";

import { useState } from "react";
import { connectWallet } from "@/lib/ethers";

export function useWallet() {
  const [address, setAddress] = useState("");
  const [balance, setBalance] = useState("");
  const [error, setError] = useState("");

  async function connect() {
    try {
      const wallet = await connectWallet();
      setAddress(wallet.address);
      setBalance(wallet.balance);
      setError("");
      return wallet;
    } catch (caught) {
      const message = caught instanceof Error ? caught.message : "Unable to connect wallet.";
      setError(message);
      return null;
    }
  }

  return { address, balance, error, connect };
}

