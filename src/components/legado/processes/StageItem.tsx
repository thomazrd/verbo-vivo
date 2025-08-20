
"use client";

import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useFormContext, Controller } from 'react-hook-form';
import { GripVertical, Trash2, Settings, Bot, Webhook, Plus, X } from 'lucide-react';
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

interface StageItemProps {
  id: string;
  index: number;
  remove: (index: number) => void;
  agents: LegadoAgent[];
}

export function StageItem({ id, index, remove, agents }: StageItemProps) {
  const { control, watch, setValue, getValues } = useFormContext();
  const stageType = watch(`stages.${index}.type`);
  const selectedAgentIds = watch(`stages.${index}.agentIds`);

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
        <DialogContent>
            <DialogHeader>
                <DialogTitle>Configurar Etapa: {watch(`stages.${index}.name`)}</DialogTitle>
                <DialogDescription>
                    Defina se esta etapa é manual ou automatizada.
                </DialogDescription>
            </DialogHeader>
            <div className="py-4 space-y-6">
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
                        <h4 className="font-semibold text-foreground">Configurações de Automação</h4>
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
                         <div className="space-y-2">
                            <Label className="flex items-center gap-2"><Bot className="h-4 w-4"/> Agentes de IA</Label>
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
                                    <Button type="button" variant="outline" className="w-full">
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
