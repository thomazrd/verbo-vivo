"use client";

import { useState, useEffect } from "react";
import { notFound, useRouter } from 'next/navigation';
import Image from "next/image";
import { db } from "@/lib/firebase";
import { collection, query, where, getDocs, limit } from "firebase/firestore";
import type { Article } from "@/lib/types";
import { Skeleton } from "@/components/ui/skeleton";
import { marked } from "marked";
import { format } from 'date-fns';
import { ptBR } from "date-fns/locale";
import { Calendar, User, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

function ArticleSkeleton() {
    return (
        <div className="container mx-auto max-w-3xl py-8 px-4 animate-pulse">
            <Skeleton className="h-9 w-9 mb-6" />
            <Skeleton className="h-10 w-3/4 mb-4" />
            <Skeleton className="h-5 w-1/2 mb-8" />
            <Skeleton className="h-80 w-full rounded-lg mb-8" />
            <div className="space-y-4">
                <Skeleton className="h-5 w-full" />
                <Skeleton className="h-5 w-full" />
                <Skeleton className="h-5 w-5/6" />
            </div>
        </div>
    );
}


export default function ArticlePage({ params }: { params: { slug: string } }) {
  const [article, setArticle] = useState<Article | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const fetchArticle = async () => {
      setIsLoading(true);
      const q = query(
        collection(db, "articles"),
        where("slug", "==", params.slug),
        where("status", "==", "published"),
        limit(1)
      );

      const querySnapshot = await getDocs(q);
      if (querySnapshot.empty) {
        setArticle(null);
      } else {
        const docData = querySnapshot.docs[0].data() as Article;
        setArticle({ id: querySnapshot.docs[0].id, ...docData });
      }
      setIsLoading(false);
    };

    fetchArticle();
  }, [params.slug]);

  if (isLoading) {
    return <ArticleSkeleton />;
  }

  if (!article) {
    notFound();
    return null;
  }
  
  const htmlContent = marked.parse(article.content) as string;

  return (
    <div className="container mx-auto max-w-3xl py-8 px-4">
        <Button variant="ghost" onClick={() => router.back()} className="mb-6">
            <ArrowLeft className="mr-2 h-4 w-4"/>
            Voltar para Artigos
        </Button>
      <article>
        <header className="mb-8">
          <h1 className="text-4xl font-extrabold tracking-tight lg:text-5xl mb-4">
            {article.title}
          </h1>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
             <div className="flex items-center gap-2">
                <User className="h-4 w-4" />
                <span>{article.authorName}</span>
             </div>
             {article.publishedAt && (
                <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    <time dateTime={article.publishedAt.toDate().toISOString()}>
                        {format(article.publishedAt.toDate(), "dd 'de' MMMM, yyyy", { locale: ptBR })}
                    </time>
                </div>
             )}
          </div>
        </header>

        {article.coverImageUrl && (
          <div className="relative w-full aspect-video rounded-lg overflow-hidden mb-8 shadow-lg">
            <Image
              src={article.coverImageUrl}
              alt={article.title}
              fill
              className="object-cover"
              priority
              data-ai-hint="article cover"
            />
          </div>
        )}
        
        <div 
            className="prose prose-lg dark:prose-invert max-w-none"
            dangerouslySetInnerHTML={{ __html: htmlContent }}
        />
      </article>
    </div>
  );
}
