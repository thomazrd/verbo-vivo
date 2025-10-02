
"use client";

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { db } from '@/lib/firebase';
import { doc, onSnapshot } from 'firebase/firestore';
import type { Pitch } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Loader2, ArrowLeft, MessageSquare, DollarSign, Percent, Briefcase, Video, Paperclip, Download } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { CustomYoutubePlayer } from '@/components/common/CustomYoutubePlayer';

function getYoutubeVideoId(url: string): string | null {
  const regex = /(?:https?:\/\/)?(?:www\.)?(?:youtube\.com\/(?:[^\/\n\s]+\/\S+\/|(?:v|e(?:mbed)?)\/|\S*?[?&]v=)|youtu\.be\/)([a-zA-Z0-9_-]{11})/;
  const match = url.match(regex);
  return match ? match[1] : null;
}

// Placeholder para o chat
function PitchChatPlaceholder() {
    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <MessageSquare className="h-5 w-5" />
                    Sala de Negociação
                </CardTitle>
                <CardDescription>
                    Este é o espaço para discutir os detalhes com o empreendedor.
                </CardDescription>
            </CardHeader>
            <CardContent className="text-center text-muted-foreground py-10">
                <p>O chat de negociação estará disponível aqui.</p>
            </CardContent>
        </Card>
    );
}

export default function PitchDetailPage() {
    const { user, loading: authLoading } = useAuth();
    const router = useRouter();
    const params = useParams();
    const pitchId = params.pitchId as string;

    const [pitch, setPitch] = useState<Pitch | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if (!pitchId) return;

        const docRef = doc(db, 'pitches', pitchId);
        const unsubscribe = onSnapshot(docRef, (docSnap) => {
            if (docSnap.exists()) {
                setPitch({ id: docSnap.id, ...docSnap.data() } as Pitch);
            } else {
                setPitch(null);
            }
            setIsLoading(false);
        });

        return () => unsubscribe();
    }, [pitchId]);

    if (isLoading || authLoading) {
        return (
            <div className="container mx-auto max-w-4xl py-8 px-4 space-y-6">
                <Skeleton className="h-10 w-1/3" />
                <Skeleton className="h-6 w-1/4" />
                <div className="grid md:grid-cols-3 gap-4">
                    <Skeleton className="h-24" />
                    <Skeleton className="h-24" />
                    <Skeleton className="h-24" />
                </div>
                <Skeleton className="h-64 w-full" />
                <Skeleton className="h-48 w-full" />
            </div>
        );
    }
    
    if (!pitch) {
        return (
            <div className="container text-center py-10">
                <h1 className="text-xl font-bold">Pitch não encontrado</h1>
                <Button variant="link" onClick={() => router.push('/pitches')}>Voltar para a listagem</Button>
            </div>
        )
    }

    const formatCurrency = (value: number) => {
        return new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL',
        }).format(value);
    }
    
    const videoId = pitch.videoUrl ? getYoutubeVideoId(pitch.videoUrl) : null;

    return (
        <div className="container mx-auto max-w-4xl py-8 px-4">
             <div className="flex items-center gap-4 mb-8">
                <Button variant="outline" size="icon" className="h-9 w-9" onClick={() => router.push('/pitches')}>
                    <ArrowLeft className="h-5 w-5" />
                </Button>
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">{pitch.title}</h1>
                </div>
            </div>

            <div className="space-y-8">
                {videoId && (
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2"><Video className="h-5 w-5"/> Vídeo Pitch</CardTitle>
                        </CardHeader>
                        <CardContent>
                           <CustomYoutubePlayer videoId={videoId} />
                        </CardContent>
                    </Card>
                )}

                <Card>
                    <CardHeader>
                        <CardTitle>Resumo da Oportunidade</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="grid md:grid-cols-3 gap-6 text-center">
                            <div className="p-4 bg-muted/50 rounded-lg">
                                <DollarSign className="h-6 w-6 mx-auto text-primary mb-2" />
                                <p className="text-xs text-muted-foreground">Investimento</p>
                                <p className="text-lg font-bold">{formatCurrency(pitch.investmentSought)}</p>
                            </div>
                             <div className="p-4 bg-muted/50 rounded-lg">
                                <Percent className="h-6 w-6 mx-auto text-primary mb-2" />
                                <p className="text-xs text-muted-foreground">Equity Oferecido</p>
                                <p className="text-lg font-bold">{pitch.equityOffered}%</p>
                            </div>
                             <div className="p-4 bg-muted/50 rounded-lg">
                                <Briefcase className="h-6 w-6 mx-auto text-primary mb-2" />
                                <p className="text-xs text-muted-foreground">Setor</p>
                                <p className="text-lg font-bold">{pitch.sector}</p>
                            </div>
                        </div>
                    </CardContent>
                    <CardFooter className="flex items-center gap-4 border-t pt-4">
                        <Avatar className="h-10 w-10 border">
                            <AvatarImage src={pitch.creatorPhotoURL || ''} />
                            <AvatarFallback>{pitch.creatorName?.[0]}</AvatarFallback>
                        </Avatar>
                        <div>
                            <p className="font-semibold text-sm">{pitch.creatorName}</p>
                            <p className="text-xs text-muted-foreground">
                                Publicado em {format(pitch.createdAt.toDate(), 'dd/MM/yyyy', { locale: ptBR })}
                            </p>
                        </div>
                    </CardFooter>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Descrição do Negócio</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-card-foreground whitespace-pre-wrap">{pitch.description}</p>
                    </CardContent>
                </Card>

                {pitch.documentUrls && pitch.documentUrls.length > 0 && (
                     <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2"><Paperclip className="h-5 w-5"/> Documentos Anexados</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2">
                           {pitch.documentUrls.map((url, index) => (
                               <a 
                                href={url} 
                                target="_blank" 
                                rel="noopener noreferrer" 
                                key={index} 
                                className="flex items-center justify-between p-3 border rounded-md hover:bg-muted/50 transition-colors"
                               >
                                   <span className="truncate text-sm text-primary">Documento Anexo {index + 1}</span>
                                   <Download className="h-4 w-4 text-muted-foreground" />
                               </a>
                           ))}
                        </CardContent>
                    </Card>
                )}

                <PitchChatPlaceholder />
            </div>
        </div>
    );
}

  