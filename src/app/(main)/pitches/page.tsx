
"use client";

import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { db } from '@/lib/firebase';
import { collection, query, where, onSnapshot, orderBy } from 'firebase/firestore';
import type { Pitch } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Plus, Presentation } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { PitchCard } from '@/components/pitches/PitchCard';
import { useRouter } from 'next/navigation';

export default function PitchesPage() {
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
