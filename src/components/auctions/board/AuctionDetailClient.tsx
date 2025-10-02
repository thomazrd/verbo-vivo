
"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import { db } from "@/lib/firebase";
import { doc, onSnapshot, collection, query, orderBy, addDoc, serverTimestamp, writeBatch, Timestamp } from "firebase/firestore";
import type { Auction, Bid } from "@/lib/types";
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { format, formatDistanceToNowStrict } from 'date-fns';
import { ptBR } from 'date-fns/locale';

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Gavel, Loader2, Timer, Video } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from "@/components/ui/card";
import { CustomYoutubePlayer } from "@/components/common/CustomYoutubePlayer";
import { useToast } from "@/hooks/use-toast";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const bidSchema = z.object({
  amount: z.coerce.number().positive("O lance deve ser um valor positivo."),
});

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
                <Skeleton className="h-72 w-full" />
                <div className="space-y-4">
                    <Skeleton className="h-32 w-full" />
                    <Skeleton className="h-48 w-full" />
                </div>
            </div>
        </div>
    )
}

function TimeLeft({ endsAt }: { endsAt: Timestamp }) {
    const [timeLeft, setTimeLeft] = useState('');

    useEffect(() => {
        const interval = setInterval(() => {
            const distance = formatDistanceToNowStrict(endsAt.toDate(), { addSuffix: true, locale: ptBR });
            setTimeLeft(distance);
        }, 1000);
        return () => clearInterval(interval);
    }, [endsAt]);

    return (
        <div className="flex items-center gap-2 text-sm font-semibold text-destructive">
            <Timer className="h-4 w-4"/>
            <span>Encerra {timeLeft}</span>
        </div>
    );
}

export function AuctionDetailClient({ auctionId }: { auctionId: string }) {
    const { user, userProfile, loading: authLoading } = useAuth();
    const router = useRouter();
    const { toast } = useToast();
    const [auction, setAuction] = useState<Auction | null>(null);
    const [bids, setBids] = useState<Bid[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    
    const form = useForm<z.infer<typeof bidSchema>>({
        resolver: zodResolver(bidSchema),
    });

    useEffect(() => {
        if (authLoading) {
            // Aguarda a autenticação ser resolvida
            return;
        }

        if (!user) {
            // Se não houver usuário após a verificação, redireciona
            router.replace('/login');
            return;
        }
        
        // Agora que temos certeza que há um usuário, iniciamos a busca dos dados.
        setIsLoading(true);
        const auctionRef = doc(db, 'auctions', auctionId);
        const unsubAuction = onSnapshot(auctionRef, (docSnap) => {
            if (docSnap.exists()) {
                const data = { id: docSnap.id, ...docSnap.data() } as Auction;
                setAuction(data);
                if (data.currentBid) {
                    form.setValue('amount', data.currentBid + 1);
                }
            } else {
                setAuction(null);
            }
            setIsLoading(false);
        });

        const bidsQuery = query(collection(db, `auctions/${auctionId}/bids`), orderBy('createdAt', 'desc'));
        const unsubBids = onSnapshot(bidsQuery, (querySnapshot) => {
            const auctionBids = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Bid));
            setBids(auctionBids);
        });

        return () => {
            unsubAuction();
            unsubBids();
        };

    }, [auctionId, user, authLoading, router, form]);

    const onSubmit = async (values: z.infer<typeof bidSchema>) => {
        if (!user || !userProfile || !auction) return;
        
        if(values.amount <= auction.currentBid) {
            toast({ variant: 'destructive', title: 'Lance inválido', description: `Seu lance deve ser maior que ${auction.currentBid.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}.` });
            return;
        }

        setIsSubmitting(true);
        try {
            const batch = writeBatch(db);
            const auctionRef = doc(db, 'auctions', auctionId);
            const newBidRef = doc(collection(db, `auctions/${auctionId}/bids`));

            batch.update(auctionRef, {
                currentBid: values.amount,
                highestBidderId: user.uid,
            });

            batch.set(newBidRef, {
                auctionId: auctionId,
                bidderId: user.uid,
                bidderName: userProfile.displayName,
                amount: values.amount,
                createdAt: serverTimestamp(),
            });

            await batch.commit();

            toast({ title: "Lance realizado com sucesso!" });

        } catch (error) {
            console.error("Error placing bid:", error);
            toast({ variant: 'destructive', title: "Erro", description: "Não foi possível registrar seu lance." });
        } finally {
            setIsSubmitting(false);
        }
    };
    
    const videoId = auction?.videoUrl ? getYoutubeVideoId(auction.videoUrl) : null;

    if (isLoading || authLoading) {
        return <AuctionSkeleton />;
    }
    
    if (!auction) {
        return <div className="text-center p-8">Leilão não encontrado ou acesso negado.</div>;
    }

    const formatCurrency = (value: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);

    return (
        <div className="p-4 sm:p-6 space-y-6">
            <header className="flex items-center gap-4">
                <Button variant="outline" size="icon" className="h-9 w-9 shrink-0" onClick={() => router.push('/auctions/dashboard')}>
                    <ArrowLeft className="h-5 w-5" />
                </Button>
                <div>
                    <h1 className="text-2xl font-bold truncate">{auction.itemName}</h1>
                    {auction.endsAt && <TimeLeft endsAt={auction.endsAt} />}
                </div>
            </header>

            <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-4">
                     {auction.imageUrl && (
                        <div className="aspect-video w-full relative overflow-hidden rounded-lg">
                            <Image src={auction.imageUrl} alt={auction.itemName} fill className="object-cover"/>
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
                     {auction.itemDescription && (
                        <Card>
                             <CardHeader><CardTitle>Descrição</CardTitle></CardHeader>
                             <CardContent><p className="whitespace-pre-wrap text-sm text-muted-foreground">{auction.itemDescription}</p></CardContent>
                        </Card>
                     )}
                </div>
                <div className="space-y-4">
                    <Card>
                        <CardHeader>
                            <CardTitle>Lances</CardTitle>
                            <CardDescription>Lance atual</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <p className="text-4xl font-bold">{formatCurrency(auction.currentBid)}</p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader><CardTitle>Dar um Lance</CardTitle></CardHeader>
                        <CardContent>
                             <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3">
                                 <FormField
                                    control={form.control}
                                    name="amount"
                                    render={({ field }) => (
                                        <Input 
                                            type="number" 
                                            step="any"
                                            {...field}
                                            className="h-12 text-lg"
                                        />
                                    )}
                                 />
                                <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
                                    {isSubmitting ? <Loader2 className="animate-spin mr-2"/> : <Gavel className="mr-2 h-5 w-5"/>}
                                    Dar Lance
                                </Button>
                            </form>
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
                                                    {/* You would fetch user photoURL based on bidderId */}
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
