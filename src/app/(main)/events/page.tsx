"use client";

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { db } from '@/lib/firebase';
import { collection, query, onSnapshot, orderBy, doc } from 'firebase/firestore';
import type { Event } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Plus, Calendar, Users, Ticket, DollarSign, ArrowRight, Loader2, CheckCircle, TicketCheck, ArrowLeft } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { useToast } from '@/hooks/use-toast';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';


function EventCard({ event }: { event: Event }) {
    const router = useRouter();
    
    return (
        <Card className="flex flex-col hover:shadow-md transition-shadow">
            <CardHeader>
                <div className="flex justify-between items-start">
                    <div>
                        <CardTitle className="text-lg">{event.title}</CardTitle>
                        <CardDescription>
                            {format(event.date.toDate(), "dd 'de' MMMM, yyyy 'às' HH:mm", { locale: ptBR })}
                        </CardDescription>
                    </div>
                     <Avatar className="h-10 w-10 border">
                        <AvatarImage src={event.creatorPhotoURL || ''} />
                        <AvatarFallback>{event.creatorName?.[0]}</AvatarFallback>
                    </Avatar>
                </div>
            </CardHeader>
            <CardContent className="flex-grow">
                 <p className="text-sm text-muted-foreground line-clamp-2">{event.description}</p>
                 <div className="flex justify-around text-center border-t mt-4 pt-4">
                        <div>
                            <p className="text-xs text-muted-foreground">Valor</p>
                            <p className="font-bold text-primary flex items-center gap-1">
                                <DollarSign className="h-4 w-4" />
                                {event.price > 0 ? event.price.toLocaleString('pt-BR', { minimumFractionDigits: 2 }) : 'Gratuito'}
                            </p>
                        </div>
                        <div>
                            <p className="text-xs text-muted-foreground">Vagas</p>
                            <p className="font-bold text-primary flex items-center gap-1">
                                <Users className="h-4 w-4" />
                                {event.slots}
                            </p>
                        </div>
                    </div>
            </CardContent>
            <CardFooter>
                 <Button className="w-full" onClick={() => router.push(`/events?eventId=${event.id}`)}>
                    Ver Detalhes <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
            </CardFooter>
        </Card>
    );
}


function EventList() {
    const { user, loading: authLoading } = useAuth();
    const router = useRouter();
    const [events, setEvents] = useState<Event[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if (authLoading) return;
        if (!user) {
            router.replace('/login');
            return;
        }

        const q = query(
            collection(db, "events"),
            orderBy("date", "asc")
        );

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const fetchedEvents: Event[] = [];
            snapshot.forEach((doc) => {
                fetchedEvents.push({ id: doc.id, ...doc.data() } as Event);
            });
            setEvents(fetchedEvents);
            setIsLoading(false);
        }, (error) => {
            console.error("Error fetching events:", error);
            setIsLoading(false);
        });

        return () => unsubscribe();

    }, [user, authLoading, router]);

    return (
        <div className="container mx-auto max-w-7xl py-8 px-4">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Eventos de Networking</h1>
                    <p className="mt-1 text-muted-foreground">
                        Conecte-se com pessoas relevantes e crie oportunidades únicas.
                    </p>
                </div>
                <Button onClick={() => router.push('/events/create')}>
                    <Plus className="mr-2 h-4 w-4" />
                    Criar Evento
                </Button>
            </div>

            {isLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-72 w-full" />)}
                </div>
            ) : events.length === 0 ? (
                <div className="text-center py-16 border-2 border-dashed rounded-lg">
                    <Ticket className="h-12 w-12 mx-auto text-muted-foreground" />
                    <h3 className="mt-4 text-xl font-semibold">Nenhum evento encontrado</h3>
                    <p className="mt-2 text-muted-foreground">Seja o primeiro a criar um evento de networking exclusivo.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {events.map(event => <EventCard key={event.id} event={event} />)}
                </div>
            )}
        </div>
    )
}

function EventDetail() {
    const searchParams = useSearchParams();
    const eventId = searchParams.get('eventId');
    const { user, loading: authLoading } = useAuth();
    const router = useRouter();
    const { toast } = useToast();

    const [event, setEvent] = useState<Event | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isBooking, setIsBooking] = useState(false);

    useEffect(() => {
        if (!eventId) {
            router.push('/events');
            return;
        }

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
            await new Promise(resolve => setTimeout(resolve, 1500));
            router.push(`/checkout?event=${eventId}`);
        } catch (error) {
            console.error('Error booking event:', error);
            toast({ variant: 'destructive', title: 'Erro na Reserva', description: 'Não foi possível processar sua reserva.' });
            setIsBooking(false);
        }
    };
    
    if (isLoading || authLoading) {
        return <div className="p-4"><Skeleton className="h-96 w-full" /></div>;
    }

    if (!event) {
        return null;
    }
    
    const userIsAttending = event.attendees?.includes(user!.uid) || false;
    const isSoldOut = (event.attendees?.length || 0) >= event.slots;
    const canBook = !userIsAttending && !isSoldOut;
    const formatCurrency = (value: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);

    return (
        <div className="container mx-auto max-w-3xl py-8 px-4">
             <div className="flex items-center gap-4 mb-8">
                <Button variant="outline" size="icon" className="h-9 w-9" asChild>
                    <Link href="/events"><ArrowLeft className="h-5 w-5" /></Link>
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


function EventsPageContent() {
    const searchParams = useSearchParams();
    const eventId = searchParams.get('eventId');

    if (eventId) {
        return <EventDetail />;
    }

    return <EventList />;
}

export default function EventsPage() {
    return (
        <Suspense fallback={<div className="flex h-full items-center justify-center"><Loader2 className="h-8 w-8 animate-spin"/></div>}>
            <EventsPageContent />
        </Suspense>
    )
}
