
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import { db } from "@/lib/firebase";
import { collection, query, where, onSnapshot, orderBy, deleteDoc, doc } from "firebase/firestore";
import type { LegadoProcess } from "@/lib/types";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, BookCopy } from "lucide-react";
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
import { ProcessCard } from "./ProcessCard";

function ProcessListSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="flex items-center justify-between mb-8">
        <div className="space-y-2">
          <Skeleton className="h-10 w-64" />
          <Skeleton className="h-5 w-80" />
        </div>
        <Skeleton className="h-10 w-40" />
      </div>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Skeleton className="h-40" />
        <Skeleton className="h-40" />
      </div>
    </div>
  );
}

export function ProcessListClient() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  const [processes, setProcesses] = useState<LegadoProcess[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [isAlertOpen, setIsAlertOpen] = useState(false);
  const [processToDelete, setProcessToDelete] = useState<LegadoProcess | null>(null);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace('/login');
      return;
    }

    const q = query(
      collection(db, "legadoProcesses"),
      where("creatorId", "==", user.uid),
      orderBy("createdAt", "desc")
    );
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const userProcesses = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as LegadoProcess));
      setProcesses(userProcesses);
      setIsLoading(false);
    }, (error) => {
      console.error("Error fetching processes:", error);
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, [user, authLoading, router]);

  const handleEdit = (processId: string) => {
    // TODO: Implementar a rota de edição
    toast({ title: "Funcionalidade em desenvolvimento", description: "A edição de processos estará disponível em breve." });
    // router.push(`/legado/processes/edit/${processId}`);
  };

  const openDeleteAlert = (process: LegadoProcess) => {
    setProcessToDelete(process);
    setIsAlertOpen(true);
  };

  const handleDelete = async () => {
    if (!processToDelete) return;
    try {
      // TODO: Adicionar lógica para verificar se o processo está em uso em algum quadro antes de excluir.
      await deleteDoc(doc(db, 'legadoProcesses', processToDelete.id));
      toast({ title: "Processo excluído com sucesso!" });
    } catch (error) {
      console.error("Error deleting process:", error);
      toast({ variant: 'destructive', title: 'Erro', description: 'Não foi possível excluir o processo.' });
    } finally {
      setIsAlertOpen(false);
      setProcessToDelete(null);
    }
  };

  if (isLoading || authLoading) {
    return <ProcessListSkeleton />;
  }

  return (
    <div className="container mx-auto max-w-6xl py-8 px-4">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Meus Processos</h1>
          <p className="mt-1 text-muted-foreground">
            Crie e gerencie seus manuais de instruções e fluxos de trabalho.
          </p>
        </div>
        <Button onClick={() => router.push('/legado/processes/new')}>
          <Plus className="mr-2 h-4 w-4" />
          Criar Novo Processo
        </Button>
      </div>

      {processes.length === 0 ? (
        <div className="text-center py-16 border-2 border-dashed rounded-lg">
          <BookCopy className="h-12 w-12 mx-auto text-muted-foreground" />
          <h3 className="mt-4 text-xl font-semibold">Nenhum processo encontrado</h3>
          <p className="mt-2 text-muted-foreground">Clique em "Criar Novo Processo" para definir seu primeiro fluxo de trabalho.</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {processes.map(process => (
            <ProcessCard
              key={process.id}
              process={process}
              onEdit={() => handleEdit(process.id)}
              onDelete={() => openDeleteAlert(process)}
            />
          ))}
        </div>
      )}

      <AlertDialog open={isAlertOpen} onOpenChange={setIsAlertOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Você tem certeza?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta ação não pode ser desfeita. Isso excluirá permanentemente o processo "{processToDelete?.name}".
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setProcessToDelete(null)}>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive hover:bg-destructive/90">
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
