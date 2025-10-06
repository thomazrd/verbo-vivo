

"use client";

import { useState, useEffect, useRef, useCallback } from 'react';
import axios from 'axios';
import type { BibleBook, BibleChapter, BibleVersion } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { ArrowLeft, ArrowRight, Sparkles, Loader2, Expand, Shrink, Menu, Volume2, Pause, Play, StopCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { generateChapterSummary } from '@/ai/flows/chapter-summary-generation';
import { narrateChapter } from '@/ai/flows/bible-narration-flow';
import { SummaryDisplay } from './SummaryDisplay';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/hooks/use-auth';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { useFocusMode } from '@/contexts/focus-mode-context';
import { useWindowSize } from '@/hooks/use-window-size';
import { SelectionPopover } from './SelectionPopover';
import { cn } from '@/lib/utils';
import { Sheet, SheetTrigger, SheetContent } from '../ui/sheet';
import { BookSelector } from './BookSelector';
import { ChapterGrid } from './ChapterGrid';
import { useAiCreditManager } from '@/hooks/use-ai-credit-manager';
import { OutOfCreditsModal } from '@/components/common/OutOfCreditsModal';

interface VerseDisplayProps {
  version: BibleVersion;
  book: BibleBook;
  chapter: number;
  highlightStartVerse?: number;
  highlightEndVerse?: number;
  onNextChapter: () => void;
  onPrevChapter: () => void;
  onBackToChapters: () => void;
  onToggleFullscreen: () => void;
}

const ABIBLIA_API_URL = 'https://www.abibliadigital.com.br/api';

export function VerseDisplay({ 
  version, 
  book, 
  chapter,
  highlightStartVerse,
  highlightEndVerse, 
  onNextChapter, 
  onPrevChapter, 
  onBackToChapters, 
  onToggleFullscreen
}: VerseDisplayProps) {
  const [chapterData, setChapterData] = useState<BibleChapter | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [summary, setSummary] = useState<string | null>(null);
  const [isSummaryLoading, setIsSummaryLoading] = useState(false);
  const [summaryError, setSummaryError] = useState<string | null>(null);
  
  const [narrationAudio, setNarrationAudio] = useState<HTMLAudioElement | null>(null);
  const [isNarrating, setIsNarrating] = useState(false);
  const [isNarrationLoading, setIsNarrationLoading] = useState(false);

  const { toast } = useToast();
  const { i18n } = useTranslation();
  const { userProfile } = useAuth();
  const { isFocusMode } = useFocusMode();
  const { width } = useWindowSize();
  const isDesktop = width >= 768;
  const { withCreditCheck, isCreditModalOpen, closeCreditModal } = useAiCreditManager();

  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Cleanup audio on component unmount or when chapter changes
    return () => {
      if (narrationAudio) {
        narrationAudio.pause();
        setNarrationAudio(null);
        setIsNarrating(false);
      }
    };
  }, [narrationAudio, book, chapter]);

  useEffect(() => {
    setSummary(null);
    setSummaryError(null);
    setIsSummaryLoading(false);
    
    const fetchChapter = async () => {
      setLoading(true);
      setError(null);
      setChapterData(null);
      try {
        const response = await axios.get(`${ABIBLIA_API_URL}/verses/${version.id}/${book.abbrev.pt}/${chapter}`, {
            headers: { Authorization: `Bearer ${process.env.NEXT_PUBLIC_ABIBLIA_API_TOKEN}` },
        });
        setChapterData(response.data);
      } catch (err) {
        console.error("Erro ao buscar capítulo:", err);
        setError("Não foi possível carregar o capítulo. Tente novamente mais tarde.");
         toast({
            variant: "destructive",
            title: "Erro de API",
            description: "Não foi possível carregar o conteúdo do capítulo."
        });
      } finally {
        setLoading(false);
      }
    };

    if (book && chapter) {
      fetchChapter();
    }
  }, [book, chapter, version, toast]);

  useEffect(() => {
    if (chapterData && highlightStartVerse) {
      const verseElement = contentRef.current?.querySelector(`[data-verse-number='${highlightStartVerse}']`);
      if (verseElement) {
        // Use a timeout to ensure the DOM has updated
        setTimeout(() => {
          verseElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 100);
      }
    }
  }, [chapterData, highlightStartVerse]);


  const handleGenerateSummary = async () => {
    if (!chapterData) return;

    setIsSummaryLoading(true);
    setSummaryError(null);

    const chapterText = chapterData.verses.map(v => v.text).join(' ');

    try {
        const langCode = i18n.language.split('-')[0];
        const executeSummary = await withCreditCheck(generateChapterSummary);
        const result = await executeSummary({ 
            model: userProfile?.preferredModel,
            chapterText,
            language: langCode,
        });

        if(result) {
            setSummary(result.summary);
        }
    } catch (error: any) {
        console.error("Error generating summary:", error);
        setSummaryError("Não foi possível gerar a explicação.");
        toast({
            variant: "destructive",
            title: "Erro de IA",
            description: error.message || "Não foi possível gerar a explicação neste momento. Tente novamente."
        });
    } finally {
        setIsSummaryLoading(false);
    }
  }

  const handleNarration = async () => {
    if (isNarrating && narrationAudio) {
      narrationAudio.pause();
      setIsNarrating(false);
      return;
    }
    if (narrationAudio) {
      narrationAudio.play();
      setIsNarrating(true);
      return;
    }

    if (!chapterData) return;
    setIsNarrationLoading(true);

    const chapterText = chapterData.verses.map(v => `${v.number}. ${v.text}`).join('\\n');
    try {
      const executeNarration = await withCreditCheck(narrateChapter);
      const result = await executeNarration({
        model: userProfile?.preferredModel,
        language: userProfile?.preferredLanguage || i18n.language,
        textToNarrate: chapterText,
      });

      if (result) {
        const audio = new Audio(result.audioDataUri);
        setNarrationAudio(audio);
        audio.play();
        setIsNarrating(true);
        audio.onended = () => setIsNarrating(false);
      }

    } catch (error: any) {
      console.error("Error generating narration:", error);
      toast({ variant: 'destructive', title: 'Erro de Narração', description: 'Não foi possível gerar o áudio.' });
    } finally {
      setIsNarrationLoading(false);
    }
  };

  const hasPrevChapter = chapter > 1;
  const hasNextChapter = chapter < book.chapters;

  if (loading) {
    return (
        <div className="p-8 space-y-4">
            <Skeleton className="h-8 w-1/3" />
            <Skeleton className="h-5 w-1/4 mb-6" />
            <div className="pt-4 space-y-3">
                <Skeleton className="h-5 w-full" />
                <Skeleton className="h-5 w-full" />
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-5 w-full" />
            </div>
        </div>
    );
  }

  if (error) {
    return <p className="text-destructive p-8">{error}</p>;
  }

  if (!chapterData) {
    return null;
  }

  return (
    <>
    <OutOfCreditsModal isOpen={isCreditModalOpen} onClose={closeCreditModal} />
    <div className={cn("p-4 sm:p-6 md:p-8", isFocusMode && "bg-[#fdfdf5]")}>
        <header className="mb-8">
            <div className="flex items-center justify-between gap-4">
                {(!isDesktop || isFocusMode) && (
                     <Button variant="outline" size="icon" className="h-9 w-9 shrink-0" onClick={onBackToChapters}>
                        <ArrowLeft className="h-4 w-4" />
                        <span className="sr-only">Voltar para capítulos</span>
                    </Button>
                )}
                <div className="flex-1 min-w-0">
                    <h1 className="text-3xl md:text-4xl font-bold tracking-tight truncate">{chapterData.book.name} {chapterData.chapter.number}</h1>
                    <p className="text-lg text-muted-foreground mt-1">{chapterData.book.testament === 'VT' ? 'Antigo Testamento' : 'Novo Testamento'}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                    <Button variant="outline" size="sm" onClick={handleNarration} disabled={isNarrationLoading}>
                        {isNarrationLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : (isNarrating ? <Pause className="mr-2 h-4 w-4" /> : <Play className="mr-2 h-4 w-4" />)}
                        {isNarrating ? 'Pausar' : 'Ouvir'}
                    </Button>
                    {!summary && (
                        <Button variant="outline" size="sm" onClick={handleGenerateSummary} disabled={isSummaryLoading}>
                            {isSummaryLoading ? (
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            ) : (
                                <Sparkles className="mr-2 h-4 w-4" />
                            )}
                            Explicar
                        </Button>
                    )}
                     {isDesktop && (
                        <TooltipProvider>
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <Button variant="outline" size="icon" onClick={onToggleFullscreen} className="h-9 w-9">
                                        {isFocusMode ? <Shrink className="h-4 w-4" /> : <Expand className="h-4 w-4" />}
                                    </Button>
                                </TooltipTrigger>
                                <TooltipContent>
                                    <p>{isFocusMode ? "Sair da Tela Cheia" : "Modo Foco"}</p>
                                </TooltipContent>
                            </Tooltip>
                        </TooltipProvider>
                    )}
                </div>
            </div>
        </header>

        <SummaryDisplay 
            summary={summary}
            isLoading={isSummaryLoading}
            onHide={() => setSummary(null)}
        />
        
        <SelectionPopover containerRef={contentRef}>
            <div ref={contentRef} className="prose-bible max-w-none">
                {chapterData.verses.map(verse => {
                  const isHighlighted = highlightStartVerse !== undefined && 
                                        verse.number >= highlightStartVerse &&
                                        (highlightEndVerse === undefined || verse.number <= highlightEndVerse);
                  
                  return (
                    <span 
                      key={verse.number} 
                      data-verse-number={verse.number}
                      className={cn(
                        "transition-colors duration-300 rounded-md -mx-2 px-2",
                        isHighlighted && "bg-blue-500/10"
                    )}>
                      <sup>{verse.number}</sup>
                      <span>{verse.text}</span>
                    </span>
                  )
                })}
            </div>
        </SelectionPopover>
        
        <footer className="mt-12 flex justify-between border-t pt-6">
            <Button variant="outline" onClick={onPrevChapter} disabled={!hasPrevChapter}>
                <ArrowLeft className="mr-2 h-4 w-4" />
                Anterior
            </Button>
            <Button variant="outline" onClick={onNextChapter} disabled={!hasNextChapter}>
                Próximo
                <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
      </footer>
    </div>
    </>
  );
}
