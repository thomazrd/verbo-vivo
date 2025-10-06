"use client";

import { MissionClient } from "@/components/battle-plans/MissionClient";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { Loader2 } from "lucide-react";

function MissionPageContent() {
    const searchParams = useSearchParams();
    const userPlanId = searchParams.get('userPlanId');

    if (!userPlanId) {
        return <div className="text-center p-8">ID do plano de usuário não encontrado.</div>;
    }
    
    return <MissionClient userPlanId={userPlanId} />;
}


export default function MissionPage() {
    return (
        <Suspense fallback={<div className="flex h-full items-center justify-center"><Loader2 className="h-8 w-8 animate-spin"/></div>}>
            <MissionPageContent />
        </Suspense>
    )
}
