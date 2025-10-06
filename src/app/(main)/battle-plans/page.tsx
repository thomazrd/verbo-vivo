
"use client";

import { BattlePlanDetailClient } from "@/components/battle-plans/BattlePlanDetailClient";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { Loader2 } from "lucide-react";

function BattlePlanDetailPageContent() {
    const searchParams = useSearchParams();
    const planId = searchParams.get('planId');

    if (!planId) {
        // This can be a list view or a redirect in a real app
        return <div className="text-center p-8">Selecione um plano para ver os detalhes.</div>;
    }

    return <BattlePlanDetailClient planId={planId} />;
}

export default function BattlePlanPage() {
    return (
        <Suspense fallback={<div className="flex h-full items-center justify-center"><Loader2 className="h-8 w-8 animate-spin"/></div>}>
            <BattlePlanDetailPageContent />
        </Suspense>
    );
}

