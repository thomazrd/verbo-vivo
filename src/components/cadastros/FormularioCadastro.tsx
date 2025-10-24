
"use client";

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useAuth } from '@/hooks/use-auth';
import { useToast } from '@/hooks/use-toast';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2 } from 'lucide-react';
import { ScrollArea } from '../ui/scroll-area';

export type EntityType = 'escolas' | 'turmas' | 'professores' | 'alunos';

interface FormularioCadastroProps {
  isOpen: boolean;
  onClose: () => void;
  entityType: EntityType;
  entityData?: any | null;
}

// Schemas
const escolaSchema = z.object({
  nome: z.string().min(3, "Nome muito curto"),
  address: z.string().optional(),
  phone: z.string().optional(),
});

const turmaSchema = z.object({
  nome: z.string().min(3, "Nome muito curto"),
  periodo: z.string().min(1, "Período é obrigatório"),
  escolaId: z.string().min(1, "Escola é obrigatória"),
  professorId: z.string().min(1, "Professor é obrigatório"),
});

const professorSchema = z.object({
  nome: z.string().min(3, "Nome muito curto"),
  email: z.string().email("Email inválido"),
  subjects: z.string().min(3, "Informe ao menos uma disciplina"),
});

const alunoSchema = z.object({
  nomeCompleto: z.string().min(3, "Nome muito curto"),
  dataNascimento: z.string().min(1, "Data de nascimento é obrigatória"),
  cpf: z.string().optional(),
  escolaId: z.string().min(1, "Escola é obrigatória"),
  turmaId: z.string().min(1, "Turma é obrigatória"),
  responsavelNome: z.string().min(3, "Nome do responsável é obrigatório"),
  responsavelEmail: z.string().email("Email do responsável inválido"),
  responsavelCelular: z.string().optional(),
});

const formSchemas = {
    escolas: escolaSchema,
    turmas: turmaSchema,
    professores: professorSchema,
    alunos: alunoSchema,
};

const formTitles: Record<EntityType, string> = {
    escolas: 'Escola',
    turmas: 'Turma',
    professores: 'Professor',
    alunos: 'Aluno',
}

