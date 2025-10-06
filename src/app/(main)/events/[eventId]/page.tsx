"use client";

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { db } from '@/lib/firebase';
import { doc, onSnapshot, writeBatch } from 'firebase/firestore';
import type { Event } from '@/lib/types';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ArrowLeft, Ticket, Calendar, MapPin, Users, DollarSign, Loader2, CheckCircle, TicketCheck } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';


function EventDetailSkeleton() {
    return (
        <div className="container mx-auto max-w-3xl py-8 px-4 animate-pulse">
            <Skeleton className="h-9 w-32 mb-8"/>
            <div className="space-y-6">
                <div className="space-y-2">
                    <Skeleton className="h-5 w-1/4"/>
                    <Skeleton className="h-10 w-3/4"/>
                    <Skeleton className="h-5 w-1/2"/>
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                    <Skeleton className="h-24"/>
                    <Skeleton className="h-24"/>
                    <Skeleton className="h-24"/>
                    <Skeleton className="h-24"/>
                </div>
                <Skeleton className="h-40"/>
                <Skeleton className="h-24"/>
                <div className="flex justify-end">
                    <Skeleton className="h-12 w-48"/>
                </div>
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

export default function EventDetailPage() {
    const params = useParams();
    const eventId = params.eventId as string;
    const { user, loading: authLoading } = useAuth();
    const router = useRouter();
    const { toast } = useToast();

    const [event, setEvent] = useState<Event | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isBooking, setIsBooking] = useState(false);

    useEffect(() => {
        if (!eventId) return;

        const unsub = onSnapshot(doc(db, "events", eventId), (doc) => {
            if (doc.exists()) {
                setEvent({ id: doc.id, ...doc.data() } as Event);
            } else {
                setEvent(null);
                toast({ variant: 'destructive', title: 'Erro', description: 'Evento não encontrado.'});
                router.push('/events');
            }
            setIsLoading(false);
        }, (error) => {
            console.error("Error fetching event:", error);
            setIsLoading(false);
        });

        return () => unsub();

    }, [eventId, router, toast]);

    const handleBooking = async () => {
        if (!user || !event) return;
        setIsBooking(true);
        try {
            // Simulate checkout process
            await new Promise(resolve => setTimeout(resolve, 1500));
            
            router.push(`/checkout?event=${eventId}`);

        } catch (error) {
            console.error('Error booking event:', error);
            toast({ variant: 'destructive', title: 'Erro na Reserva', description: 'Não foi possível processar sua reserva.' });
            setIsBooking(false);
        }
    };
    
    if (isLoading || authLoading) {
        return <EventDetailSkeleton />;
    }

    if (!event) {
        return null;
    }
    
    const userIsAttending = event.attendees?.includes(user!.uid) || false;
    const isSoldOut = (event.attendees?.length || 0) >= event.slots;
    const canBook = !userIsAttending && !isSoldOut;

    return (
        <div className="container mx-auto max-w-3xl py-8 px-4">
             <div className="flex items-center gap-4 mb-8">
                <Button variant="outline" size="icon" className="h-9 w-9" onClick={() => router.push('/events')}>
                    <ArrowLeft className="h-5 w-5" />
                </Button>
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Detalhes do Evento</h1>
                </div>
            </div>
            
            <div className="space-y-8">
                <Card>
                    <CardHeader>
                        <CardDescription>{format(event.date.toDate(), "EEEE, dd 'de' MMMM, yyyy 'às' HH:mm", { locale: ptBR })}</CardDescription>
                        <CardTitle className="text-3xl">{event.title}</CardTitle>
                    </CardHeader>
                     <CardContent className="grid md:grid-cols-2 gap-4 pt-4 border-t">
                        <div className="flex items-start gap-3">
                            <MapPin className="h-5 w-5 text-muted-foreground mt-1"/>
                            <div>
                                <p className="font-semibold">Localização</p>
                                <p className="text-muted-foreground">{event.location}</p>
                            </div>
                        </div>
                         <div className="flex items-start gap-3">
                            <Users className="h-5 w-5 text-muted-foreground mt-1"/>
                            <div>
                                <p className="font-semibold">Vagas</p>
                                <p className="text-muted-foreground">{event.attendees?.length || 0} de {event.slots} preenchidas</p>
                            </div>
                        </div>
                         <div className="flex items-start gap-3">
                            <DollarSign className="h-5 w-5 text-muted-foreground mt-1"/>
                            <div>
                                <p className="font-semibold">Valor</p>
                                <p className="text-muted-foreground">{event.price > 0 ? formatCurrency(event.price) : 'Gratuito'}</p>
                            </div>
                        </div>
                         <div className="flex items-start gap-3">
                             <Avatar className="h-10 w-10 border">
                                <AvatarImage src={event.creatorPhotoURL || ''} />
                                <AvatarFallback>{event.creatorName?.[0]}</AvatarFallback>
                            </Avatar>
                             <div>
                                <p className="font-semibold">Organizador</p>
                                <p className="text-muted-foreground">{event.creatorName}</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader><CardTitle>Sobre o Evento</CardTitle></CardHeader>
                    <CardContent>
                        <p className="text-muted-foreground whitespace-pre-wrap">{event.description}</p>
                    </CardContent>
                </Card>
                
                <div className="flex justify-end">
                    {userIsAttending ? (
                         <Button size="lg" disabled className="bg-green-600">
                           <TicketCheck className="mr-2 h-5 w-5"/> Vaga Garantida
                        </Button>
                    ) : isSoldOut ? (
                         <Button size="lg" disabled>
                            Vagas Esgotadas
                        </Button>
                    ) : (
                        <AlertDialog>
                            <AlertDialogTrigger asChild>
                                <Button size="lg">
                                    <Ticket className="mr-2 h-5 w-5"/> Garantir minha Vaga
                                </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                                <AlertDialogHeader>
                                    <AlertDialogTitle>Confirmar Interesse</AlertDialogTitle>
                                    <AlertDialogDescription>
                                        Você será redirecionado para a página de pagamento seguro para confirmar sua vaga no evento "{event.title}".
                                    </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                    <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                    <AlertDialogAction onClick={handleBooking} disabled={isBooking}>
                                        {isBooking ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : null}
                                        Continuar para Pagamento
                                    </AlertDialogAction>
                                </AlertDialogFooter>
                            </AlertDialogContent>
                        </AlertDialog>
                    )}
                </div>
            </div>
        </div>
    );
}
