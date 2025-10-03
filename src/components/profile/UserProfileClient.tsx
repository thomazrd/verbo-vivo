
"use client";

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { notFound, useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { db } from '@/lib/firebase';
import { doc, onSnapshot } from 'firebase/firestore';
import type { UserProfile, Recommendation } from '@/lib/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { ArrowLeft, BadgeCheck, BarChart3, Bot, Briefcase, Building, ChevronRight, HardHat, Linkedin, Mail, Target, VenetianMask, Video, Star, ThumbsUp } from 'lucide-react';
import { StatCard } from './StatCard';
import { RecommendationCard } from './RecommendationCard';
import { Opportunity } from '@/lib/types';
import { Gem, Home as HomeIcon, Rocket, Gavel, CalendarCheck, Palette, Factory } from "lucide-react";
import { OpportunityCard } from '../opportunities/OpportunityCard';


// --- Mock Data ---
const mockRecommendations: Recommendation[] = [
  {
    id: 'rec1',
    authorName: 'Carlos Santana',
    authorTitle: 'Angel Investor',
    authorAvatar: 'https://placehold.co/100x100/FBBF24/FFFFFF/png?text=CS',
    text: 'Sofia é uma das parceiras mais perspicazes com quem já trabalhei. Sua visão para o mercado de tecnologia é incomparável e sua integridade é absoluta. Recomendo fortemente qualquer negociação com ela.',
  },
  {
    id: 'rec2',
    authorName: 'Elon Musk',
    authorTitle: 'CEO, SpaceX & Tesla',
    authorAvatar: 'https://placehold.co/100x100/A78BFA/FFFFFF/png?text=EM',
    text: 'Negociação rápida e eficiente. Sofia entende a complexidade de transações de alto valor e vai direto ao ponto. Uma profissional de primeira linha.',
    videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ' // Example video
  }
];

const mockActiveOpportunities: Opportunity[] = [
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
    id: 'leilao-relogio-raro',
    type: 'Leilão de Item Raro',
    title: 'Leilão de Relógio de Luxo Vintage',
    description: 'Modelo Patek Philippe Ref. 2499, um dos relógios mais cobiçados do mundo. Em perfeito estado de conservação, com documentação completa.',
    icon: Gavel,
    details: [
      { label: 'Lance Inicial', value: 'R$ 1.200.000,00' },
      { label: 'Status', value: 'Aberto' }
    ]
  },
];


export function UserProfileClient({ userId }: { userId: string }) {
    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        setIsLoading(true);
        const userRef = doc(db, 'users', userId);
        const unsubscribe = onSnapshot(userRef, (docSnap) => {
            if (docSnap.exists()) {
                setProfile({ uid: docSnap.id, ...docSnap.data() } as UserProfile);
            } else {
                setProfile(null);
            }
            setIsLoading(false);
        }, (error) => {
            console.error("Error fetching profile:", error);
            setIsLoading(false);
        });
        return () => unsubscribe();
    }, [userId]);

    if (isLoading) {
        return (
            <div className="container mx-auto max-w-4xl py-8 px-4 space-y-6">
                <div className="flex items-center gap-4 mb-4">
                    <Skeleton className="h-9 w-9" />
                </div>
                <Card>
                    <CardContent className="p-6 flex flex-col md:flex-row items-center gap-6">
                        <Skeleton className="h-32 w-32 rounded-full" />
                        <div className="space-y-3 flex-1">
                            <Skeleton className="h-8 w-3/4" />
                            <Skeleton className="h-5 w-1/2" />
                            <Skeleton className="h-5 w-1/4" />
                        </div>
                    </CardContent>
                </Card>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <Skeleton className="h-24 w-full" />
                    <Skeleton className="h-24 w-full" />
                    <Skeleton className="h-24 w-full" />
                </div>
                 <Skeleton className="h-48 w-full" />
            </div>
        )
    }
    
    if (!profile) {
        notFound();
    }
    
    const stats = [
        { title: "Avaliação da Rede", value: "4.9", icon: Star, valueIcon: Star },
        { title: "Recomendações", value: "2", icon: ThumbsUp },
        { title: "Negociações Concluídas", value: "54", icon: Briefcase },
    ];

    return (
        <div className="container mx-auto max-w-4xl py-8 px-4">
             <div className="flex items-center gap-4 mb-6">
                <Button variant="outline" size="icon" className="h-9 w-9" onClick={() => router.back()}>
                    <ArrowLeft className="h-5 w-5" />
                </Button>
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">Perfil Público</h1>
                </div>
            </div>

            <div className="space-y-8">
                {/* --- Profile Header Card --- */}
                <Card className="overflow-hidden">
                    <CardContent className="p-6 flex flex-col md:flex-row items-center gap-6 text-center md:text-left">
                        <Avatar className="h-32 w-32 border-4">
                            <AvatarImage src={profile.photoURL || undefined} alt={profile.displayName || "Avatar"}/>
                            <AvatarFallback className="text-4xl">
                                {profile.displayName?.[0].toUpperCase()}
                            </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 space-y-1">
                            <h2 className="text-3xl font-bold">{profile.displayName}</h2>
                            <p className="text-lg text-primary font-semibold">{profile.title || "Membro da Rede"}</p>
                            <div className="flex justify-center md:justify-start items-center gap-2 text-sm text-muted-foreground pt-2">
                                <BadgeCheck className="h-4 w-4 text-green-500"/>
                                <span>Identidade Verificada</span>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            {profile.linkedin && <Button asChild variant="outline" size="icon"><a href={profile.linkedin} target="_blank" rel="noopener noreferrer"><Linkedin className="h-5 w-5"/></a></Button>}
                            <Button asChild variant="outline" size="icon"><a href={`mailto:${profile.email}`}><Mail className="h-5 w-5"/></a></Button>
                            <Button asChild><a href="/record-recommendation"><Video className="mr-2 h-4 w-4"/> Recomendar</a></Button>
                        </div>
                    </CardContent>
                </Card>

                {/* --- Stats Grid --- */}
                 <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {stats.map(stat => <StatCard key={stat.title} {...stat} />)}
                </div>

                 {/* --- About Section --- */}
                 <Card>
                    <CardHeader><CardTitle>Sobre</CardTitle></CardHeader>
                    <CardContent>
                        <p className="text-muted-foreground">
                           Investidor anjo com mais de 15 anos de experiência no mercado de tecnologia e SaaS. Foco em startups B2B com potencial de escala global. Buscando ativamente oportunidades de investimento seed e série A.
                        </p>
                    </CardContent>
                 </Card>

                {/* --- Recommendations Section --- */}
                <div>
                    <h3 className="text-2xl font-bold tracking-tight mb-4">Recomendações</h3>
                     <div className="space-y-4">
                       {mockRecommendations.map(rec => <RecommendationCard key={rec.id} recommendation={rec} />)}
                    </div>
                </div>

                 {/* --- Active Opportunities Section --- */}
                 <div>
                    <h3 className="text-2xl font-bold tracking-tight mb-4">Atividade na Rede</h3>
                     <div className="space-y-4">
                        {mockActiveOpportunities.map(opp => (
                            <OpportunityCard key={opp.id} opportunity={opp} />
                        ))}
                    </div>
                </div>

            </div>
        </div>
    );
}
