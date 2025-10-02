
"use client";

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useAuth } from '@/hooks/use-auth';
import { db } from '@/lib/firebase';
import { addDoc, collection, serverTimestamp, Timestamp } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Loader2, ArrowLeft } from 'lucide-react';

const eventFormSchema = z.object({
  title: z.string().min(5, 'O título deve ter pelo menos 5 caracteres.'),
  description: z.string().min(20, 'A descrição precisa ter pelo menos 20 caracteres.'),
  location: z.string().min(3, 'A localização é obrigatória.'),
  date: z.string().refine(val => !isNaN(Date.parse(val)), { message: "Data inválida."}),
  slots: z.coerce.number().int().min(1, 'Deve haver pelo menos 1 vaga.'),
  price: z.coerce.number().min(0, 'O preço não pode ser negativo.'),
});

type EventFormValues = z.infer<typeof eventFormSchema>;

export default function CreateEventPage() {
    const { user, userProfile } = useAuth();
    const { toast } = useToast();
    const router = useRouter();
    const [isSaving, setIsSaving] = useState(false);

    const form = useForm<EventFormValues>({
        resolver: zodResolver(eventFormSchema),
        defaultValues: {
            title: '',
            description: '',
            location: '',
            date: '',
            slots: 1,
            price: 0,
        },
    });

    const onSubmit = async (values: EventFormValues) => {
        if (!user || !userProfile) {
            toast({ variant: 'destructive', title: 'Erro', description: 'Você precisa estar logado para criar um evento.' });
            return;
        }
        setIsSaving(true);
        try {
            await addDoc(collection(db, 'events'), {
                ...values,
                date: Timestamp.fromDate(new Date(values.date)),
                creatorId: user.uid,
                creatorName: userProfile.displayName,
                creatorPhotoURL: userProfile.photoURL,
                attendees: [],
                createdAt: serverTimestamp(),
            });
            toast({ title: 'Sucesso!', description: 'Seu evento foi criado e está visível para a rede.' });
            router.push('/events');
        } catch (error) {
            console.error('Error creating event:', error);
            toast({ variant: 'destructive', title: 'Erro ao Salvar', description: 'Não foi possível criar seu evento.' });
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="container mx-auto max-w-3xl py-8 px-4">
            <div className="flex items-center gap-4 mb-8">
                <Button variant="outline" size="icon" className="h-9 w-9" onClick={() => router.push('/events')}>
                    <ArrowLeft className="h-5 w-5" />
                </Button>
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Criar Novo Evento</h1>
                    <p className="text-muted-foreground">Preencha os detalhes para criar seu evento de networking.</p>
                </div>
            </div>
            
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)}>
                    <Card>
                        <CardHeader>
                            <CardTitle>Detalhes do Evento</CardTitle>
                            <CardDescription>Informações que serão exibidas para os interessados.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <FormField control={form.control} name="title" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Título do Evento</FormLabel>
                                    <FormControl><Input placeholder="Ex: Jantar exclusivo com..." {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}/>
                            <FormField control={form.control} name="description" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Descrição Detalhada</FormLabel>
                                    <FormControl><Textarea placeholder="Descreva o propósito, o que está incluso e o valor da experiência..." className="min-h-[120px]" {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}/>
                            <FormField control={form.control} name="location" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Localização</FormLabel>
                                    <FormControl><Input placeholder="Cidade, Estado ou Local específico" {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}/>
                            <FormField control={form.control} name="date" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Data e Hora</FormLabel>
                                    <FormControl><Input type="datetime-local" {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}/>
                            <div className="grid md:grid-cols-2 gap-6">
                                <FormField control={form.control} name="slots" render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Vagas Disponíveis</FormLabel>
                                        <FormControl><Input type="number" {...field} /></FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}/>
                                <FormField control={form.control} name="price" render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Preço por Pessoa (R$)</FormLabel>
                                        <FormControl><Input type="number" placeholder="10000.00" {...field} /></FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}/>
                            </div>
                            <div className="flex justify-end pt-4">
                                <Button type="submit" size="lg" disabled={isSaving}>
                                    {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                    Criar Evento
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </form>
            </Form>
        </div>
    )
}
