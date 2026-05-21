import type { PricingTier, PublicUser } from "@/types";

export type ApiGig = {
  id: string;
  title: string;
  category: string;
  description?: string;
  skills?: string[];
  pricingTiers: PricingTier[];
  deliveryDays: number;
  status: string;
  freelancer?: PublicUser | null;
  startingPrice?: number;
  reviews?: Array<{ rating?: number }>;
};

export type ApiContract = {
  id: string;
  title: string;
  description?: string;
  totalAmount: number;
  status: string;
  blockchainTxHash?: string;
  escrowAddress?: string;
  client?: PublicUser | null;
  freelancer?: PublicUser | null;
  milestones?: Array<{
    id: string;
    description: string;
    amount: number;
    deadline: string;
    status: string;
  }>;
  messages?: Array<{
    id: string;
    senderId: string;
    content: string;
    createdAt: string;
    sender?: PublicUser | null;
  }>;
  progress?: number;
};

export type ApiReview = {
  id: string;
  rating: number;
  comment: string;
  createdAt: string;
  reviewer?: PublicUser | null;
};

export type ApiFraudAlert = {
  id: string;
  riskScore: number;
  detectedPattern: string;
  status: string;
  createdAt: string;
  user?: PublicUser | null;
};

export type ApiProposal = {
  id: string;
  title: string;
  clientId: string;
  amount: number;
  status: string;
};

function titleCase(value: string) {
  return value
    .toLowerCase()
    .split(/[_\s-]+/)
    .filter(Boolean)
    .map((part) => `${part[0]?.toUpperCase() ?? ""}${part.slice(1)}`)
    .join(" ");
}

export function formatEth(value: number) {
  return `${Number(value || 0).toLocaleString(undefined, {
    maximumFractionDigits: 4,
  })} ETH`;
}

export function formatDate(value?: string) {
  if (!value) {
    return "Not set";
  }

  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(value));
}

export function gigToCard(gig: ApiGig) {
  const reviews = gig.reviews ?? [];
  const rating =
    reviews.length > 0
      ? reviews.reduce((sum, review) => sum + Number(review.rating ?? 0), 0) /
        reviews.length
      : 0;
  const startingPrice =
    gig.startingPrice ??
    Math.min(...(gig.pricingTiers?.map((tier) => Number(tier.price)) ?? [0]));
  const freelancerName = gig.freelancer?.name ?? "Unassigned freelancer";

  return {
    id: gig.id,
    title: gig.title,
    freelancer: freelancerName,
    avatar: gig.freelancer?.avatar ?? "",
    rating: Number(rating.toFixed(1)),
    reviews: reviews.length,
    price: formatEth(Number.isFinite(startingPrice) ? startingPrice : 0),
    status: titleCase(gig.status),
    category: gig.category,
    delivery: `${gig.deliveryDays || 0} days`,
  };
}

export function statusLabel(status: string) {
  return titleCase(status);
}
