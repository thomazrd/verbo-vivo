
"use client";

import { useState, useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useAuth } from '@/hooks/use-auth';
import { useToast } from '@/hooks/use-toast';
import type { LegadoTask, LegadoProcess, LegadoAgent, AutomationResult } from '@/lib/types';
import { executeLegadoSingleStep } from '@/ai/flows/legado-automation-flow';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2, PlayCircle, Bot, ListChecks, Target, CheckCircle, XCircle } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Card, CardContent } from '@/components/ui/card';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Label } from '@/components/ui/label';

interface TaskDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  task: LegadoTask;
  boardId: string;
  process: LegadoProcess;
  allProcesses: LegadoProcess[];
  agents: LegadoAgent[];
}

const formSchema = z.object({
  title: z.string().min(3, "O título deve ter pelo menos 3 caracteres."),
  description: z.string().optional(),
  automationType: z.enum(['MANUAL', 'FULL_PROCESS', 'SINGLE_STEP', 'SINGLE_AGENT']).default('MANUAL'),
  selectedProcessId: z.string().optional(),
  selectedStepId: z.string().optional(),
  selectedAgentId: z.string().optional(),
  automationInput: z.string().optional(),
});

type TaskFormValues = z.infer<typeof formSchema>;

function ResultCard({ result }: { result: AutomationResult }) {
    const hasError = !!result.error;
    const completedAt = result.completedAt ? format((result.completedAt as any).toDate(), 'dd/MM/yy HH:mm:ss', { locale: ptBR }) : 'agora';

    return (
        <Card className={hasError ? "border-destructive/50" : ""}>
            <CardContent className="p-3">
                <div className="flex justify-between items-center text-xs text-muted-foreground mb-2">
                    <span className="font-semibold">{result.stageName}</span>
                    <span>{completedAt}</span>
                </div>
                 {hasError ? (
                    <div className="p-2 bg-destructive/10 rounded-md">
                        <p className="text-sm font-semibold text-destructive flex items-center gap-2"><XCircle className="h-4 w-4"/> Falha na Execução</p>
                        <p className="text-xs text-destructive/80 mt-1">{result.error}</p>
                    </div>
                ) : (
                    <Textarea 
                        readOnly
                        value={result.output}
                        className="text-sm font-mono bg-background/50 h-32"
                    />
                )}
            </CardContent>
        </Card>
    )
}

