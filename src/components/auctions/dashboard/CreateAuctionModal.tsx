
"use client";

import { useState, useEffect, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useAuth } from '@/hooks/use-auth';
import { db, storage } from '@/lib/firebase';
import { addDoc, collection, serverTimestamp, Timestamp, doc, updateDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { useToast } from '@/hooks/use-toast';
import type { LegadoProcess } from '@/lib/types';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Loader2, Video, UploadCloud, X, Image as ImageIcon } from 'lucide-react';
import { addDays } from 'date-fns';
import Image from 'next/image';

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
  videoUrl: z.string().url("Por favor, insira uma URL de vídeo válida.").optional().or(z.literal('')),
});

export function CreateAuctionModal({ isOpen, onClose, processes }: CreateAuctionModalProps) {
    const { user } = useAuth();
    const { toast } = useToast();
    const [isLoading, setIsLoading] = useState(false);
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            itemName: "",
            itemDescription: "",
            startingBid: 0,
            endsAt: addDays(new Date(), 7).toISOString().substring(0, 16),
            videoUrl: "",
        },
    });

    useEffect(() => {
        if (imageFile) {
            const objectUrl = URL.createObjectURL(imageFile);
            setImagePreview(objectUrl);
            return () => URL.revokeObjectURL(objectUrl);
        }
    }, [imageFile]);

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file && file.type.startsWith('image/')) {
            setImageFile(file);
        } else {
            toast({ variant: 'destructive', title: 'Arquivo inválido', description: 'Por favor, selecione uma imagem.' });
        }
    };
    
    const removeImage = () => {
        setImageFile(null);
        setImagePreview(null);
        if (fileInputRef.current) fileInputRef.current.value = "";
    };


    const handleOpenChange = (open: boolean) => {
        if (!open) {
            form.reset();
            removeImage();
            onClose();
        }
    };
    
    const onSubmit = async (values: z.infer<typeof formSchema>) => {
        if (!user) return;
        setIsLoading(true);

        try {
            const auctionDocRef = doc(collection(db, "auctions"));
            let imageUrl: string | null = null;
            
            if (imageFile) {
                const storagePath = `auctions/${auctionDocRef.id}/image`;
                const storageRef = ref(storage, storagePath);
                await uploadBytes(storageRef, imageFile);
                imageUrl = await getDownloadURL(storageRef);
            }

            const dataToSave = {
                ...values,
                imageUrl,
                endsAt: Timestamp.fromDate(new Date(values.endsAt)),
                ownerId: user.uid,
                currentBid: values.startingBid,
                highestBidderId: null,
                winnerId: null,
                status: 'OPEN' as const,
                createdAt: serverTimestamp(),
            };

            await addDoc(collection(db, "auctions"), dataToSave);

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
            <DialogContent className="max-w-lg">
                 <DialogHeader>
                    <DialogTitle>Criar Novo Leilão</DialogTitle>
                    <DialogDescription>
                        Preencha os detalhes do item que você deseja leiloar.
                    </DialogDescription>
                </DialogHeader>
                 <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-2 max-h-[70vh] overflow-y-auto pr-4">
                        <FormField control={form.control} name="itemName" render={({ field }) => (
                            <FormItem>
                                <FormLabel>Nome do Item</FormLabel>
                                <FormControl><Input placeholder="Ex: Relógio Raro de Colecionador" {...field} /></FormControl>
                                <FormMessage />
                            </FormItem>
                        )}/>
                        
                        <div>
                          <FormLabel>Imagem do Item</FormLabel>
                           <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" className="hidden"/>
                           {imagePreview ? (
                                <div className="relative mt-2">
                                    <Image src={imagePreview} alt="Preview" width={400} height={200} className="rounded-md w-full aspect-video object-cover" />
                                    <Button type="button" variant="destructive" size="icon" className="absolute top-2 right-2 h-7 w-7" onClick={removeImage}>
                                        <X className="h-4 w-4"/>
                                    </Button>
                                </div>
                            ) : (
                                <button type="button" onClick={() => fileInputRef.current?.click()} className="mt-2 flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-md hover:border-primary transition-colors">
                                    <UploadCloud className="h-8 w-8 text-muted-foreground"/>
                                    <span className="text-sm text-muted-foreground mt-2">Clique para enviar uma imagem</span>
                                </button>
                            )}
                        </div>

                         <FormField control={form.control} name="videoUrl" render={({ field }) => (
                             <FormItem>
                                <FormLabel className="flex items-center gap-2"><Video className="h-4 w-4"/> URL do Vídeo (Opcional)</FormLabel>
                                <FormControl><Input placeholder="https://www.youtube.com/watch?v=..." {...field} /></FormControl>
                                <FormMessage />
                             </FormItem>
                         )}/>
                        
                         <FormField control={form.control} name="itemDescription" render={({ field }) => (
                            <FormItem>
                                <FormLabel>Descrição do Item (Opcional)</FormLabel>
                                <FormControl><Textarea placeholder="Detalhes sobre o item, sua história, condição, etc." {...field} /></FormControl>
                                <FormMessage />
                            </FormItem>
                        )}/>
                        <div className="grid grid-cols-2 gap-4">
                            <FormField control={form.control} name="startingBid" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Lance Inicial (R$)</FormLabel>
                                    <FormControl><Input type="number" {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}/>
                            <FormField control={form.control} name="endsAt" render={({ field }) => (
                                 <FormItem>
                                    <FormLabel>Data de Término</FormLabel>
                                    <FormControl><Input type="datetime-local" {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}/>
                        </div>
                        
                        <DialogFooter className="pt-4 sticky bottom-0 bg-background pb-2 -mb-2">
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
