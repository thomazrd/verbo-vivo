"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { useRouter, useParams } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import { db } from "@/lib/firebase";
import { doc, onSnapshot, collection, query, orderBy, addDoc, serverTimestamp, writeBatch, Timestamp } from "firebase/firestore";
import type { Auction, Bid, Opportunity } from "@/lib/types";
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { format, formatDistanceToNowStrict } from 'date-fns';
import { ptBR } from 'date-fns/locale';

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Gavel, Loader2, Timer, Video, Gem, Home as HomeIcon, Rocket, CalendarCheck, Palette, Factory } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from "@/components/ui/card";
import { CustomYoutubePlayer } from "@/components/common/CustomYoutubePlayer";
import { useToast } from "@/hooks/use-toast";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';

const bidSchema = z.object({
  amount: z.coerce.number().positive("O lance deve ser um valor positivo."),
});

// Re-creating mock data here to ensure the component is self-sufficient for now
const mockOpportunities: Opportunity[] = [
  {
    id: 'gold-bar-1kg',
    type: 'Venda de Ativo',
    title: 'Barra de Ouro Suíço 1kg - Pronta Entrega',
    description: 'Ouro puro (999.9) com certificado de autenticidade. Ideal para diversificação de portfólio e proteção contra inflação.',
    icon: Gem,
    details: [
      { label: 'Valor', value: 'R$ 380.000,00' },
      { label: 'Local', value: 'São Paulo, SP' }
    ]
  },
  {
    id: 'cobertura-rio',
    type: 'Imóvel de Luxo',
    title: 'Cobertura Duplex com Vista para o Mar',
    description: 'Imóvel exclusivo em área nobre, 4 suítes, piscina privativa e 5 vagas de garagem. Totalmente mobiliada e decorada por arquiteto renomado.',
    icon: HomeIcon,
    details: [
      { label: 'Valor', value: 'R$ 8.500.000,00' },
      { label: 'Local', value: 'Rio de Janeiro, RJ' }
    ]
  },
  {
    id: 'fintech-ia-seed',
    type: 'Investimento em Startup',
    title: 'Investimento Anjo para Fintech de IA',
    description: 'Buscamos R$ 500k por 10% de equity para expandir nossa plataforma de análise de risco de crédito baseada em Inteligência Artificial. MVP validado e primeiros clientes pagantes.',
    icon: Rocket,
    details: [
      { label: 'Investimento', value: 'R$ 500.000,00' },
      { label: 'Setor', value: 'Tecnologia' }
    ]
  },
    {
    id: 'jantar-clevel',
    type: 'Evento de Networking',
    title: 'Jantar Exclusivo com C-Levels',
    description: 'Acesso a um jantar privado com 5 executivos C-level do setor financeiro para discussão de tendências e parcerias. Apenas 3 vagas disponíveis.',
    icon: CalendarCheck,
    details: [
      { label: 'Valor por Assento', value: 'R$ 25.000,00' },
      { label: 'Data', value: '25/10/2024' }
    ]
  },
  {
    id: 'leilao-relogio-raro',
    type: 'Leilão de Item Raro',
    title: 'Leilão de Relógio de Luxo Vintage',
    description: 'Modelo Patek Philippe Ref. 2499, um dos relógios mais cobiçados do mundo. Em perfeito estado de conservação, com documentação completa.',
    icon: Gavel,
    details: [
      { label: 'Lance Inicial', value: 'R$ 1.200.000,00' },
      { label: 'Status', value: 'Aberto' }
    ],
    // @ts-ignore - Adicionando imageUrl para o mock
    imageUrl: 'https://placehold.co/800x600/334155/FFFFFF.png?text=Rel%C3%B3gio+Vintage'
  },
    {
    id: 'arte-abaporu',
    type: 'Ativo de Luxo',
    title: 'Obra de Arte - "Abaporu" de Tarsila do Amaral',
    description: 'Oportunidade única de adquirir uma das obras mais icônicas da arte brasileira. Documentação e proveniência impecáveis.',
    icon: Palette,
    details: [
      { label: 'Valor', value: 'Sob Consulta' },
      { label: 'Tipo', value: 'Venda Direta' }
    ]
  },
  {
    id: 'holding-agro',
    type: 'Participação em Empresa',
    title: 'Cota de Participação em Holding de Agronegócio',
    description: 'Adquira 5% de uma holding com fazendas produtivas e tecnologia de ponta. Operação lucrativa e consolidada no mercado.',
    icon: Factory,
    details: [
      { label: 'Investimento', value: 'R$ 12.000.000,00' },
      { label: 'EBITDA (12M)', value: 'R$ 28.000.000,00' }
    ]
  },
];


