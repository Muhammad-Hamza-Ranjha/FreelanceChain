export type AuthRole = "freelancer" | "client" | "admin";

export type ApiResult<T> =
  | { success: true; data: T; message: string }
  | { success: false; error: string };

export type PricingTier = {
  name: "Basic" | "Standard" | "Premium";
  price: number;
  deliveryDays: number;
  description: string;
  features: string[];
};

export type PublicUser = {
  id: string;
  name: string;
  email: string;
  role: AuthRole;
  walletAddress?: string;
  kycStatus: "PENDING" | "VERIFIED" | "REJECTED";
  kycSubmittedAt?: string;
  kycDocumentType?: string;
  fraudScore: number;
  bio?: string;
  skills: string[];
  avatar?: string;
};

