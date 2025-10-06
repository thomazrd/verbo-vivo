"use client";

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { db } from '@/lib/firebase';
import { doc, onSnapshot } from 'firebase/firestore';
import type { Pitch } from '@/lib/types';

import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ArrowLeft, Mail, Linkedin, Paperclip, Video } from 'lucide-react';
import { CustomYoutubePlayer } from '@/components/common/CustomYoutubePlayer';

function PitchDetailSkeleton() {
    return (
        <div className="container mx-auto max-w-3xl py-8 px-4 animate-pulse">
             <Skeleton className="h-9 w-32 mb-8"/>
             <div className="space-y-6">
                <Skeleton className="h-12 w-3/4 mb-4"/>
                <div className="grid md:grid-cols-2 gap-4">
                    <Skeleton className="h-24"/>
                    <Skeleton className="h-24"/>
                </div>
                <Skeleton className="h-48"/>
                <Skeleton className="h-64"/>
             </div>
        </div>
    )
}

const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
};

function getYoutubeVideoId(url: string): string | null {
  const regex = /(?:https?:\/\/)?(?:www\.)?(?:youtube\.com\/(?:[^\/\n\s]+\/\S+\/|(?:v|e(?:mbed)?)\/|\S*?[?&]v=)|youtu\.be\/)([a-zA-Z0-9_-]{11})/;
  const match = url.match(regex);
  return match ? match[1] : null;
}


export default function PitchDetailPage() {
    const params = useParams();
    const pitchId = params.pitchId as string;
    const { user, loading: authLoading } = useAuth();
    const router = useRouter();

    const [pitch, setPitch] = useState<Pitch | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if (!pitchId) return;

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
    }, [pitchId]);

    if (isLoading || authLoading) {
        return <PitchDetailSkeleton />;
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
