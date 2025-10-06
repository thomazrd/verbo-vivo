"use client";

import { BattlePlanDetailClient } from "@/components/battle-plans/BattlePlanDetailClient";
import { useParams } from "next/navigation";

export default function BattlePlanDetailPage() {
    const params = useParams();
    const planId = params.planId as string;

    return <BattlePlanDetailClient planId={planId} />;
}
