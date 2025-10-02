
"use client";

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useAuth } from '@/hooks/use-auth';
import { db } from '@/lib/firebase';
import { addDoc, collection, serverTimestamp, Timestamp } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import type { LegadoProcess } from '@/lib/types';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Loader2 } from 'lucide-react';
import { addDays } from 'date-fns';

interface CreateAuctionModalProps {
  isOpen: boolean;
  onClose: () => void;
  processes: LegadoProcess[]; // This prop is a leftover from Legado and should be re-evaluated
}

const formSchema = z.object({
  itemName: z.string().min(3, { message: "O nome do item deve ter pelo menos 3 caracteres." }),
  itemDescription: z.string().optional(),
  startingBid: z.coerce.number().min(0, "O lance inicial não pode ser negativo."),
  endsAt: z.string().refine(val => !isNaN(Date.parse(val)), { message: "Data de término inválida."}),
});

export function CreateAuctionModal({ isOpen, onClose, processes }: CreateAuctionModalProps) {
    const { user } = useAuth();
    const { toast } = useToast();
    const [isLoading, setIsLoading] = useState(false);

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            itemName: "",
            itemDescription: "",
            startingBid: 0,
            endsAt: addDays(new Date(), 7).toISOString().substring(0, 16),
        },
    });

    const handleOpenChange = (open: boolean) => {
        if (!open) {
            form.reset();
            onClose();
        }
    };
    
    const onSubmit = async (values: z.infer<typeof formSchema>) => {
        if (!user) return;
        setIsLoading(true);

        try {
            const auctionsCollectionRef = collection(db, "auctions");
            await addDoc(auctionsCollectionRef, {
                ...values,
                endsAt: Timestamp.fromDate(new Date(values.endsAt)),
                ownerId: user.uid,
                currentBid: values.startingBid,
                highestBidderId: null,
                winnerId: null,
                status: 'OPEN',
                createdAt: serverTimestamp(),
            });

            toast({ title: "Leilão criado com sucesso!" });
            handleOpenChange(false);
        } catch (error) {
            console.error("Error creating auction:", error);
            toast({ variant: 'destructive', title: 'Erro', description: 'Não foi possível criar o leilão.' });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={handleOpenChange}>
            <DialogContent>
                 <DialogHeader>
                    <DialogTitle>Criar Novo Leilão</DialogTitle>
                    <DialogDescription>
                        Preencha os detalhes do item que você deseja leiloar.
                    </DialogDescription>
                </DialogHeader>
                 <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-2">
                        <FormField
                            control={form.control}
                            name="itemName"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Nome do Item</FormLabel>
                                    <FormControl>
                                        <Input placeholder="Ex: Relógio Raro de Colecionador" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                         <FormField
                            control={form.control}
                            name="itemDescription"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Descrição do Item (Opcional)</FormLabel>
                                    <FormControl>
                                        <Textarea placeholder="Detalhes sobre o item, sua história, condição, etc." {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <div className="grid grid-cols-2 gap-4">
                            <FormField
                                control={form.control}
                                name="startingBid"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Lance Inicial (R$)</FormLabel>
                                        <FormControl>
                                            <Input type="number" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="endsAt"
                                render={({ field }) => (
                                     <FormItem>
                                        <FormLabel>Data de Término</FormLabel>
                                        <FormControl>
                                            <Input type="datetime-local" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>
                        
                        <DialogFooter className="pt-4">
                            <Button type="button" variant="outline" onClick={() => handleOpenChange(false)}>Cancelar</Button>
                            <Button type="submit" disabled={isLoading}>
                                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                Criar Leilão
                            </Button>
                        </DialogFooter>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    );
}
