
"use client";

import { useState } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { useToast } from '@/hooks/use-toast';
import { db } from '@/lib/firebase';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';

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

const stageSchema = z.object({
  id: z.string(),
  name: z.string().min(1, 'O nome da etapa é obrigatório.'),
  type: z.enum(['MANUAL', 'AUTOMATED']).default('MANUAL'),
  agentIds: z.array(z.string()).default([]),
  webhookUrl: z.string().url('URL do webhook inválida.').or(z.literal('')).nullable().default(null),
});

const processSchema = z.object({
  name: z.string().min(3, 'O nome do processo deve ter pelo menos 3 caracteres.'),
  stages: z.array(stageSchema).min(1, 'O processo deve ter pelo menos uma etapa.'),
});

type ProcessFormValues = z.infer<typeof processSchema>;

export function ProcessBuilder() {
  const { user } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [isSaving, setIsSaving] = useState(false);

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

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (active.id !== over?.id) {
      const oldIndex = fields.findIndex((field) => field.id === active.id);
      const newIndex = fields.findIndex((field) => field.id === over?.id);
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
    });
  };

  const onSubmit = async (values: ProcessFormValues) => {
    if (!user) return;
    setIsSaving(true);
    try {
      await addDoc(collection(db, 'legadoProcesses'), {
        name: values.name,
        stages: values.stages,
        creatorId: user.uid,
        createdAt: serverTimestamp(),
      });
      toast({ title: 'Processo salvo com sucesso!' });
      router.push('/legado/processes'); // TODO: Create this page
    } catch (error) {
      console.error('Error saving process:', error);
      toast({ variant: 'destructive', title: 'Erro', description: 'Não foi possível salvar o processo.' });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="container mx-auto max-w-2xl py-8 px-4">
       <div className="flex items-center gap-4 mb-8">
        <Button variant="outline" size="icon" className="h-9 w-9" onClick={() => router.back()}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Construtor de Processos</h1>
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
                                    <StageItem key={field.id} index={index} control={form.control} remove={remove} />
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
