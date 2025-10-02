
"use client";

import { useState, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useAuth } from '@/hooks/use-auth';
import { db, storage } from '@/lib/firebase';
import { addDoc, collection, serverTimestamp, updateDoc, doc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { v4 as uuidv4 } from 'uuid';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Loader2, ArrowLeft, Video, UploadCloud, Paperclip, X } from 'lucide-react';

const pitchFormSchema = z.object({
  title: z.string().min(5, 'O título deve ter pelo menos 5 caracteres.'),
  sector: z.string().min(2, 'O setor é obrigatório.'),
  description: z.string().min(50, 'A descrição precisa ter pelo menos 50 caracteres.'),
  investmentSought: z.coerce.number().min(1, 'O valor deve ser positivo.'),
  equityOffered: z.coerce.number().min(0).max(100, 'A porcentagem deve ser entre 0 e 100.'),
  videoUrl: z.string().url("Por favor, insira uma URL de vídeo válida.").optional().or(z.literal('')),
});

type PitchFormValues = z.infer<typeof pitchFormSchema>;

export default function CreatePitchPage() {
    const { user, userProfile } = useAuth();
    const { toast } = useToast();
    const router = useRouter();
    const [isSaving, setIsSaving] = useState(false);
    const [documentFiles, setDocumentFiles] = useState<File[]>([]);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const form = useForm<PitchFormValues>({
        resolver: zodResolver(pitchFormSchema),
        defaultValues: {
            title: '',
            sector: '',
            description: '',
            investmentSought: 0,
            equityOffered: 0,
            videoUrl: '',
        },
    });

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        if (event.target.files) {
            setDocumentFiles(prev => [...prev, ...Array.from(event.target.files!)]);
        }
    };

    const removeFile = (index: number) => {
        setDocumentFiles(prev => prev.filter((_, i) => i !== index));
    }

    const onSubmit = async (values: PitchFormValues) => {
        if (!user || !userProfile) {
            toast({ variant: 'destructive', title: 'Erro', description: 'Você precisa estar logado para criar um pitch.' });
            return;
        }
        setIsSaving(true);
        try {
            const pitchDocRef = doc(collection(db, 'pitches'));
            
            const documentUrls = await Promise.all(
                documentFiles.map(async (file) => {
                    const storagePath = `pitches/${pitchDocRef.id}/${uuidv4()}-${file.name}`;
                    const storageRef = ref(storage, storagePath);
                    await uploadBytes(storageRef, file);
                    return getDownloadURL(storageRef);
                })
            );

            await addDoc(collection(db, 'pitches'), {
                ...values,
                documentUrls,
                creatorId: user.uid,
                creatorName: userProfile.displayName,
                creatorPhotoURL: userProfile.photoURL,
                createdAt: serverTimestamp(),
                status: 'ACTIVE',
            });
            toast({ title: 'Sucesso!', description: 'Seu pitch foi publicado.' });
            router.push('/pitches');
        } catch (error) {
            console.error('Error creating pitch:', error);
            toast({ variant: 'destructive', title: 'Erro ao Salvar', description: 'Não foi possível criar seu pitch.' });
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="container mx-auto max-w-3xl py-8 px-4">
            <div className="flex items-center gap-4 mb-8">
                <Button variant="outline" size="icon" className="h-9 w-9" onClick={() => router.push('/pitches')}>
                    <ArrowLeft className="h-5 w-5" />
                </Button>
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Cadastrar Pitch</h1>
                    <p className="text-muted-foreground">Apresente sua oportunidade para a rede.</p>
                </div>
            </div>
            
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)}>
                    <Card>
                        <CardHeader>
                            <CardTitle>Detalhes da Proposta</CardTitle>
                            <CardDescription>Preencha as informações abaixo com clareza e objetividade.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <FormField control={form.control} name="title" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Título do Pitch</FormLabel>
                                    <FormControl><Input placeholder="Ex: Plataforma SaaS para gestão de academias" {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}/>
                             <FormField control={form.control} name="sector" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Setor de Atuação</FormLabel>
                                    <FormControl><Input placeholder="Ex: Tecnologia, Imobiliário, Agronegócio" {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}/>
                            <FormField control={form.control} name="description" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Descrição Detalhada do Negócio</FormLabel>
                                    <FormControl><Textarea placeholder="Descreva o problema, a solução, o mercado e o diferencial do seu negócio." className="min-h-[150px]" {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}/>
                            <div className="grid md:grid-cols-2 gap-6">
                                <FormField control={form.control} name="investmentSought" render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Investimento Desejado (R$)</FormLabel>
                                        <FormControl><Input type="number" placeholder="500000" {...field} /></FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}/>
                                <FormField control={form.control} name="equityOffered" render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Equity Oferecido (%)</FormLabel>
                                        <FormControl><Input type="number" placeholder="10" {...field} /></FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}/>
                            </div>
                            <FormField control={form.control} name="videoUrl" render={({ field }) => (
                                <FormItem>
                                    <FormLabel className="flex items-center gap-2"><Video className="h-4 w-4"/> Vídeo do Pitch (Opcional)</FormLabel>
                                    <FormControl><Input placeholder="https://www.youtube.com/watch?v=..." {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}/>
                            <div>
                                <FormLabel className="flex items-center gap-2 mb-2"><Paperclip className="h-4 w-4"/> Anexar Documentos (Opcional)</FormLabel>
                                <FormControl>
                                    <>
                                        <input 
                                            type="file" 
                                            multiple 
                                            ref={fileInputRef} 
                                            onChange={handleFileChange} 
                                            className="hidden" 
                                        />
                                        <Button type="button" variant="outline" onClick={() => fileInputRef.current?.click()}>
                                            <UploadCloud className="mr-2 h-4 w-4" />
                                            Selecionar Arquivos
                                        </Button>
                                    </>
                                </FormControl>
                                <div className="mt-4 space-y-2">
                                    {documentFiles.map((file, index) => (
                                        <div key={index} className="flex items-center justify-between p-2 border rounded-md bg-muted/50">
                                            <span className="text-sm text-muted-foreground truncate">{file.name}</span>
                                            <Button type="button" variant="ghost" size="icon" className="h-6 w-6" onClick={() => removeFile(index)}>
                                                <X className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                            <div className="flex justify-end pt-4">
                                <Button type="submit" size="lg" disabled={isSaving}>
                                    {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                    Publicar Pitch
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </form>
            </Form>
        </div>
    )
}

  