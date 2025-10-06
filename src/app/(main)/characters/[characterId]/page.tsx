"use client";

import { notFound } from 'next/navigation';
import { bibleCharacters } from '@/lib/bible-characters';
import Image from 'next/image';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { PlanDetailClient } from '@/components/plans/PlanDetailClient'; // Assuming this component can be adapted
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';

// Mock Plan adaptation
const characterToPlan = (character: (typeof bibleCharacters)[0]) => {
    return {
        id: character.id,
        title: `Plano de Estudo sobre ${character.name}`,
        tasks: character.studyPlan,
        createdAt: new Date() as any, // Mock timestamp
    }
}

export default function CharacterProfilePage({ params }: { params: { characterId: string } }) {
  const character = bibleCharacters.find((c) => c.id === params.characterId);

  if (!character) {
    notFound();
    return null;
  }
  
  const planData = characterToPlan(character);

  return (
    <div className="container mx-auto max-w-4xl py-8 px-4">
       <Button variant="ghost" asChild className="mb-6">
            <Link href="/characters">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Voltar para Personagens
            </Link>
        </Button>

      <Card className="overflow-hidden">
        <div className="relative w-full h-64 md:h-80 bg-muted">
            <Image
                src={character.imageSrc}
                alt={`Imagem de ${character.name}`}
                fill
                className="object-cover"
                priority
                data-ai-hint={character.imageHint}
            />
             <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
        </div>
        <CardHeader className="relative -mt-16 z-10">
            <CardTitle className="text-4xl font-extrabold tracking-tight text-white [text-shadow:0_2px_4px_rgba(0,0,0,0.5)]">{character.name}</CardTitle>
        </CardHeader>
        <CardContent className="pt-2">
            <p className="text-lg text-muted-foreground leading-relaxed">{character.summary}</p>
        </CardContent>
      </Card>
      
      <div className="mt-8">
        <PlanDetailClient planData={planData} />
      </div>
    </div>
  );
}