function getYoutubeVideoId(url: string): string | null {
  const regex = /(?:https?:\/\/)?(?:www\.)?(?:youtube\.com\/(?:[^\/\n\s]+\/\S+\/|(?:v|e(?:mbed)?)\/|\S*?[?&]v=)|youtu\.be\/)([a-zA-Z0-9_-]{11})/;
  const match = url.match(regex);
  return match ? match[1] : null;
}

function AuctionSkeleton() {
    return (
        <div className="p-4 sm:p-6 space-y-6 animate-pulse">
            <div className="flex items-center gap-4">
                <Skeleton className="h-9 w-9"/>
                <Skeleton className="h-8 w-48" />
            </div>
            <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-4">
                    <Skeleton className="h-72 w-full" />
                    <Skeleton className="h-48 w-full" />
                </div>
                <div className="space-y-4">
                    <Skeleton className="h-32 w-full" />
                    <Skeleton className="h-48 w-full" />
                </div>
            </div>
        </div>
    )
}

function TimeLeft({ endsAt }: { endsAt: Timestamp }) {
    const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

    useEffect(() => {
        const interval = setInterval(() => {
            const now = new Date();
            const distance = endsAt.toDate().getTime() - now.getTime();

            if (distance < 0) {
                setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
                clearInterval(interval);
                return;
            }

            const days = Math.floor(distance / (1000 * 60 * 60 * 24));
            const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
            const seconds = Math.floor((distance % (1000 * 60)) / 1000);
            setTimeLeft({ days, hours, minutes, seconds });
        }, 1000);

        return () => clearInterval(interval);
    }, [endsAt]);

    const timeUnit = (value: number, label: string) => (
        <div className="flex flex-col items-center">
            <span className="text-2xl md:text-3xl font-bold">{String(value).padStart(2, '0')}</span>
            <span className="text-xs text-muted-foreground">{label}</span>
        </div>
    );

    return (
        <Card className="border-destructive/30 bg-destructive/5">
            <CardHeader className="p-3">
                <CardTitle className="text-sm font-semibold text-destructive flex items-center gap-2">
                    <Timer className="h-4 w-4" />
                    Tempo Restante
                </CardTitle>
            </CardHeader>
            <CardContent className="p-3 pt-0">
                <div className="flex justify-around items-baseline font-mono text-destructive">
                    {timeUnit(timeLeft.days, 'dias')}
                    <span className="text-2xl font-bold">:</span>
                    {timeUnit(timeLeft.hours, 'horas')}
                    <span className="text-2xl font-bold">:</span>
                    {timeUnit(timeLeft.minutes, 'min')}
                    <span className="text-2xl font-bold">:</span>
                    {timeUnit(timeLeft.seconds, 'seg')}
                </div>
            </CardContent>
        </Card>
    );
}

const mockBids: Bid[] = [
    { id: '1', auctionId: 'leilao-relogio-raro', bidderId: 'user2', bidderName: 'Sofia Vergara', amount: 1250000, createdAt: Timestamp.now() },
    { id: '2', auctionId: 'leilao-relogio-raro', bidderId: 'user3', bidderName: 'Carlos Santana', amount: 1225000, createdAt: Timestamp.now() },
];

