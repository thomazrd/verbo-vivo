"use client";

import { MissionClient } from "@/components/battle-plans/MissionClient";
import { useParams } from "next/navigation";

export default function MissionPage() {
    const params = useParams();
    const userPlanId = params.userPlanId as string;
    
    return <MissionClient userPlanId={userPlanId} />;
}
