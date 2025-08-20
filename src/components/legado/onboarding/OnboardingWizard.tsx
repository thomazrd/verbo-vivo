
"use client";

import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { db } from "@/lib/firebase";
import { doc, setDoc, writeBatch, collection } from "firebase/firestore";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { useToast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

// Step 1: Welcome
function WelcomeStep({ onNext }: { onNext: () => void }) {
  return (
    <motion.div
      key="welcome"
      initial={{ opacity: 0, x: 50 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -50 }}
      className="text-center"
    >
      <h1 className="text-3xl font-bold tracking-tight">Automatize suas ideias, sem complicação.</h1>
      <div className="mt-6 text-lg text-muted-foreground space-y-2 max-w-md mx-auto">
        <p>✅ Crie Processos: Defina o passo a passo do seu trabalho.</p>
        <p>🤖 Use Agentes de IA: Deixe a inteligência artificial trabalhar por você.</p>
        <p>🚀 Acelere Resultados: Foque no que realmente importa.</p>
      </div>
      <Button size="lg" className="mt-8" onClick={onNext}>
        Começar Meu Primeiro Projeto
      </Button>
    </motion.div>
  );
}

// Step 2: Project Creation Wizard
function ProjectCreationWizard({ onFinish }: { onFinish: (boardId: string) => void }) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [step, setStep] = useState(1);
  const [projectName, setProjectName] = useState("");
  const [projectPurpose, setProjectPurpose] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleCreateBoard = async () => {
    if (!user || !projectName.trim()) {
      toast({ variant: 'destructive', title: 'Nome do projeto é obrigatório.' });
      return;
    }
    setIsLoading(true);

    try {
      const batch = writeBatch(db);

      // 1. Create a default blank process
      const processRef = doc(collection(db, "legadoProcesses"));
      batch.set(processRef, {
        name: `Processo de ${projectName}`,
        stages: [
          { id: 'todo', name: 'A Fazer', type: 'MANUAL', agentIds: [], webhookUrl: null },
          { id: 'doing', name: 'Fazendo', type: 'MANUAL', agentIds: [], webhookUrl: null },
          { id: 'done', name: 'Feito', type: 'MANUAL', agentIds: [], webhookUrl: null },
        ],
        creatorId: user.uid,
        createdAt: new Date(),
      });

      // 2. Create the board linked to the new process
      const boardRef = doc(collection(db, "legadoBoards"));
      batch.set(boardRef, {
        name: projectName,
        purpose: projectPurpose || null,
        processId: processRef.id,
        ownerId: user.uid,
        createdAt: new Date(),
      });

      // 3. Update user's onboarding status
      const userRef = doc(db, "users", user.uid);
      batch.update(userRef, { legadoOnboardingCompleted: true });
      
      await batch.commit();

      toast({ title: "Projeto criado com sucesso!" });
      onFinish(boardRef.id);
    } catch (error) {
      console.error("Error creating board:", error);
      toast({ variant: 'destructive', title: 'Erro', description: 'Não foi possível criar seu projeto.' });
      setIsLoading(false);
    }
  };

  return (
    <motion.div
        key="wizard"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="w-full max-w-lg mx-auto"
    >
      <Card className="p-6">
        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div
              key="step1"
              exit={{ opacity: 0, x: -50 }}
              className="space-y-4 text-center"
            >
              <h2 className="text-xl font-semibold">1/2: Como vamos chamar seu projeto?</h2>
              <Input
                placeholder="Ex: Lançamento do App"
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
                className="text-center text-lg h-12"
              />
              <Button onClick={() => setStep(2)} disabled={!projectName.trim()}>Avançar</Button>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-4 text-center"
            >
              <h2 className="text-xl font-semibold">2/2: Qual o propósito do projeto? (Opcional)</h2>
               <Textarea
                placeholder="Ex: Ajudar pequenos empreendedores a crescer"
                value={projectPurpose}
                onChange={(e) => setProjectPurpose(e.target.value)}
                className="text-center min-h-[100px]"
              />
              <div className="flex justify-center gap-4">
                <Button variant="outline" onClick={() => setStep(1)}>Voltar</Button>
                <Button onClick={handleCreateBoard} disabled={isLoading}>
                    {isLoading ? <Loader2 className="animate-spin" /> : "Criar Quadro"}
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </Card>
    </motion.div>
  );
}


export function OnboardingWizard() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState<"welcome" | "wizard">("welcome");
  
  const handleFinish = (boardId: string) => {
    // TODO: Redirect to the actual board view
    router.push(`/home`); // Placeholder redirect
  };

  return (
    <div className="flex h-full w-full items-center justify-center p-4">
        <AnimatePresence mode="wait">
            {currentStep === "welcome" && (
                <WelcomeStep onNext={() => setCurrentStep("wizard")} />
            )}
            {currentStep === "wizard" && (
                <ProjectCreationWizard onFinish={handleFinish} />
            )}
        </AnimatePresence>
    </div>
  );
}
