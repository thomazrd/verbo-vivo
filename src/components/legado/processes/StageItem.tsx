
"use client";

import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useFormContext, Controller } from 'react-hook-form';
import { GripVertical, Trash2, Settings, Bot, Webhook } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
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

interface StageItemProps {
  index: number;
  control: any; // from useForm
  remove: (index: number) => void;
}

export function StageItem({ index, control, remove }: StageItemProps) {
  const { watch, setValue } = useFormContext();
  const stageType = watch(`stages.${index}.type`);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
  } = useSortable({ id: control.fields[index].id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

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
                            <Button type="button" variant="outline" className="w-full" disabled>
                                <Plus className="mr-2 h-4 w-4" /> Adicionar Agente (em breve)
                            </Button>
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