export function TaskDetailModal({ isOpen, onClose, task, boardId, process, allProcesses, agents }: TaskDetailModalProps) {
    const { user } = useAuth();
    const { toast } = useToast();
    const [isSaving, setIsSaving] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);

    const form = useForm<TaskFormValues>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            title: task.title || '',
            description: task.automationInput || '',
            automationType: task.automationType || 'MANUAL',
            selectedProcessId: task.selectedProcessId || process.id,
            selectedStepId: task.selectedStepId || undefined,
            selectedAgentId: task.selectedAgentId || undefined,
            automationInput: task.automationInput || '',
        },
    });
    
    useEffect(() => {
        form.reset({
            title: task.title || '',
            description: task.automationInput || '',
            automationType: task.automationType || 'MANUAL',
            selectedProcessId: task.selectedProcessId || process.id,
            selectedStepId: task.selectedStepId || undefined,
            selectedAgentId: task.selectedAgentId || undefined,
            automationInput: task.automationInput || '',
        })
    }, [task, process, form]);

    const automationType = form.watch('automationType');

    const handleSave = async (values: TaskFormValues) => {
        setIsSaving(true);
        const taskRef = doc(db, `legadoBoards/${boardId}/tasks`, task.id);
        
        const dataToSave = {
            title: values.title,
            automationInput: values.description,
            automationType: values.automationType,
            selectedProcessId: values.selectedProcessId || null,
            selectedStepId: values.selectedStepId || null,
            selectedAgentId: values.selectedAgentId || null,
        }

        try {
            await updateDoc(taskRef, dataToSave);
            toast({ title: "Tarefa atualizada!" });
        } catch (error) {
            console.error("Error updating task:", error);
            toast({ variant: 'destructive', title: "Erro", description: "Não foi possível salvar a tarefa." });
        } finally {
            setIsSaving(false);
        }
    };
    
    const handleStartAutomation = async () => {
        if (!user) {
            toast({ variant: 'destructive', title: "Não autenticado." });
            return;
        }
        setIsProcessing(true);
        
        await form.handleSubmit(handleSave)();

        const taskRef = doc(db, `legadoBoards/${boardId}/tasks`, task.id);
        await updateDoc(taskRef, { automationStatus: 'RUNNING' });

        try {
            const values = form.getValues();
            const processToRun = allProcesses.find(p => p.id === values.selectedProcessId) || process;
            
            let stagesToRun = [];
            switch(values.automationType) {
                case 'FULL_PROCESS':
                    stagesToRun = processToRun.stages.filter(s => s.type === 'AUTOMATED');
                    break;
                case 'SINGLE_STEP':
                    const singleStage = processToRun.stages.find(s => s.id === values.selectedStepId);
                    if (singleStage && singleStage.type === 'AUTOMATED') stagesToRun.push(singleStage);
                    break;
                case 'SINGLE_AGENT':
                     stagesToRun.push({ id: 'single-agent', type: 'AUTOMATED', name: 'Agente Único', agentIds: values.selectedAgentId ? [values.selectedAgentId] : [] });
                     break;
            }

            let lastOutput: string | null = null;
            for (const stage of stagesToRun) {
                const result = await executeLegadoSingleStep({
                    uid: user.uid,
                    boardId: boardId,
                    taskId: task.id,
                    stageId: stage.id,
                    previousStepOutput: lastOutput,
                });

                if (result.success) {
                    lastOutput = result.output;
                } else {
                    toast({ variant: 'destructive', title: `Falha na etapa: ${stage.name}`, description: result.error });
                    await updateDoc(taskRef, { automationStatus: 'FAILED' });
                    setIsProcessing(false);
                    return;
                }
            }

            await updateDoc(taskRef, { automationStatus: 'COMPLETED' });
            toast({ title: "Automação Concluída!", description: "Todas as etapas foram processadas." });

        } catch (error: any) {
            await updateDoc(taskRef, { automationStatus: 'FAILED' });
            const errorMessage = error.message || "Ocorreu um erro desconhecido.";
            toast({ variant: 'destructive', title: "Erro de Automação", description: errorMessage });
        } finally {
            setIsProcessing(false);
        }
    };


    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-2xl">
                <DialogHeader>
                    <DialogTitle>Detalhes da Tarefa</DialogTitle>
                     <DialogDescription>
                        Visualize e configure os detalhes e a automação desta tarefa.
                    </DialogDescription>
                </DialogHeader>
                <Tabs defaultValue="details">
                     <TabsList className="grid w-full grid-cols-2">
                        <TabsTrigger value="details">Detalhes</TabsTrigger>
                        <TabsTrigger value="history">Resultados ({task.automationResults?.length || 0})</TabsTrigger>
                    </TabsList>
                    <TabsContent value="details">
                        <Form {...form}>
                            <form onSubmit={form.handleSubmit(handleSave)} className="space-y-4 py-4 max-h-[70vh] overflow-y-auto pr-2">
                                <FormField
                                    control={form.control}
                                    name="title"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormControl><Input {...field} className="text-lg h-11 font-semibold border-none shadow-none -ml-3" /></FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="description"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Descrição / Ideia Crua</FormLabel>
                                            <FormControl>
                                                <Textarea placeholder="Descreva os detalhes da tarefa ou a ideia a ser processada..." {...field} className="min-h-[120px]" />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <div className="space-y-3 pt-4 border-t">
                                    <h3 className="font-semibold">Automação</h3>
                                    <FormField
                                        control={form.control}
                                        name="automationType"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Tipo de Automação</FormLabel>
                                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                    <FormControl><SelectTrigger><SelectValue placeholder="Selecione..." /></SelectTrigger></FormControl>
                                                    <SelectContent>
                                                        <SelectItem value="MANUAL">Manual (Nenhuma)</SelectItem>
                                                        <SelectItem value="FULL_PROCESS"><ListChecks className="h-4 w-4 mr-2 inline-block"/> Processo Inteiro</SelectItem>
                                                        <SelectItem value="SINGLE_STEP"><Target className="h-4 w-4 mr-2 inline-block"/> Etapa Específica</SelectItem>
                                                        <SelectItem value="SINGLE_AGENT"><Bot className="h-4 w-4 mr-2 inline-block"/> Agente Específico</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                            </FormItem>
                                        )}
                                    />
                                    {automationType === 'FULL_PROCESS' && (
                                         <FormField
                                            control={form.control}
                                            name="selectedProcessId"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Processo a ser executado</FormLabel>
                                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                         <FormControl><SelectTrigger><SelectValue placeholder="Selecione o processo..." /></SelectTrigger></FormControl>
                                                         <SelectContent>
                                                            {allProcesses.map(proc => <SelectItem key={proc.id} value={proc.id}>{proc.name}</SelectItem>)}
                                                         </SelectContent>
                                                    </Select>
                                                </FormItem>
                                            )}
                                        />
                                    )}
                                    {automationType === 'SINGLE_STEP' && (
                                        <FormField
                                            control={form.control}
                                            name="selectedStepId"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Etapa do Processo</FormLabel>
                                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                         <FormControl><SelectTrigger><SelectValue placeholder="Selecione a etapa..." /></SelectTrigger></FormControl>
                                                         <SelectContent>
                                                            {process.stages.map(stage => <SelectItem key={stage.id} value={stage.id}>{stage.name}</SelectItem>)}
                                                         </SelectContent>
                                                    </Select>
                                                </FormItem>
                                            )}
                                        />
                                    )}
                                     {automationType === 'SINGLE_AGENT' && (
                                        <FormField
                                            control={form.control}
                                            name="selectedAgentId"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Agente de IA</FormLabel>
                                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                         <FormControl><SelectTrigger><SelectValue placeholder="Selecione o agente..." /></SelectTrigger></FormControl>
                                                         <SelectContent>
                                                             {agents.map(agent => <SelectItem key={agent.id} value={agent.id}>{agent.name}</SelectItem>)}
                                                         </SelectContent>
                                                    </Select>
                                                </FormItem>
                                            )}
                                        />
                                    )}
                                </div>
                                <div className="space-y-2 pt-4 border-t">
                                     <h3 className="font-semibold">Execução</h3>
                                      <FormField
                                        control={form.control}
                                        name="automationInput"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Entrada (Input)</FormLabel>
                                                <FormControl>
                                                    <Textarea placeholder="Dados para a automação. Pode ser preenchido com a descrição." {...field} className="min-h-[80px]" />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                     <Button type="button" onClick={handleStartAutomation} className="w-full" disabled={isProcessing}>
                                        {isProcessing || task.automationStatus === 'RUNNING' ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : <PlayCircle className="mr-2 h-4 w-4"/>}
                                        {task.automationStatus === 'RUNNING' ? 'Processando...' : 'Iniciar Tarefa / Processar'}
                                    </Button>
                                </div>
                                
                                <DialogFooter className="pt-6">
                                    <Button type="button" variant="outline" onClick={onClose}>Fechar</Button>
                                    <Button type="submit" disabled={isSaving}>
                                        {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                        Salvar Alterações
                                    </Button>
                                </DialogFooter>
                            </form>
                        </Form>
                    </TabsContent>
                    <TabsContent value="history" className="max-h-[70vh] overflow-y-auto pr-2">
                        <div className="py-4 space-y-3">
                            {task.automationResults?.length > 0 ? (
                                task.automationResults.map((result, index) => <ResultCard key={index} result={result} />)
                            ) : (
                                 <div className="py-8 text-center text-muted-foreground">O histórico de execuções aparecerá aqui.</div>
                            )}
                        </div>
                    </TabsContent>
                </Tabs>
            </DialogContent>
        </Dialog>
    )
}
