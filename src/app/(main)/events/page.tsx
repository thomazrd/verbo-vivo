
"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { db } from '@/lib/firebase';
import { collection, query, onSnapshot, orderBy } from 'firebase/firestore';
import type { Event } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Plus, Calendar, Users, Ticket, DollarSign, ArrowRight } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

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
                 <Button className="w-full" onClick={() => router.push(`/events/${event.id}`)}>
                    Ver Detalhes <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
            </CardFooter>
        </Card>
    );
}


export default function EventsPage() {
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