export function FormularioCadastro({ isOpen, onClose, entityType, entityData }: FormularioCadastroProps) {
    const { toast } = useToast();
    const [isSaving, setIsSaving] = useState(false);

    const form = useForm({
        resolver: zodResolver(formSchemas[entityType]),
        defaultValues: entityData || {},
    });

    useEffect(() => {
        form.reset(entityData || {});
    }, [entityData, form, isOpen]);
    
    const handleOpenChange = (open: boolean) => {
        if (!open) {
            form.reset();
            onClose();
        }
    };
    
    const onSubmit = async (values: any) => {
        setIsSaving(true);
        console.log("Saving data for", entityType, values);
        await new Promise(resolve => setTimeout(resolve, 1500)); // Simulate API call
        toast({ title: "Sucesso!", description: `${formTitles[entityType]} ${entityData ? 'atualizado(a)' : 'cadastrado(a)'} com sucesso.` });
        setIsSaving(false);
        handleOpenChange(false);
    };

    const renderFormFields = () => {
        switch(entityType) {
            case 'escolas':
                return (
                    <>
                        <FormField name="nome" control={form.control} render={({ field }) => (
                            <FormItem><FormLabel>Nome da Escola</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                        )}/>
                        <FormField name="address" control={form.control} render={({ field }) => (
                            <FormItem><FormLabel>Endereço</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                        )}/>
                        <FormField name="phone" control={form.control} render={({ field }) => (
                            <FormItem><FormLabel>Telefone</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                        )}/>
                    </>
                );
            case 'turmas':
                 return (
                    <>
                        <FormField name="nome" control={form.control} render={({ field }) => (
                            <FormItem><FormLabel>Nome da Turma</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                        )}/>
                        <FormField name="periodo" control={form.control} render={({ field }) => (
                             <FormItem>
                                <FormLabel>Período</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <FormControl><SelectTrigger><SelectValue placeholder="Selecione..." /></SelectTrigger></FormControl>
                                    <SelectContent>
                                        <SelectItem value="Matutino">Matutino</SelectItem>
                                        <SelectItem value="Vespertino">Vespertino</SelectItem>
                                        <SelectItem value="Noturno">Noturno</SelectItem>
                                    </SelectContent>
                                </Select>
                                <FormMessage />
                            </FormItem>
                        )}/>
                        {/* Mock selects. In a real app, these would fetch from Firestore */}
                        <FormField name="escolaId" control={form.control} render={({ field }) => (
                             <FormItem>
                                <FormLabel>Escola</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <FormControl><SelectTrigger><SelectValue placeholder="Selecione..." /></SelectTrigger></FormControl>
                                    <SelectContent><SelectItem value="1">E.M. João Silva</SelectItem><SelectItem value="2">E.E. Maria Aparecida</SelectItem></SelectContent>
                                </Select><FormMessage />
                            </FormItem>
                        )}/>
                         <FormField name="professorId" control={form.control} render={({ field }) => (
                             <FormItem>
                                <FormLabel>Professor</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <FormControl><SelectTrigger><SelectValue placeholder="Selecione..." /></SelectTrigger></FormControl>
                                    <SelectContent><SelectItem value="p1">Carlos Andrade</SelectItem><SelectItem value="p2">Ana Souza</SelectItem></SelectContent>
                                </Select><FormMessage />
                            </FormItem>
                        )}/>
                    </>
                );
             case 'professores':
                return (
                     <>
                        <FormField name="nome" control={form.control} render={({ field }) => (
                            <FormItem><FormLabel>Nome do Professor</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                        )}/>
                        <FormField name="email" control={form.control} render={({ field }) => (
                            <FormItem><FormLabel>Email</FormLabel><FormControl><Input type="email" {...field} /></FormControl><FormMessage /></FormItem>
                        )}/>
                         <FormField name="subjects" control={form.control} render={({ field }) => (
                            <FormItem><FormLabel>Disciplinas</FormLabel><FormControl><Input placeholder="Ex: Matemática, Português" {...field} /></FormControl><FormMessage /></FormItem>
                        )}/>
                    </>
                );
             case 'alunos':
                return (
                    <div className="space-y-6">
                        <div>
                            <h4 className="text-sm font-semibold text-primary border-b pb-2 mb-4">Dados do Aluno</h4>
                            <div className="space-y-4">
                                <FormField name="nomeCompleto" control={form.control} render={({ field }) => (
                                    <FormItem><FormLabel>Nome Completo</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                                )}/>
                                <FormField name="dataNascimento" control={form.control} render={({ field }) => (
                                    <FormItem><FormLabel>Data de Nascimento</FormLabel><FormControl><Input type="date" {...field} /></FormControl><FormMessage /></FormItem>
                                )}/>
                                <FormField name="cpf" control={form.control} render={({ field }) => (
                                    <FormItem><FormLabel>CPF (Opcional)</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                                )}/>
                            </div>
                        </div>

                        <div>
                            <h4 className="text-sm font-semibold text-primary border-b pb-2 mb-4">Matrícula</h4>
                            <div className="space-y-4">
                                <FormField name="escolaId" control={form.control} render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Escola</FormLabel>
                                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                                            <FormControl><SelectTrigger><SelectValue placeholder="Selecione a escola..." /></SelectTrigger></FormControl>
                                            <SelectContent><SelectItem value="1">E.M. João Silva</SelectItem><SelectItem value="2">E.E. Maria Aparecida</SelectItem></SelectContent>
                                        </Select><FormMessage />
                                    </FormItem>
                                )}/>
                                <FormField name="turmaId" control={form.control} render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Turma</FormLabel>
                                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                                            <FormControl><SelectTrigger><SelectValue placeholder="Selecione a turma..." /></SelectTrigger></FormControl>
                                            <SelectContent><SelectItem value="t1">8º Ano A</SelectItem><SelectItem value="t2">9º Ano B</SelectItem></SelectContent>
                                        </Select><FormMessage />
                                    </FormItem>
                                )}/>
                            </div>
                        </div>

                        <div>
                             <h4 className="text-sm font-semibold text-primary border-b pb-2 mb-4">Responsável</h4>
                             <div className="space-y-4">
                                <FormField name="responsavelNome" control={form.control} render={({ field }) => (
                                    <FormItem><FormLabel>Nome do Responsável</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                                )}/>
                                <FormField name="responsavelEmail" control={form.control} render={({ field }) => (
                                    <FormItem><FormLabel>Email do Responsável</FormLabel><FormControl><Input type="email" {...field} /></FormControl><FormMessage /></FormItem>
                                )}/>
                                <FormField name="responsavelCelular" control={form.control} render={({ field }) => (
                                    <FormItem><FormLabel>Celular do Responsável</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                                )}/>
                            </div>
                        </div>
                    </div>
                );
        }
    }

    return (
        <Dialog open={isOpen} onOpenChange={handleOpenChange}>
            <DialogContent className="max-w-2xl">
                 <DialogHeader>
                    <DialogTitle>{entityData ? 'Editar' : 'Adicionar'} {formTitles[entityType]}</DialogTitle>
                    <DialogDescription>
                        Preencha as informações abaixo para {entityData ? 'atualizar o' : 'criar um novo'} registro.
                    </DialogDescription>
                </DialogHeader>
                <ScrollArea className="max-h-[70vh]">
                     <Form {...form}>
                        <form id="unified-form" onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-2 pr-6">
                           {renderFormFields()}
                        </form>
                    </Form>
                </ScrollArea>
                <DialogFooter className="pt-4 border-t">
                    <Button type="button" variant="outline" onClick={() => handleOpenChange(false)}>Cancelar</Button>
                    <Button type="submit" form="unified-form" disabled={isSaving}>
                        {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Salvar Cadastro
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