export function AuctionDetailClient() {
    const { user, userProfile, loading: authLoading } = useAuth();
    const router = useRouter();
    const params = useParams();
    const auctionId = params.boardId as string;
    const { toast } = useToast();
    const [auction, setAuction] = useState<Opportunity | null>(null);
    const [bids, setBids] = useState<Bid[]>(mockBids);
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    
    const form = useForm<z.infer<typeof bidSchema>>({
        resolver: zodResolver(bidSchema),
    });

    useEffect(() => {
        if (authLoading) return;
        if (!user) {
            router.replace('/login');
            return;
        }

        setIsLoading(true);
        // Find the opportunity from mock data, simulating a fetch
        const opportunity = mockOpportunities.find(opp => opp.id === auctionId);
        
        if(opportunity) {
            const mockAuctionData = {
                ...opportunity,
                currentBid: 1250000, // Mock current bid
                endsAt: Timestamp.fromMillis(Date.now() + 3 * 24 * 60 * 60 * 1000), // Ends in 3 days
            }
            setAuction(mockAuctionData as any);
            form.setValue('amount', mockAuctionData.currentBid + 1000);
        } else {
            setAuction(null);
        }
        
        // Simulate loading time
        setTimeout(() => setIsLoading(false), 500);

    }, [auctionId, authLoading, user, router, form]);

    const onSubmit = async (values: z.infer<typeof bidSchema>) => {
        if (!user || !userProfile || !auction) return;
        
        const currentBid = (auction as any).currentBid; // using mock value
        
        if(values.amount <= currentBid) {
            toast({ variant: 'destructive', title: 'Lance inválido', description: `Seu lance deve ser maior que ${formatCurrency(currentBid)}.` });
            return;
        }

        setIsSubmitting(true);
        // Simulate network request
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        const newBid: Bid = {
            id: String(Date.now()),
            auctionId,
            bidderId: user.uid,
            bidderName: userProfile.displayName || 'Você',
            amount: values.amount,
            createdAt: Timestamp.now(),
        };
        
        // Update auction state locally for mock
        setAuction(prev => prev ? ({...prev, currentBid: values.amount }) : null);
        setBids([newBid, ...bids]);
        
        toast({ title: "Lance realizado com sucesso!" });
        setIsSubmitting(false);
    };
    
    const videoId = (auction as any)?.videoUrl ? getYoutubeVideoId((auction as any).videoUrl) : null;

    if (isLoading || authLoading) {
        return <AuctionSkeleton />;
    }
    
    if (!auction) {
        return <div className="text-center p-8">Leilão não encontrado ou acesso negado.</div>;
    }

    const formatCurrency = (value: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
    const currentBidValue = (auction as any).currentBid || 0;

    return (
        <div className="p-4 sm:p-6 space-y-6">
            <header className="flex items-center gap-4">
                <Button variant="outline" size="icon" className="h-9 w-9 shrink-0" onClick={() => router.push('/auctions/dashboard')}>
                    <ArrowLeft className="h-5 w-5" />
                </Button>
                <div>
                    <h1 className="text-2xl font-bold truncate">{auction.title}</h1>
                </div>
            </header>

            <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-4">
                     {(auction as any).imageUrl && (
                        <div className="aspect-video w-full relative overflow-hidden rounded-lg shadow-md">
                            <Image src={(auction as any).imageUrl} alt={auction.title} fill className="object-cover" data-ai-hint="auction item"/>
                        </div>
                     )}
                     {videoId && (
                        <Card>
                            <CardHeader><CardTitle className="flex items-center gap-2"><Video className="h-5 w-5"/> Vídeo do Item</CardTitle></CardHeader>
                            <CardContent>
                               <CustomYoutubePlayer videoId={videoId} />
                            </CardContent>
                        </Card>
                     )}
                     {auction.description && (
                        <Card>
                             <CardHeader><CardTitle>Descrição</CardTitle></CardHeader>
                             <CardContent><p className="whitespace-pre-wrap text-sm text-muted-foreground">{auction.description}</p></CardContent>
                        </Card>
                     )}
                </div>
                <div className="space-y-4">
                    {(auction as any).endsAt && <TimeLeft endsAt={(auction as any).endsAt} />}
                    <Card>
                        <CardHeader>
                            <CardTitle>Lances</CardTitle>
                            <CardDescription>Lance atual</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <p className="text-4xl font-bold">{formatCurrency(currentBidValue)}</p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader><CardTitle>Dar um Lance</CardTitle></CardHeader>
                        <CardContent>
                             <Form {...form}>
                                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3">
                                    <FormField
                                        control={form.control}
                                        name="amount"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormControl>
                                                    <Input 
                                                        type="number" 
                                                        step="any"
                                                        placeholder={`> ${formatCurrency(currentBidValue)}`}
                                                        {...field}
                                                        className="h-12 text-lg"
                                                    />
                                                </FormControl>
                                                <FormMessage/>
                                            </FormItem>
                                        )}
                                    />
                                    <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
                                        {isSubmitting ? <Loader2 className="animate-spin mr-2"/> : <Gavel className="mr-2 h-5 w-5"/>}
                                        Dar Lance
                                    </Button>
                                </form>
                            </Form>
                        </CardContent>
                    </Card>
                     <Card>
                        <CardHeader><CardTitle>Histórico de Lances</CardTitle></CardHeader>
                        <CardContent>
                           {bids.length > 0 ? (
                                <ul className="space-y-3 max-h-60 overflow-y-auto">
                                    {bids.map(bid => (
                                        <li key={bid.id} className="flex items-center justify-between p-2 bg-muted/50 rounded-md">
                                            <div className="flex items-center gap-2">
                                                <Avatar className="h-8 w-8 border">
                                                    <AvatarFallback>{bid.bidderName?.[0]}</AvatarFallback>
                                                </Avatar>
                                                <span className="text-sm font-semibold">{bid.bidderName}</span>
                                            </div>
                                            <span className="font-bold text-sm">{formatCurrency(bid.amount)}</span>
                                        </li>
                                    ))}
                                </ul>
                           ) : (
                                <p className="text-center text-sm text-muted-foreground py-4">Seja o primeiro a dar um lance!</p>
                           )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
