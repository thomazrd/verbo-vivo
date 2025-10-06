"use client";

import { useEffect, useState } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/hooks/use-auth';
import type { Plan } from '@/lib/types';
import { useParams, useRouter } from 'next/navigation';
import { Skeleton } from '@/components/ui/skeleton';
import { PlanDetailClient } from '@/components/plans/PlanDetailClient';

function PlanDetailSkeleton() {
  return (
    <div className="container mx-auto max-w-3xl py-8 px-4 animate-pulse">
        <Skeleton className="h-10 w-3/4 mb-2" />
        <Skeleton className="h-5 w-1/2 mb-4" />
        <Skeleton className="h-6 w-full mb-4" />
        <div className="space-y-3 mt-8">
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-20 w-full" />
        </div>
    </div>
  )
}

export default function PlanDetailPage() {
  const { user } = useAuth();
  const params = useParams();
  const router = useRouter();
  const planId = params.planId as string;

  const [planData, setPlanData] = useState<Plan | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!user || !planId) return;

    const fetchPlan = async () => {
      const planRef = doc(db, `users/${user.uid}/plans`, planId);
      const planSnap = await getDoc(planRef);

      if (planSnap.exists()) {
        setPlanData({ id: planSnap.id, ...planSnap.data() } as Plan);
      } else {
        // Handle plan not found
        router.push('/plans');
      }
      setIsLoading(false);
    };

    fetchPlan();
  }, [user, planId, router]);

  if (isLoading) {
    return <PlanDetailSkeleton />;
  }
  
  if (!planData) {
      // This state is briefly hit before router pushes away
      return <PlanDetailSkeleton />;
  }

  return <PlanDetailClient planData={planData} />;
}
