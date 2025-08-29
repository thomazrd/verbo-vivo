
"use client";

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useAuth } from '@/hooks/use-auth';
import { useToast } from '@/hooks/use-toast';
import { generatePrerequisites, explainPrerequisite } from '@/ai/flows/news-analyzer-flow';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormMessage } from '@/components/ui/form';
import { Skeleton } from '@/components/ui/skeleton';
import { Checkbox } from '@/components/ui/checkbox';
import { Loader2, Wand2, Newspaper, Sparkles, BookOpen } from 'lucide-react';

const urlSchema = z.object({
  url: z.string().url({ message: "Por favor, insira uma URL válida." }),
});

type Prerequisite = {
  id: string;
  text: string;
  explanation?: string;
  isLoading?: boolean;
};

export default function NewsAnalyzerPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [urlToLoad, setUrlToLoad] = useState<string | null>(null);
  const [prerequisites, setPrerequisites] = useState<Prerequisite[]>([]);
  const [articleText, setArticleText] = useState<string | null>(null);

  const form = useForm<z.infer<typeof urlSchema>>({
    resolver: zodResolver(urlSchema),
    defaultValues: { url: "" },
  });

  const handleAnalyze = async (values: z.infer<typeof urlSchema>) => {
    setIsLoading(true);
    setPrerequisites([]);
    setUrlToLoad(values.url);
    
    // NOTE: This uses an external proxy to bypass CORS issues.
    // This is NOT a production-ready solution.
    const proxyUrl = `https://api.allorigins.win/get?url=${encodeURIComponent(values.url)}`;
    
    try {
      const response = await fetch(proxyUrl);
      const data = await response.json();
      
      const parser = new DOMParser();
      const doc = parser.parseFromString(data.contents, 'text/html');
      const textContent = doc.body.textContent || "";
      setArticleText(textContent);

      const result = await generatePrerequisites({ articleText: textContent });
      setPrerequisites(result.prerequisites.map((p, index) => ({ id: `p-${index}`, text: p })));

    } catch (error) {
      console.error("Error fetching or analyzing URL:", error);
      toast({ variant: 'destructive', title: 'Erro', description: 'Não foi possível buscar ou analisar o conteúdo da URL.' });
      setUrlToLoad(null);
    } finally {
      setIsLoading(false);
    }
  };

  const handleExplain = async (index: number) => {
    const item = prerequisites[index];
    if (!item || !articleText) return;

    setPrerequisites(prev => prev.map((p, i) => i === index ? { ...p, isLoading: true } : p));

    try {
      const result = await explainPrerequisite({ prerequisite: item.text, articleText });
      setPrerequisites(prev => prev.map((p, i) => i === index ? { ...p, explanation: result.explanation, isLoading: false } : p));
    } catch (error) {
        console.error("Error explaining prerequisite:", error);
        toast({ variant: 'destructive', title: 'Erro de IA', description: 'Não foi possível gerar a explicação.' });
        setPrerequisites(prev => prev.map((p, i) => i === index ? { ...p, isLoading: false } : p));
    }
  };


  return (
    <div className="container mx-auto max-w-7xl py-8 px-4 h-full">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Analisador de Contexto</h1>
        <p className="mt-1 text-muted-foreground">
          Cole o link de uma notícia para a IA extrair os conhecimentos prévios necessários para entendê-la.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        {/* Coluna da Esquerda: Input e Análise */}
        <div className="space-y-6">
          <Card>
            <CardContent className="p-4">
              <Form {...form}>
                <form onSubmit={form.handleSubmit(handleAnalyze)} className="flex items-start gap-2">
                  <FormField
                    control={form.control}
                    name="url"
                    render={({ field }) => (
                      <FormItem className="flex-1">
                        <FormControl>
                          <Input placeholder="https://www.exemplo.com/noticia..." {...field} />
                        </FormControl>
                        <FormMessage className="mt-1" />
                      </FormItem>
                    )}
                  />
                  <Button type="submit" disabled={isLoading}>
                    {isLoading ? <Loader2 className="animate-spin" /> : <Wand2 />}
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><BookOpen className="h-5 w-5 text-primary" /> Pré-requisitos para Entendimento</CardTitle>
              <CardDescription>A IA analisou o texto e listou os conceitos que você precisa conhecer.</CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="space-y-3">
                  <Skeleton className="h-10 w-full" />
                  <Skeleton className="h-10 w-full" />
                  <Skeleton className="h-10 w-full" />
                </div>
              ) : prerequisites.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">A análise aparecerá aqui.</div>
              ) : (
                <div className="space-y-3">
                  {prerequisites.map((item, index) => (
                    <div key={item.id} className="p-3 border rounded-lg bg-muted/30">
                        <div className="flex items-start gap-3">
                            <Checkbox id={item.id} className="mt-1" />
                            <label htmlFor={item.id} className="flex-1 text-sm font-medium">{item.text}</label>
                            <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => handleExplain(index)} disabled={item.isLoading}>
                                {item.isLoading ? <Loader2 className="h-4 w-4 animate-spin"/> : <Sparkles className="h-4 w-4 text-primary"/>}
                            </Button>
                        </div>
                        {item.explanation && (
                            <div className="mt-2 text-xs text-muted-foreground border-t pt-2 ml-7">
                                {item.explanation}
                            </div>
                        )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Coluna da Direita: Iframe */}
        <div className="lg:sticky top-24">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Newspaper className="h-5 w-5 text-primary" /> Visualização do Artigo</CardTitle>
            </CardHeader>
            <CardContent>
              {urlToLoad ? (
                <iframe
                  src={urlToLoad}
                  className="w-full h-[80vh] border rounded-md"
                  sandbox="allow-scripts allow-same-origin"
                  title="Conteúdo da Notícia"
                />
              ) : (
                <div className="w-full h-[80vh] border rounded-md bg-muted flex items-center justify-center">
                  <p className="text-muted-foreground">O conteúdo da URL aparecerá aqui.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
