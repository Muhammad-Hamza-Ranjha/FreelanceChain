import type { AuthRole, PricingTier } from "@/types";

export type { AuthRole, PricingTier };

export type StoredUser = {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: AuthRole;
  walletAddress?: string;
  kycStatus: "PENDING" | "VERIFIED" | "REJECTED";
  kycSubmittedAt?: string;
  kycDocumentType?: string;
  fraudScore: number;
  bio?: string;
  skills: string[];
  avatar?: string;
  createdAt: string;
};

export type GigStatus = "DRAFT" | "ACTIVE" | "PAUSED";
export type ContractStatus =
  | "DRAFT"
  | "ACTIVE"
  | "DELIVERED"
  | "DISPUTED"
  | "COMPLETED"
  | "CANCELLED";
export type MilestoneStatus = "PENDING" | "DELIVERED" | "APPROVED" | "DISPUTED";
export type AlertStatus = "PENDING" | "RESOLVED";

export type Gig = {
  id: string;
  freelancerId: string;
  title: string;
  category: string;
  description: string;
  skills: string[];
  pricingTiers: PricingTier[];
  deliveryDays: number;
  status: GigStatus;
  thumbnail?: string;
  createdAt: string;
};

export type Contract = {
  id: string;
  clientId: string;
  freelancerId: string;
  title: string;
  description: string;
  totalAmount: number;
  status: ContractStatus;
  blockchainTxHash?: string;
  escrowAddress?: string;
  createdAt: string;
};

export type Milestone = {
  id: string;
  contractId: string;
  description: string;
  amount: number;
  deadline: string;
  status: MilestoneStatus;
  deliveryNote?: string;
};

export type Transaction = {
  id: string;
  contractId: string;
  amount: number;
  type: "DEPLOY" | "FUND" | "RELEASE" | "REFUND";
  blockchainHash: string;
  createdAt: string;
};

export type Message = {
  id: string;
  contractId: string;
  senderId: string;
  content: string;
  attachmentName?: string;
  read: boolean;
  createdAt: string;
};

export type Review = {
  id: string;
  reviewerId: string;
  revieweeId: string;
  gigId: string;
  rating: number;
  comment: string;
  createdAt: string;
};

export type FraudAlert = {
  id: string;
  userId: string;
  riskScore: number;
  detectedPattern: string;
  status: AlertStatus;
  createdAt: string;
};

export type Notification = {
  id: string;
  userId: string;
  type: "payment" | "milestone" | "alert" | "message";
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
};

export type Proposal = {
  id: string;
  freelancerId: string;
  clientId: string;
  title: string;
  amount: number;
  status: "DRAFT" | "SENT" | "ACCEPTED" | "DECLINED";
  createdAt: string;
};

export type Database = {
  users: StoredUser[];
  gigs: Gig[];
  contracts: Contract[];
  milestones: Milestone[];
  transactions: Transaction[];
  messages: Message[];
  reviews: Review[];
  fraudAlerts: FraudAlert[];
  notifications: Notification[];
  proposals: Proposal[];
};

