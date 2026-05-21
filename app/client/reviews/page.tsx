"use client";

import { Star } from "lucide-react";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { EmptyState } from "@/components/EmptyState";
import { Card } from "@/components/ui/card";
import { apiRequest } from "@/lib/api";
import type { ApiReview } from "@/lib/client-records";

export default function ClientReviewsPage() {
  const [reviews, setReviews] = useState<ApiReview[]>([]);

  useEffect(() => {
    apiRequest<{ reviews: ApiReview[] }>("/api/reviews").then((result) => {
      if (result.success) {
        setReviews(result.data.reviews);
      }
    });
  }, []);

  return (
    <AppShell
      role="client"
      title="Reviews"
      description="Review freelancers after completed contracts and track marketplace trust signals."
    >
      {reviews.length ? (
        <div className="grid gap-4 lg:grid-cols-3">
          {reviews.map((review) => (
            <Card key={review.id} className="p-5">
              <div className="flex gap-1 text-amber-300">
                {Array.from({ length: review.rating }).map((_, index) => (
                  <Star key={index} className="h-4 w-4 fill-current" />
                ))}
              </div>
              <p className="mt-4 leading-7 text-slate-300">{review.comment}</p>
              <p className="mt-5 font-semibold text-white">
                {review.reviewer?.name ?? "Client"}
              </p>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState
          title="No reviews yet"
          description="Reviews will appear here after real completed contracts are reviewed."
        />
      )}
    </AppShell>
  );
}
