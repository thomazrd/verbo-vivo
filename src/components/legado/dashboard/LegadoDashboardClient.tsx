
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import { db } from "@/lib/firebase";
import { collection, query, where, onSnapshot, orderBy } from "firebase/firestore";
import type { LegadoBoard, LegadoProcess } from "@/lib/types";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, LayoutTemplate, ChevronRight } from "lucide-react";
import { CreateBoardModal } from "./CreateBoardModal";

function BoardCard({ board }: { board: LegadoBoard }) {
  return (
    <Link href={`/legado/board/${board.id}`} className="group">
      <Card className="hover:border-primary/50 transition-colors">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg group-hover:text-primary">{board.name}</CardTitle>
          <ChevronRight className="h-5 w-5 text-muted-foreground transition-transform group-hover:translate-x-1" />
        </CardHeader>
        <CardContent>
          <CardDescription className="line-clamp-2">
            {board.purpose || "Nenhum propósito definido."}
          </CardDescription>
        </CardContent>
      </Card>
    </Link>
  );
}


export function LegadoDashboardClient() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [boards, setBoards] = useState<LegadoBoard[]>([]);
  const [processes, setProcesses] = useState<LegadoProcess[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace('/login');
      return;
    }

    const boardsQuery = query(
        collection(db, "legadoBoards"),
        where("ownerId", "==", user.uid),
        orderBy("createdAt", "desc")
    );
    const unsubBoards = onSnapshot(boardsQuery, (querySnapshot) => {
        const userBoards = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as LegadoBoard));
        setBoards(userBoards);
        setIsLoading(false);
    }, (error) => {
        console.error("Error fetching boards:", error);
        setIsLoading(false);
    });
    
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
        unsubBoards();
        unsubProcesses();
    };
  }, [user, authLoading, router]);

  if (isLoading || authLoading) {
    return (
        <div className="container mx-auto max-w-4xl py-8 px-4">
             <div className="flex items-center justify-between mb-8">
                <Skeleton className="h-10 w-64"/>
                <Skeleton className="h-10 w-32"/>
            </div>
            <div className="grid md:grid-cols-2 gap-4">
                <Skeleton className="h-32" />
                <Skeleton className="h-32" />
            </div>
        </div>
    )
  }

  return (
    <>
      <div className="container mx-auto max-w-4xl py-8 px-4">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Meus Projetos</h1>
            <p className="mt-1 text-muted-foreground">
              Visualize e gerencie seus quadros de automação.
            </p>
          </div>
          <Button onClick={() => setIsCreateModalOpen(true)}> 
              <Plus className="mr-2 h-4 w-4" />
              Novo Projeto
          </Button>
        </div>

        {boards.length === 0 ? (
          <div className="text-center py-16 border-2 border-dashed rounded-lg">
              <LayoutTemplate className="h-12 w-12 mx-auto text-muted-foreground" />
              <h3 className="mt-4 text-xl font-semibold">Nenhum projeto encontrado</h3>
              <p className="mt-2 text-muted-foreground">Clique em "Novo Projeto" para começar a automatizar suas ideias.</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
              {boards.map(board => (
                  <BoardCard key={board.id} board={board} />
              ))}
          </div>
        )}
      </div>
      <CreateBoardModal 
        isOpen={isCreateModalOpen} 
        onClose={() => setIsCreateModalOpen(false)}
        processes={processes}
      />
    </>
  );
}
