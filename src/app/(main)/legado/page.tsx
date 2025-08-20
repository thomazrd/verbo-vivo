
"use client";

import { useAuth } from "@/hooks/use-auth";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Loader2 } from "lucide-react";

export default function LegadoRootPage() {
  const { userProfile, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) {
      return; 
    }

    if (userProfile) {
      if (userProfile.legadoOnboardingCompleted) {
        // TODO: Redirect to the user's main board list view
        router.replace("/home"); // Placeholder redirect
      } else {
        router.replace("/legado/onboarding");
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
