
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import { db } from "@/lib/firebase";
import { collection, query, where, onSnapshot, orderBy, deleteDoc, doc } from "firebase/firestore";
import type { LegadoAgent } from "@/lib/types";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Bot } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { AgentCard } from "./AgentCard";
import { AgentEditor } from "./AgentEditor";

function AgentManagerSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="flex items-center justify-between mb-8">
        <div className="space-y-2">
          <Skeleton className="h-10 w-64" />
          <Skeleton className="h-5 w-80" />
        </div>
        <Skeleton className="h-10 w-36" />
      </div>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Skeleton className="h-48" />
        <Skeleton className="h-48" />
        <Skeleton className="h-48" />
      </div>
    </div>
  );
}

export function AgentManager() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  const [agents, setAgents] = useState<LegadoAgent[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [selectedAgent, setSelectedAgent] = useState<LegadoAgent | null>(null);
  const [isAlertOpen, setIsAlertOpen] = useState(false);
  const [agentToDelete, setAgentToDelete] = useState<LegadoAgent | null>(null);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace('/login');
      return;
    }

    const q = query(
      collection(db, "legadoAgents"),
      where("creatorId", "==", user.uid),
      orderBy("createdAt", "desc")
    );
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const userAgents = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as LegadoAgent));
      setAgents(userAgents);
      setIsLoading(false);
    }, (error) => {
      console.error("Error fetching agents:", error);
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, [user, authLoading, router]);

  const handleCreate = () => {
    setSelectedAgent(null);
    setIsEditorOpen(true);
  };

  const handleEdit = (agent: LegadoAgent) => {
    setSelectedAgent(agent);
    setIsEditorOpen(true);
  };

  const openDeleteAlert = (agent: LegadoAgent) => {
    setAgentToDelete(agent);
    setIsAlertOpen(true);
  };

  const handleDelete = async () => {
    if (!agentToDelete) return;
    try {
      await deleteDoc(doc(db, 'legadoAgents', agentToDelete.id));
      toast({ title: "Agente excluído com sucesso!" });
    } catch (error) {
      console.error("Error deleting agent:", error);
      toast({ variant: 'destructive', title: 'Erro', description: 'Não foi possível excluir o agente.' });
    } finally {
      setIsAlertOpen(false);
      setAgentToDelete(null);
    }
  };

  if (isLoading || authLoading) {
    return <AgentManagerSkeleton />;
  }

  return (
    <div className="container mx-auto max-w-6xl py-8 px-4">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Meus Agentes</h1>
          <p className="mt-1 text-muted-foreground">
            Crie, edite e gerencie seus especialistas de Inteligência Artificial.
          </p>
        </div>
        <Button onClick={handleCreate}>
          <Plus className="mr-2 h-4 w-4" />
          Criar Novo Agente
        </Button>
      </div>

      {agents.length === 0 ? (
        <div className="text-center py-16 border-2 border-dashed rounded-lg">
          <Bot className="h-12 w-12 mx-auto text-muted-foreground" />
          <h3 className="mt-4 text-xl font-semibold">Nenhum agente encontrado</h3>
          <p className="mt-2 text-muted-foreground">Clique em "Criar Novo Agente" para montar sua equipe de IA.</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {agents.map(agent => (
            <AgentCard
              key={agent.id}
              agent={agent}
              onEdit={() => handleEdit(agent)}
              onDelete={() => openDeleteAlert(agent)}
            />
          ))}
        </div>
      )}

      <AgentEditor
        isOpen={isEditorOpen}
        onClose={() => setIsEditorOpen(false)}
        agent={selectedAgent}
      />

      <AlertDialog open={isAlertOpen} onOpenChange={setIsAlertOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Você tem certeza?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta ação não pode ser desfeita. Isso excluirá permanentemente o agente "{agentToDelete?.name}".
              Ele será removido de todos os processos onde é utilizado.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setAgentToDelete(null)}>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive hover:bg-destructive/90">
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
