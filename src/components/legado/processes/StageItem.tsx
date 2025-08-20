

"use client";

import { useState } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useFormContext, Controller } from 'react-hook-form';
import { GripVertical, Trash2, Settings, Bot, Webhook, Plus, X, BrainCircuit, Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import type { LegadoAgent } from '@/lib/types';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { useAuth } from '@/hooks/use-auth';
import { useToast } from '@/hooks/use-toast';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Loader2 } from 'lucide-react';

interface StageItemProps {
  id: string;
  index: number;
  remove: (index: number) => void;
  agents: LegadoAgent[];
}

export function StageItem({ id, index, remove, agents }: StageItemProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const { control, watch, setValue, getValues } = useFormContext();
  const stageType = watch(`stages.${index}.type`);
  const selectedAgentIds = watch(`stages.${index}.agentIds`);
  const directPrompt = watch(`stages.${index}.directPrompt`);

  const [automationSource, setAutomationSource] = useState<'agents' | 'direct'>(() => {
    return Array.isArray(selectedAgentIds) && selectedAgentIds.length > 0 ? 'agents' : 'direct';
  });

  const [newAgentName, setNewAgentName] = useState('');
  const [isSavingAgent, setIsSavingAgent] = useState(false);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };
  
  const handleAgentSelect = (agentId: string) => {
    const currentIds = getValues(`stages.${index}.agentIds`) || [];
    if (!currentIds.includes(agentId)) {
        setValue(`stages.${index}.agentIds`, [...currentIds, agentId]);
    }
  }

  const handleAgentRemove = (agentId: string) => {
    const currentIds = getValues(`stages.${index}.agentIds`) || [];
    setValue(`stages.${index}.agentIds`, currentIds.filter((id: string) => id !== agentId));
  }
  
  const selectedAgents = agents.filter(agent => selectedAgentIds?.includes(agent.id));

  const handleSaveAsAgent = async () => {
    if (!user || !directPrompt || !newAgentName.trim()) {
        toast({ variant: 'destructive', title: 'Erro', description: 'O prompt e o nome do novo agente são obrigatórios.'});
        return;
    }
    setIsSavingAgent(true);
    try {
        const agentsCollectionRef = collection(db, 'legadoAgents');
        await addDoc(agentsCollectionRef, {
            name: newAgentName,
            prompt: directPrompt,
            icon: 'Bot', // Default icon
            creatorId: user.uid,
            createdAt: serverTimestamp(),
        });
        toast({ title: 'Agente Salvo!', description: `O agente "${newAgentName}" foi criado e pode ser reutilizado.` });
        setNewAgentName('');
    } catch(e) {
        console.error("Error saving agent from prompt:", e);
        toast({ variant: 'destructive', title: 'Erro', description: 'Não foi possível salvar o agente.' });
    } finally {
        setIsSavingAgent(false);
    }
  }


  return (
    <div ref={setNodeRef} style={style} className="flex items-center gap-2">
      <Button variant="ghost" size="icon" {...attributes} {...listeners} className="cursor-grab">
        <GripVertical className="h-5 w-5 text-muted-foreground" />
      </Button>
      <div className="flex-1">
         <Controller
            name={`stages.${index}.name`}
            control={control}
            render={({ field }) => <Input {...field} placeholder="Nome da etapa" />}
        />
      </div>

       <Dialog>
        <DialogTrigger asChild>
          <Button variant="outline" size="icon">
            <Settings className="h-4 w-4" />
          </Button>
        </DialogTrigger>
        <DialogContent className="max-h-[90vh] flex flex-col">
            <DialogHeader>
                <DialogTitle>Configurar Etapa: {watch(`stages.${index}.name`)}</DialogTitle>
                <DialogDescription>
                    Defina se esta etapa é manual ou automatizada.
                </DialogDescription>
            </DialogHeader>
            <div className="py-4 space-y-6 overflow-y-auto pr-2">
                <Controller
                    name={`stages.${index}.type`}
                    control={control}
                    render={({ field }) => (
                         <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="grid grid-cols-2 gap-4">
                            <div>
                                <RadioGroupItem value="MANUAL" id={`manual-${index}`} className="peer sr-only" />
                                <Label htmlFor={`manual-${index}`} className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary">
                                    Manual
                                </Label>
                            </div>
                             <div>
                                <RadioGroupItem value="AUTOMATED" id={`automated-${index}`} className="peer sr-only" />
                                <Label htmlFor={`automated-${index}`} className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary">
                                    Automatizada
                                </Label>
                            </div>
                        </RadioGroup>
                    )}
                />

                {stageType === 'AUTOMATED' && (
                    <div className="space-y-4 pt-4 border-t">
                        <h4 className="font-semibold text-foreground">Fonte da Automação</h4>
                        <RadioGroup value={automationSource} onValueChange={(value) => setAutomationSource(value as 'agents' | 'direct')} className="flex gap-4">
                            <div className="flex items-center space-x-2">
                                <RadioGroupItem value="agents" id={`source-agents-${index}`} />
                                <Label htmlFor={`source-agents-${index}`}>Usar Agentes</Label>
                            </div>
                            <div className="flex items-center space-x-2">
                                <RadioGroupItem value="direct" id={`source-direct-${index}`} />
                                <Label htmlFor={`source-direct-${index}`}>Usar Prompt Direto</Label>
                            </div>
                        </RadioGroup>

                        {automationSource === 'agents' && (
                            <div className="space-y-2 p-3 border rounded-md">
                                <Label className="flex items-center gap-2"><Bot className="h-4 w-4"/> Agentes de IA Selecionados</Label>
                                <div className="flex flex-wrap gap-2">
                                    {selectedAgents.map(agent => (
                                        <Badge key={agent.id} variant="secondary">
                                            {agent.name}
                                            <button onClick={() => handleAgentRemove(agent.id)} className="ml-1.5 rounded-full hover:bg-background/50 p-0.5">
                                                <X className="h-3 w-3"/>
                                            </button>
                                        </Badge>
                                    ))}
                                </div>
                                <Popover>
                                    <PopoverTrigger asChild>
                                        <Button type="button" variant="outline" size="sm" className="w-full mt-2">
                                            <Plus className="mr-2 h-4 w-4" /> Adicionar Agente
                                        </Button>
                                    </PopoverTrigger>
                                    <PopoverContent className="p-0 w-64" align="start">
                                        <Command>
                                            <CommandInput placeholder="Buscar agente..." />
                                            <CommandList>
                                                <CommandEmpty>Nenhum agente encontrado.</CommandEmpty>
                                                <CommandGroup>
                                                    {agents.map(agent => (
                                                        <CommandItem
                                                            key={agent.id}
                                                            onSelect={() => handleAgentSelect(agent.id)}
                                                            disabled={selectedAgentIds?.includes(agent.id)}
                                                        >
                                                            {agent.name}
                                                        </CommandItem>
                                                    ))}
                                                </CommandGroup>
                                            </CommandList>
                                        </Command>
                                    </PopoverContent>
                                </Popover>
                            </div>
                        )}

                        {automationSource === 'direct' && (
                             <div className="space-y-2 p-3 border rounded-md">
                                <Label className="flex items-center gap-2"><BrainCircuit className="h-4 w-4"/> Prompt Direto</Label>
                                 <Controller
                                    name={`stages.${index}.directPrompt`}
                                    control={control}
                                    render={({ field }) => (
                                        <Textarea 
                                            placeholder="Você é um especialista em..." 
                                            className="min-h-[120px]" 
                                            value={field.value || ''}
                                            onChange={field.onChange}
                                        />
                                    )}
                                />
                                <div className="flex flex-col sm:flex-row gap-2">
                                    <Input value={newAgentName} onChange={(e) => setNewAgentName(e.target.value)} placeholder="Nome para o novo agente..." />
                                     <Button type="button" variant="secondary" onClick={handleSaveAsAgent} disabled={isSavingAgent || !directPrompt || !newAgentName.trim()}>
                                        {isSavingAgent ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Save className="h-4 w-4 mr-2" />}
                                        Salvar como Agente
                                     </Button>
                                </div>
                             </div>
                        )}

                        <div className="space-y-2">
                            <Label htmlFor={`webhook-${index}`} className="flex items-center gap-2"><Webhook className="h-4 w-4"/> URL do Webhook (n8n)</Label>
                            <Controller
                                name={`stages.${index}.webhookUrl`}
                                control={control}
                                render={({ field }) => (
                                    <Input 
                                        id={`webhook-${index}`} 
                                        placeholder="Cole a URL do webhook do seu fluxo n8n"
                                        value={field.value || ''}
                                        onChange={field.onChange}
                                    />
                                )}
                            />
                        </div>
                    </div>
                )}
            </div>
            <DialogFooter>
                 <DialogTrigger asChild>
                    <Button type="button" variant="secondary">Fechar</Button>
                 </DialogTrigger>
            </DialogFooter>
        </DialogContent>
      </Dialog>

      <Button variant="ghost" size="icon" onClick={() => remove(index)} className="text-destructive">
        <Trash2 className="h-4 w-4" />
      </Button>
    </div>
  );
}
