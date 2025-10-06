
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import { db } from "@/lib/firebase";
import { collection, query, where, onSnapshot, orderBy } from "firebase/firestore";
import type { Auction, LegadoProcess } from "@/lib/types";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, LayoutTemplate, ChevronRight, Gavel } from "lucide-react";
import { CreateAuctionModal } from "./CreateAuctionModal";

function AuctionCard({ auction }: { auction: Auction }) {
    const formatCurrency = (value: number) => {
        return new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL',
        }).format(value);
    }
  return (
    <Link href={`/auctions/board?boardId=${auction.id}`} className="group">
      <Card className="hover:border-primary/50 transition-colors">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg group-hover:text-primary">{auction.itemName}</CardTitle>
          <ChevronRight className="h-5 w-5 text-muted-foreground transition-transform group-hover:translate-x-1" />
        </CardHeader>
        <CardContent>
          <CardDescription className="line-clamp-2">
            Lance atual: <span className="font-bold text-foreground">{formatCurrency(auction.currentBid)}</span>
          </CardDescription>
        </CardContent>
      </Card>
    </Link>
  );
}


function AuctionDashboardSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="flex items-center justify-between mb-8">
        <div className="space-y-2">
          <Skeleton className="h-10 w-64" />
          <Skeleton className="h-5 w-80" />
        </div>
        <Skeleton className="h-10 w-36" />
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        <Skeleton className="h-32" />
        <Skeleton className="h-32" />
      </div>
    </div>
  );
}

export function AuctionDashboardClient() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [auctions, setAuctions] = useState<Auction[]>([]);
  const [processes, setProcesses] = useState<LegadoProcess[]>([]); // This is a leftover, should be adapted or removed
  const [isLoading, setIsLoading] = useState(true);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace('/login');
      return;
    }

    const auctionsQuery = query(
        collection(db, "auctions"),
        where("ownerId", "==", user.uid),
        orderBy("createdAt", "desc")
    );
    const unsubAuctions = onSnapshot(auctionsQuery, (querySnapshot) => {
        const userAuctions = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Auction));
        setAuctions(userAuctions);
        setIsLoading(false);
    }, (error) => {
        console.error("Error fetching auctions:", error);
        setIsLoading(false);
    });
    
    // This is fetching legacy process data, which should be refactored for auctions
    const processesQuery = query(
        collection(db, "legadoProcesses"),
        where("creatorId", "==", user.uid),
        orderBy("createdAt", "desc")
    );
    const unsubProcesses = onSnapshot(processesQuery, (querySnapshot) => {
        const userProcesses = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as LegadoProcess));
        setProcesses(userProcesses);
    });

    return () => {
        unsubAuctions();
        unsubProcesses();
    };
  }, [user, authLoading, router]);

  if (isLoading || authLoading) {
    return (
        <div className="container mx-auto max-w-4xl py-8 px-4">
            <AuctionDashboardSkeleton />
        </div>
    )
  }

  return (
    <>
      <div className="container mx-auto max-w-4xl py-8 px-4">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Meus Leilões</h1>
            <p className="mt-1 text-muted-foreground">
              Gerencie seus leilões ativos e crie novas oportunidades.
            </p>
          </div>
          <Button onClick={() => setIsCreateModalOpen(true)}> 
              <Plus className="mr-2 h-4 w-4" />
              Novo Leilão
          </Button>
        </div>

        {auctions.length === 0 ? (
          <div className="text-center py-16 border-2 border-dashed rounded-lg">
              <Gavel className="h-12 w-12 mx-auto text-muted-foreground" />
              <h3 className="mt-4 text-xl font-semibold">Nenhum leilão criado</h3>
              <p className="mt-2 text-muted-foreground">Clique em "Novo Leilão" para cadastrar seu primeiro item.</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
              {auctions.map(auction => (
                  <AuctionCard key={auction.id} auction={auction} />
              ))}
          </div>
        )}
      </div>
      <CreateAuctionModal 
        isOpen={isCreateModalOpen} 
        onClose={() => setIsCreateModalOpen(false)}
        processes={processes} // This prop needs to be re-evaluated for the auction context
      />
    </>
  );
}
