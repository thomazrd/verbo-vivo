"use client";

import { Suspense } from "react";
import { AuctionDetailClient } from "@/components/auctions/board/AuctionDetailClient";
import { Loader2 } from "lucide-react";

export default function AuctionDetailPage() {
    return (
        <Suspense fallback={<div className="flex h-full items-center justify-center"><Loader2 className="h-8 w-8 animate-spin"/></div>}>
            <AuctionDetailClient />
        </Suspense>
    )
}
