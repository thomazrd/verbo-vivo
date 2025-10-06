"use client";

import { CreateBattlePlanWizard } from "@/components/battle-plans/CreateBattlePlanWizard";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { Loader2 } from "lucide-react";

function EditBattlePlanPageContent() {
    const searchParams = useSearchParams();
    const planId = searchParams.get('planId');
    
    // O Wizard agora aceita um planId para operar em modo de edição.
    return <CreateBattlePlanWizard planId={planId || undefined} />;
}

export default function EditBattlePlanPage() {
    return (
        <Suspense fallback={<div className="flex h-full items-center justify-center"><Loader2 className="h-8 w-8 animate-spin"/></div>}>
            <EditBattlePlanPageContent />
        </Suspense>
    )
}
