
"use client";

import { useAuth } from "@/hooks/use-auth";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Loader2 } from "lucide-react";

export default function AuctionRootPage() {
  const { userProfile, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) {
      return; 
    }

    if (userProfile) {
      if (userProfile.legadoOnboardingCompleted) {
        router.replace("/auctions/dashboard"); // Redirect to the user's main auction list view
      } else {
        router.replace("/auctions/onboarding");
      }
    } else {
        router.replace("/login");
    }
  }, [userProfile, loading, router]);

  return (
    <div className="flex h-full w-full items-center justify-center">
      <Loader2 className="h-8 w-8 animate-spin text-primary" />
    </div>
  );
}
