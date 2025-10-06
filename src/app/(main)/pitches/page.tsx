"use client";

import { useState, useEffect, Suspense } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { db } from '@/lib/firebase';
import { collection, query, where, onSnapshot, orderBy, doc } from 'firebase/firestore';
import type { Pitch } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Plus, Presentation, ArrowLeft, Mail, Linkedin, Paperclip, Video } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { PitchCard } from '@/components/pitches/PitchCard';
import { useRouter, useSearchParams } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { CustomYoutubePlayer } from '@/components/common/CustomYoutubePlayer';
import { Loader2 } from 'lucide-react';


function getYoutubeVideoId(url: string): string | null {
  const regex = /(?:https?:\/\/)?(?:www\.)?(?:youtube\.com\/(?:[^\/\n\s]+\/\S+\/|(?:v|e(?:mbed)?)\/|\S*?[?&]v=)|youtu\.be\/)([a-zA-Z0-9_-]{11})/;
  const match = url.match(regex);
  return match ? match[1] : null;
}

const formatCurrency = (value: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);


function PitchList() {
    const { user, loading: authLoading } = useAuth();
    const router = useRouter();
    const [pitches, setPitches] = useState<Pitch[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if (authLoading) return;
        if (!user) {
            router.replace('/login');
            return;
        }

        const q = query(
            collection(db, "pitches"),
            orderBy("createdAt", "desc")
        );

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const fetchedPitches: Pitch[] = [];
            snapshot.forEach((doc) => {
                fetchedPitches.push({ id: doc.id, ...doc.data() } as Pitch);
            });
            setPitches(fetchedPitches);
            setIsLoading(false);
        }, (error) => {
            console.error("Error fetching pitches:", error);
            setIsLoading(false);
        });

        return () => unsubscribe();

    }, [user, authLoading, router]);

     return (
        <div className="container mx-auto max-w-7xl py-8 px-4">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Pitches de Investimento</h1>
                    <p className="mt-1 text-muted-foreground">
                        Explore oportunidades de negócio e apresente suas ideias.
                    </p>
                </div>
                <Button onClick={() => router.push('/pitches/create')}>
                    <Plus className="mr-2 h-4 w-4" />
                    Novo Pitch
                </Button>
            </div>

            {isLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-48 w-full" />)}
                </div>
            ) : pitches.length === 0 ? (
                <div className="text-center py-16 border-2 border-dashed rounded-lg">
                    <Presentation className="h-12 w-12 mx-auto text-muted-foreground" />
                    <h3 className="mt-4 text-xl font-semibold">Nenhum pitch encontrado</h3>
                    <p className="mt-2 text-muted-foreground">Seja o primeiro a apresentar uma oportunidade de negócio.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {pitches.map(pitch => <PitchCard key={pitch.id} pitch={pitch} />)}
                </div>
            )}
        </div>
    )
}

function PitchDetail() {
    const searchParams = useSearchParams();
    const pitchId = searchParams.get('pitchId');
    const { user, loading: authLoading } = useAuth();
    const router = useRouter();

    const [pitch, setPitch] = useState<Pitch | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if (!pitchId) {
            router.push('/pitches');
            return;
        }

        const unsub = onSnapshot(doc(db, "pitches", pitchId), (doc) => {
            if(doc.exists()) {
                setPitch({ id: doc.id, ...doc.data()} as Pitch);
            } else {
                setPitch(null);
            }
            setIsLoading(false);
        }, (error) => {
            console.error("Error fetching pitch: ", error);
            setIsLoading(false);
        });

        return () => unsub();
    }, [pitchId, router]);

     if (isLoading || authLoading) {
        return <div className="p-4"><Skeleton className="h-96 w-full" /></div>;
    }

    if (!pitch) {
        return <div className="text-center py-10">Pitch não encontrado.</div>
    }

    const videoId = pitch.videoUrl ? getYoutubeVideoId(pitch.videoUrl) : null;
    
     return (
        <div className="container mx-auto max-w-3xl py-8 px-4">
            <div className="flex items-center justify-between mb-8">
                <Button variant="ghost" onClick={() => router.push('/pitches')}>
                    <ArrowLeft className="mr-2 h-4 w-4"/> Voltar para Pitches
                </Button>
                <div className="flex items-center gap-2">
                    <Button asChild><a href={`mailto:${user?.email}`}><Mail className="mr-2 h-4 w-4"/> Demonstrar Interesse</a></Button>
                </div>
            </div>

            <div className="space-y-8">
                <div>
                    <p className="font-semibold text-primary">{pitch.sector}</p>
                    <h1 className="text-4xl font-bold tracking-tight">{pitch.title}</h1>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                     <Card>
                        <CardHeader>
                            <CardTitle>Investimento Buscado</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-3xl font-bold">{formatCurrency(pitch.investmentSought)}</p>
                        </CardContent>
                    </Card>
                     <Card>
                        <CardHeader>
                            <CardTitle>Equity Oferecido</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-3xl font-bold">{pitch.equityOffered}%</p>
                        </CardContent>
                    </Card>
                </div>

                <Card>
                    <CardHeader><CardTitle>Sobre a Oportunidade</CardTitle></CardHeader>
                    <CardContent>
                        <p className="text-muted-foreground whitespace-pre-wrap">{pitch.description}</p>
                    </CardContent>
                </Card>

                 {videoId && (
                    <Card>
                        <CardHeader><CardTitle className="flex items-center gap-2"><Video className="h-5 w-5 text-primary"/> Vídeo Pitch</CardTitle></CardHeader>
                        <CardContent>
                            <CustomYoutubePlayer videoId={videoId} />
                        </CardContent>
                    </Card>
                )}

                {pitch.documentUrls && pitch.documentUrls.length > 0 && (
                     <Card>
                        <CardHeader><CardTitle>Documentos Anexados</CardTitle></CardHeader>
                        <CardContent className="space-y-2">
                            {pitch.documentUrls.map((url, index) => (
                                <a key={index} href={url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 p-2 rounded-md bg-muted hover:bg-muted/80">
                                    <Paperclip className="h-4 w-4 text-muted-foreground" />
                                    <span className="text-sm text-primary underline">Documento {index + 1}</span>
                                </a>
                            ))}
                        </CardContent>
                    </Card>
                )}
                
                <Card>
                    <CardHeader><CardTitle>Sobre o Empreendedor</CardTitle></CardHeader>
                    <CardContent className="flex items-center gap-4">
                        <Avatar className="h-16 w-16 border">
                            <AvatarImage src={pitch.creatorPhotoURL || ''} />
                            <AvatarFallback>{pitch.creatorName?.[0]}</AvatarFallback>
                        </Avatar>
                        <div>
                             <p className="font-bold text-lg">{pitch.creatorName}</p>
                             <div className="flex gap-2 mt-1">
                                 <Button size="icon" variant="ghost" asChild>
                                    <a href="#"><Linkedin className="h-5 w-5 text-muted-foreground"/></a>
                                </Button>
                             </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}

function PitchesPageContent() {
    const searchParams = useSearchParams();
    const pitchId = searchParams.get('pitchId');

    if (pitchId) {
        return <PitchDetail />;
    }

    return <PitchList />;
}


export default function PitchesPage() {
    return (
        <Suspense fallback={<div className="flex h-full items-center justify-center"><Loader2 className="h-8 w-8 animate-spin"/></div>}>
            <PitchesPageContent />
        </Suspense>
    )
}
