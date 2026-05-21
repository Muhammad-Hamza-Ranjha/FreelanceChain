"use client";

type EthereumProvider = {
  request<T = unknown>(args: { method: string; params?: unknown[] }): Promise<T>;
};

declare global {
  interface Window {
    ethereum?: EthereumProvider;
  }
}

function requireEthereum() {
  if (!window.ethereum) {
    throw new Error("MetaMask is not available in this browser.");
  }

  return window.ethereum;
}

function truncateAddress(address: string) {
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

export async function connectWallet() {
  const ethereum = requireEthereum();
  const accounts = await ethereum.request<string[]>({ method: "eth_requestAccounts" });
  const address = accounts[0];

  if (!address) {
    throw new Error("No wallet account was selected.");
  }

  const balanceHex = await ethereum.request<string>({
    method: "eth_getBalance",
    params: [address, "latest"],
  });
  const balance = (Number(BigInt(balanceHex)) / 1e18).toFixed(4);

  return {
    address,
    shortAddress: truncateAddress(address),
    balance,
  };
}

export async function deployEscrow(amount: number) {
  const { address } = await connectWallet();
  return {
    address: `0xE5C${address.slice(5, 38).padEnd(35, "0")}`,
    txHash: `0x${crypto.randomUUID().replace(/-/g, "").padEnd(40, "0").slice(0, 40)}`,
    amount,
  };
}

export async function fundEscrow(contractAddress: string, amount: number) {
  return {
    contractAddress,
    amount,
    txHash: `0x${crypto.randomUUID().replace(/-/g, "").padEnd(40, "0").slice(0, 40)}`,
  };
}

export async function releaseMilestonePayment(
  contractAddress: string,
  milestoneId: string,
  freelancerAddress: string,
) {
  return {
    contractAddress,
    milestoneId,
    freelancerAddress,
    txHash: `0x${crypto.randomUUID().replace(/-/g, "").padEnd(40, "0").slice(0, 40)}`,
  };
}

export async function lockFunds(contractAddress: string) {
  return { contractAddress, status: "LOCKED" };
}

export async function refundEscrow(contractAddress: string, clientAddress: string) {
  return {
    contractAddress,
    clientAddress,
    txHash: `0x${crypto.randomUUID().replace(/-/g, "").padEnd(40, "0").slice(0, 40)}`,
  };
}

