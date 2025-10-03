

"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Skeleton } from '@/components/ui/skeleton';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import type { WisdomPearl as WisdomPearlType } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Scale } from 'lucide-react';
import { parseVerseReference } from '@/lib/bible-verse-parser';

// Static data to simulate API response, ensuring the component always has data to display.
const predefinedPearls: WisdomPearlType[] = [
    { id: '1', text: 'A negociação é a arte de deixar o outro lado ter a sua maneira.', reference: 'Anônimo', bookAbbrev: '', chapter: 0 },
    { id: '2', text: 'Você não consegue o que merece, você consegue o que negocia.', reference: 'Chester L. Karrass', bookAbbrev: '', chapter: 0 },
    { id: '3', text: 'O mais importante na comunicação é ouvir o que não foi dito.', reference: 'Peter Drucker', bookAbbrev: '', chapter: 0 },
    { id: '4', text: 'Se você entrar em uma negociação pensando que o outro lado é estúpido, você que sairá parecendo estúpido.', reference: 'Anônimo', bookAbbrev: '', chapter: 0 },
];

export function WisdomPearl() {
  const [pearl, setPearl] = useState<WisdomPearlType | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const randomPearl = predefinedPearls[Math.floor(Math.random() * predefinedPearls.length)];
    setTimeout(() => {
        setPearl(randomPearl);
        setIsLoading(false);
    }, 500);
  }, []);

  if (isLoading) {
    return <Skeleton className="h-4 w-72" />;
  }
  
  if (!pearl) {
    return null;
  }

  const bibleLink = '/home'; // Link genérico, já que não é um versículo

  return (
    <div className={cn(
        "hidden lg:flex items-center justify-center transition-opacity duration-500",
        !isLoading ? "opacity-100" : "opacity-0"
    )}>
      <TooltipProvider delayDuration={200}>
        <Tooltip>
          <TooltipTrigger asChild>
            <Link 
              href={bibleLink} 
              className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors duration-300"
            >
              <Scale className="h-4 w-4 text-primary/70" />
              <span className="italic">"{pearl.text}"</span>
            </Link>
          </TooltipTrigger>
          <TooltipContent>
            <p>{pearl.reference}</p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    </div>
  );
}
