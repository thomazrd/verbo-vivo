
"use client";

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useAuth } from '@/hooks/use-auth';
import { db } from '@/lib/firebase';
import { addDoc, collection, serverTimestamp, doc, updateDoc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import type { LegadoAgent } from '@/lib/types';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Loader2, Wand2 } from 'lucide-react';
import { IconPicker } from './IconPicker';
import { generateAgentPrompt } from '@/ai/flows/agent-prompt-generation-flow';
import { useTranslation } from 'react-i18next';

interface AgentEditorProps {
  isOpen: boolean;
  onClose: () => void;
  agent?: LegadoAgent | null;
}

const formSchema = z.object({
  name: z.string().min(3, { message: "O nome deve ter pelo menos 3 caracteres." }),
  prompt: z.string().min(10, { message: "A missão (prompt) deve ter pelo menos 10 caracteres." }),
  icon: z.string().default('Bot'),
});

export function AgentEditor({ isOpen, onClose, agent }: AgentEditorProps) {
  const { user, userProfile } = useAuth();
  const { toast } = useToast();
  const { i18n } = useTranslation();
  const [isLoading, setIsLoading] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      prompt: "",
      icon: "Bot",
    },
  });
  
  const agentName = form.watch('name');

  useEffect(() => {
    if (agent) {
      form.reset({
        name: agent.name,
        prompt: agent.prompt,
        icon: agent.icon,
      });
    } else {
      form.reset({
        name: "",
        prompt: "",
        icon: "Bot",
      });
    }
  }, [agent, form]);

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      form.reset();
      onClose();
    }
  };

  const handleGeneratePrompt = async () => {
    if (!agentName.trim()) {
      toast({ variant: 'destructive', title: 'Nome do agente necessário', description: 'Por favor, insira um nome para o agente antes de gerar o prompt.'});
      return;
    }
    setIsGenerating(true);
    try {
        const result = await generateAgentPrompt({
            role: agentName,
            language: userProfile?.preferredLanguage || i18n.language,
        });
        form.setValue('prompt', result.prompt, { shouldValidate: true });
    } catch(e) {
        console.error("Error generating agent prompt:", e);
        toast({ variant: 'destructive', title: 'Erro de IA', description: 'Não foi possível gerar a sugestão de prompt.'});
    } finally {
        setIsGenerating(false);
    }
  };

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    if (!user) return;
    setIsLoading(true);

    try {
      if (agent) {
        const agentRef = doc(db, 'legadoAgents', agent.id);
        await updateDoc(agentRef, { ...values });
        toast({ title: "Agente atualizado com sucesso!" });
      } else {
        const agentsCollectionRef = collection(db, 'legadoAgents');
        await addDoc(agentsCollectionRef, {
          ...values,
          creatorId: user.uid,
          createdAt: serverTimestamp(),
        });
        toast({ title: "Agente criado com sucesso!" });
      }
      handleOpenChange(false);
    } catch (error) {
      console.error("Error saving agent:", error);
      toast({ variant: 'destructive', title: 'Erro', description: 'Não foi possível salvar o agente.' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{agent ? 'Editar Agente' : 'Criar Novo Agente'}</DialogTitle>
          <DialogDescription>
            Defina a persona e a missão do seu especialista de IA.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-2">
            <div className="flex items-start gap-4">
              <FormField
                control={form.control}
                name="icon"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Ícone</FormLabel>
                    <FormControl>
                      <IconPicker value={field.value} onChange={field.onChange} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem className="flex-1">
                    <FormLabel>Nome do Agente</FormLabel>
                    <FormControl>
                      <Input placeholder="Ex: Analista de Negócios" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="prompt"
              render={({ field }) => (
                <FormItem>
                  <div className="flex justify-between items-center">
                    <FormLabel>Missão do Agente (Prompt)</FormLabel>
                    <Button type="button" variant="ghost" size="sm" onClick={handleGeneratePrompt} disabled={isGenerating || !agentName.trim()}>
                        {isGenerating ? <Loader2 className="h-4 w-4 animate-spin"/> : <Wand2 className="h-4 w-4" />}
                        <span className="ml-2">Gerar com IA</span>
                    </Button>
                  </div>
                  <FormControl>
                    <Textarea
                      placeholder="Você é um especialista em... Sua missão é..."
                      className="min-h-[150px]"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter className="pt-4">
              <Button type="button" variant="outline" onClick={() => handleOpenChange(false)}>Cancelar</Button>
              <Button type="submit" disabled={isLoading}>
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Salvar Agente
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
