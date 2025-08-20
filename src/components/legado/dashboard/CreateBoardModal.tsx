
"use client";

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useAuth } from '@/hooks/use-auth';
import { db } from '@/lib/firebase';
import { addDoc, collection, serverTimestamp, writeBatch, doc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import type { LegadoProcess } from '@/lib/types';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from '@/components/ui/form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2 } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { AnimatePresence, motion } from 'framer-motion';

interface CreateBoardModalProps {
  isOpen: boolean;
  onClose: () => void;
  processes: LegadoProcess[];
}

const formSchema = z.object({
  name: z.string().min(3, { message: "O nome do projeto deve ter pelo menos 3 caracteres." }),
  useProcess: z.boolean().default(false),
  processId: z.string().optional(),
}).refine(data => !data.useProcess || (data.useProcess && !!data.processId), {
    message: "Por favor, selecione um processo.",
    path: ["processId"],
});


export function CreateBoardModal({ isOpen, onClose, processes }: CreateBoardModalProps) {
    const { user } = useAuth();
    const { toast } = useToast();
    const [isLoading, setIsLoading] = useState(false);

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: { name: "", useProcess: false },
    });
    
    const useProcess = form.watch('useProcess');

    const handleOpenChange = (open: boolean) => {
        if (!open) {
            form.reset();
            onClose();
        }
    };
    
    const createDefaultProcess = async (batch: any, projectName: string) => {
        const processRef = doc(collection(db, "legadoProcesses"));
        batch.set(processRef, {
            name: `Processo Padrão de ${projectName}`,
            stages: [
              { id: 'todo', name: 'A Fazer', type: 'MANUAL', agentIds: [], webhookUrl: null },
              { id: 'doing', name: 'Fazendo', type: 'MANUAL', agentIds: [], webhookUrl: null },
              { id: 'done', name: 'Feito', type: 'MANUAL', agentIds: [], webhookUrl: null },
            ],
            creatorId: user!.uid,
            createdAt: serverTimestamp(),
        });
        return processRef.id;
    }

    const onSubmit = async (values: z.infer<typeof formSchema>) => {
        if (!user) return;
        setIsLoading(true);

        try {
            const batch = writeBatch(db);
            const boardRef = doc(collection(db, "legadoBoards"));
            
            let processIdToUse = values.processId;
            if (!values.useProcess) {
                processIdToUse = await createDefaultProcess(batch, values.name);
            }

            batch.set(boardRef, {
                name: values.name,
                purpose: null,
                processId: processIdToUse,
                ownerId: user.uid,
                createdAt: serverTimestamp(),
            });

            await batch.commit();

            toast({ title: "Projeto criado com sucesso!" });
            handleOpenChange(false);
        } catch (error) {
            console.error("Error creating board:", error);
            toast({ variant: 'destructive', title: 'Erro', description: 'Não foi possível criar o projeto.' });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={handleOpenChange}>
            <DialogContent>
                 <DialogHeader>
                    <DialogTitle>Criar Novo Projeto</DialogTitle>
                    <DialogDescription>
                        Dê um nome ao seu projeto e escolha um fluxo de trabalho para começar.
                    </DialogDescription>
                </DialogHeader>
                 <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-2">
                        <FormField
                            control={form.control}
                            name="name"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Nome do Projeto</FormLabel>
                                    <FormControl>
                                        <Input placeholder="Ex: Lançamento do App" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="useProcess"
                            render={({ field }) => (
                                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                                    <div className="space-y-0.5">
                                        <FormLabel>Criar a partir de um Processo?</FormLabel>
                                        <FormDescription>
                                            Use um fluxo de trabalho já definido.
                                        </FormDescription>
                                    </div>
                                    <FormControl>
                                        <Switch
                                            checked={field.value}
                                            onCheckedChange={field.onChange}
                                            disabled={processes.length === 0}
                                        />
                                    </FormControl>
                                </FormItem>
                            )}
                        />
                        <AnimatePresence>
                        {useProcess && (
                            <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                            >
                                <FormField
                                    control={form.control}
                                    name="processId"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Selecione o Processo</FormLabel>
                                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                <FormControl>
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Selecione um processo..." />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent>
                                                    {processes.map(p => (
                                                        <SelectItem key={p.id} value={p.id}>
                                                            {p.name}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </motion.div>
                        )}
                        </AnimatePresence>
                        <DialogFooter className="pt-4">
                            <Button type="button" variant="outline" onClick={() => handleOpenChange(false)}>Cancelar</Button>
                            <Button type="submit" disabled={isLoading}>
                                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                Criar Projeto
                            </Button>
                        </DialogFooter>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    );
}
