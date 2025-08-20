

"use client";

import { useState, useEffect } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { useToast } from '@/hooks/use-toast';
import { db } from '@/lib/firebase';
import { addDoc, collection, serverTimestamp, doc, getDoc, updateDoc, onSnapshot, query, where, orderBy } from 'firebase/firestore';

import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Loader2, Plus, Save } from 'lucide-react';
import { StageItem } from './StageItem';
import { Skeleton } from '@/components/ui/skeleton';
import type { LegadoAgent } from '@/lib/types';

const stageSchema = z.object({
  id: z.string(),
  name: z.string().min(1, 'O nome da etapa é obrigatório.'),
  type: z.enum(['MANUAL', 'AUTOMATED']).default('MANUAL'),
  agentIds: z.union([z.array(z.string()), z.string()]).default([]), // Can be array of IDs or a single prompt string
  webhookUrl: z.string().url('URL do webhook inválida.').or(z.literal('')).nullable().default(null),
  directPrompt: z.string().optional().nullable(),
});

const processSchema = z.object({
  name: z.string().min(3, 'O nome do processo deve ter pelo menos 3 caracteres.'),
  stages: z.array(stageSchema).min(1, 'O processo deve ter pelo menos uma etapa.'),
});

type ProcessFormValues = z.infer<typeof processSchema>;

interface ProcessBuilderProps {
  processId?: string;
}

export function ProcessBuilder({ processId }: ProcessBuilderProps) {
  const { user } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(!!processId);
  const [agents, setAgents] = useState<LegadoAgent[]>([]);
  const isEditing = !!processId;

  const form = useForm<ProcessFormValues>({
    resolver: zodResolver(processSchema),
    defaultValues: {
      name: '',
      stages: [
        { id: 'todo', name: 'A Fazer', type: 'MANUAL', agentIds: [], webhookUrl: null },
        { id: 'doing', name: 'Fazendo', type: 'MANUAL', agentIds: [], webhookUrl: null },
        { id: 'done', name: 'Feito', type: 'MANUAL', agentIds: [], webhookUrl: null },
      ],
    },
  });

  const { fields, append, remove, move } = useFieldArray({
    control: form.control,
    name: 'stages',
  });
  
  useEffect(() => {
    if (isEditing && user) {
        const fetchProcess = async () => {
            const docRef = doc(db, 'legadoProcesses', processId);
            const docSnap = await getDoc(docRef);
            if (docSnap.exists()) {
                const data = docSnap.data();
                if (data.creatorId === user.uid) {
                    form.reset(data as ProcessFormValues);
                } else {
                    toast({ variant: 'destructive', title: 'Acesso Negado', description: 'Você não tem permissão para editar este processo.' });
                    router.push('/legado/processes');
                }
            } else {
                toast({ variant: 'destructive', title: 'Não Encontrado', description: 'O processo que você está tentando editar não existe.' });
                router.push('/legado/processes');
            }
            setIsLoading(false);
        };
        fetchProcess();
    }
  }, [processId, user, form, toast, router, isEditing]);

  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, "legadoAgents"), where("creatorId", "==", user.uid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
        const userAgents = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as LegadoAgent));
        setAgents(userAgents);
    });
    return () => unsubscribe();
  }, [user]);


  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = fields.findIndex((field) => field.id === active.id);
      const newIndex = fields.findIndex((field) => field.id === over.id);
      move(oldIndex, newIndex);
    }
  };

  const addStage = () => {
    append({
      id: `new-stage-${Date.now()}`,
      name: `Nova Etapa ${fields.length + 1}`,
      type: 'MANUAL',
      agentIds: [],
      webhookUrl: null,
      directPrompt: null,
    });
  };

  const onSubmit = async (values: ProcessFormValues) => {
    if (!user) return;
    setIsSaving(true);
    
    // Sanitize data before saving to Firestore
    const sanitizedStages = values.stages.map(stage => ({
        id: stage.id,
        name: stage.name,
        type: stage.type,
        agentIds: stage.agentIds || [],
        webhookUrl: stage.webhookUrl || null,
        directPrompt: stage.directPrompt || null,
    }));

    const dataToSave = {
        name: values.name,
        stages: sanitizedStages,
    };

    try {
        if (isEditing) {
            const processRef = doc(db, 'legadoProcesses', processId);
            await updateDoc(processRef, { ...dataToSave, updatedAt: serverTimestamp() });
            toast({ title: 'Processo atualizado com sucesso!' });
        } else {
            await addDoc(collection(db, 'legadoProcesses'), {
                ...dataToSave,
                creatorId: user.uid,
                createdAt: serverTimestamp(),
            });
            toast({ title: 'Processo salvo com sucesso!' });
        }
      router.push('/legado/processes');
    } catch (error) {
      console.error('Error saving process:', error);
      toast({ variant: 'destructive', title: 'Erro', description: 'Não foi possível salvar o processo.' });
    } finally {
      setIsSaving(false);
    }
  };
  
  if (isLoading) {
      return (
          <div className="container mx-auto max-w-2xl py-8 px-4 space-y-6">
              <Skeleton className="h-10 w-64 mb-8" />
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-64 w-full" />
              <div className="flex justify-end">
                <Skeleton className="h-10 w-32" />
              </div>
          </div>
      )
  }

  return (
    <div className="container mx-auto max-w-2xl py-8 px-4">
       <div className="flex items-center gap-4 mb-8">
        <Button variant="outline" size="icon" className="h-9 w-9" onClick={() => router.push('/legado/processes')}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{isEditing ? 'Editar Processo' : 'Novo Processo'}</h1>
          <p className="text-muted-foreground">Defina o manual de instruções para seus projetos.</p>
        </div>
      </div>
      
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>Nome do Processo</CardTitle>
                </CardHeader>
                <CardContent>
                    <FormField
                        control={form.control}
                        name="name"
                        render={({ field }) => (
                            <FormItem>
                                <FormControl>
                                    <Input placeholder="Ex: Refinamento de Ideias" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Etapas do Processo (Colunas do Kanban)</CardTitle>
                    <CardDescription>Adicione, renomeie e reordene as etapas do seu fluxo de trabalho.</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="space-y-3">
                         <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                            <SortableContext items={fields} strategy={verticalListSortingStrategy}>
                                {fields.map((field, index) => (
                                    <StageItem 
                                        key={field.id} 
                                        id={field.id} 
                                        index={index} 
                                        remove={remove} 
                                        agents={agents}
                                    />
                                ))}
                            </SortableContext>
                        </DndContext>
                    </div>
                    <Button type="button" variant="outline" className="w-full mt-4" onClick={addStage}>
                       <Plus className="mr-2 h-4 w-4" /> Adicionar Etapa
                    </Button>
                </CardContent>
            </Card>
            
             <div className="flex justify-end">
                <Button type="submit" disabled={isSaving}>
                    {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    <Save className="mr-2 h-4 w-4"/>
                    Salvar Processo
                </Button>
            </div>
        </form>
      </Form>
    </div>
  );
}
