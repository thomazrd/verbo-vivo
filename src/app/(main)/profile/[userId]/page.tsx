
"use client";

import { UserProfileClient } from "@/components/profile/UserProfileClient";
import { Loader2 } from "lucide-react";
import { Suspense } from "react";

interface ProfilePageProps {
    params: {
        userId: string;
    }
}

export default function ProfilePage({ params }: ProfilePageProps) {
    return (
        <Suspense fallback={<div className="flex h-full items-center justify-center"><Loader2 className="h-8 w-8 animate-spin"/></div>}>
            <UserProfileClient userId={params.userId} />
        </Suspense>
    )
}
