
"use client";

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { db } from '@/lib/firebase';
import { doc, onSnapshot } from 'firebase/firestore';
import type { Event } from '@/lib/types';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { ArrowLeft, Calendar, MapPin, Users, DollarSign, Ticket } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent, CardFooter, CardDescription } from '@/components/ui/card';

export default function EventDetailPage() {
    const { user, loading: authLoading } = useAuth();
    const router = useRouter();
    const params = useParams();
    const eventId = params.eventId as string;

    const [event, setEvent] = useState<Event | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if (!eventId) return;

        const docRef = doc(db, 'events', eventId);
        const unsubscribe = onSnapshot(docRef, (docSnap) => {
            if (docSnap.exists()) {
                setEvent({ id: docSnap.id, ...docSnap.data() } as Event);
            } else {
                setEvent(null);
            }
            setIsLoading(false);
        });

        return () => unsubscribe();
    }, [eventId]);

     if (isLoading || authLoading) {
        return (
            <div className="container mx-auto max-w-3xl py-8 px-4 space-y-6">
                <Skeleton className="h-10 w-1/3" />
                <div className="grid md:grid-cols-3 gap-4">
                    <Skeleton className="h-24" />
                    <Skeleton className="h-24" />
                    <Skeleton className="h-24" />
                </div>
                <Skeleton className="h-48 w-full" />
                 <div className="flex justify-end">
                    <Skeleton className="h-12 w-48" />
                 </div>
            </div>
        );
    }
    
    if (!event) {
        return (
            <div className="container text-center py-10">
                <h1 className="text-xl font-bold">Evento não encontrado</h1>
                <Button variant="link" onClick={() => router.push('/events')}>Voltar para a listagem</Button>
            </div>
        )
    }

    const formatCurrency = (value: number) => {
        return new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL',
        }).format(value);
    };

    return (
        <div className="container mx-auto max-w-3xl py-8 px-4">
             <div className="flex items-center gap-4 mb-8">
                <Button variant="outline" size="icon" className="h-9 w-9" onClick={() => router.push('/events')}>
                    <ArrowLeft className="h-5 w-5" />
                </Button>
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">{event.title}</h1>
                </div>
            </div>
            <Card>
                <CardHeader>
                    <div className="flex items-center gap-4">
                        <Avatar className="h-12 w-12 border">
                            <AvatarImage src={event.creatorPhotoURL || ''} />
                            <AvatarFallback>{event.creatorName?.[0]}</AvatarFallback>
                        </Avatar>
                        <div>
                             <p className="text-sm text-muted-foreground">Organizado por</p>
                             <p className="font-semibold">{event.creatorName}</p>
                        </div>
                    </div>
                </CardHeader>
                 <CardContent className="space-y-6">
                     <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4 text-sm">
                        <div className="flex items-center gap-2">
                            <Calendar className="h-4 w-4 text-primary"/>
                            <span>{format(event.date.toDate(), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })}</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <MapPin className="h-4 w-4 text-primary"/>
                            <span>{event.location}</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <Users className="h-4 w-4 text-primary"/>
                            <span>{event.slots} vagas</span>
                        </div>
                     </div>
                    <p className="text-card-foreground whitespace-pre-wrap pt-6 border-t">{event.description}</p>
                 </CardContent>
                 <CardFooter className="flex-col sm:flex-row items-stretch sm:items-center sm:justify-between bg-muted/50 p-4">
                     <div className="mb-4 sm:mb-0">
                        <p className="text-sm text-muted-foreground">Valor da participação</p>
                        <p className="text-2xl font-bold flex items-center gap-2">
                            <DollarSign className="h-6 w-6"/>
                            {event.price > 0 ? formatCurrency(event.price) : 'Gratuito'}
                        </p>
                     </div>
                     <Button size="lg">
                        <Ticket className="mr-2 h-5 w-5" />
                        Garantir Minha Vaga
                     </Button>
                 </CardFooter>
            </Card>
        </div>
    );
}
