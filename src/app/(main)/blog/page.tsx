"use client";

import { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSearchParams } from 'next/navigation';
import { db } from "@/lib/firebase";
import { collection, query, where, orderBy, onSnapshot, getDocs, limit } from "firebase/firestore";
import type { Article } from "@/lib/types";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Newspaper, ArrowRight, ArrowLeft } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { marked } from "marked";
import { notFound, useRouter } from 'next/navigation';


function ArticleDetail() {
    const searchParams = useSearchParams();
    const slug = searchParams.get('slug');
    const [article, setArticle] = useState<Article | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        if (!slug) return;
        setIsLoading(true);
        const q = query(
            collection(db, "articles"),
            where("slug", "==", slug),
            where("status", "==", "published"),
            limit(1)
        );

        const unsubscribe = onSnapshot(q, (querySnapshot) => {
            if (querySnapshot.empty) {
                setArticle(null);
            } else {
                const docData = querySnapshot.docs[0].data() as Article;
                setArticle({ id: querySnapshot.docs[0].id, ...docData });
            }
            setIsLoading(false);
        }, (error) => {
            console.error("Error fetching article:", error);
            setIsLoading(false);
        });

        return () => unsubscribe();
    }, [slug]);

    if (isLoading) {
        return (
             <div className="container mx-auto max-w-3xl py-8 px-4 animate-pulse">
                <Skeleton className="h-9 w-9 mb-6" />
                <Skeleton className="h-10 w-3/4 mb-4" />
                <Skeleton className="h-5 w-1/2 mb-8" />
                <Skeleton className="h-80 w-full rounded-lg mb-8" />
             </div>
        );
    }

    if (!article) {
        notFound();
        return null;
    }
    
    const htmlContent = marked.parse(article.content) as string;

    return (
        <div className="container mx-auto max-w-3xl py-8 px-4">
            <Button variant="ghost" asChild className="mb-6">
              <Link href="/blog">
                <ArrowLeft className="mr-2 h-4 w-4"/>
                Voltar para Artigos
              </Link>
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

function ArticleList() {
    const { userProfile } = useAuth();
    const [articles, setArticles] = useState<Article[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const canCreate = userProfile?.congregationStatus === 'ADMIN';

    useEffect(() => {
        const q = query(
        collection(db, "articles"),
        where("status", "==", "published"),
        orderBy("publishedAt", "desc")
        );

        const unsubscribe = onSnapshot(q, (snapshot) => {
        const fetchedArticles: Article[] = [];
        snapshot.forEach((doc) => {
            fetchedArticles.push({ id: doc.id, ...doc.data() } as Article);
        });
        setArticles(fetchedArticles);
        setIsLoading(false);
        });

        return () => unsubscribe();
    }, []);
    return (
         <div className="container mx-auto max-w-7xl py-8 px-4">
            <div className="flex items-center justify-between mb-8">
                <div>
                <h1 className="text-3xl font-bold tracking-tight">Artigos & Reflexões</h1>
                <p className="mt-1 text-muted-foreground">
                    Conteúdo inspirador para aprofundar sua jornada de fé.
                </p>
                </div>
                {canCreate && (
                <Button asChild>
                    <Link href="/blog/editor">
                    <Plus className="mr-2 h-4 w-4" />
                    Novo Artigo
                    </Link>
                </Button>
                )}
            </div>

            {isLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {Array.from({ length: 3 }).map((_, i) => (
                    <Card key={i} className="flex flex-col">
                    <Skeleton className="w-full aspect-video" />
                    <CardHeader>
                        <Skeleton className="h-6 w-3/4" />
                        <Skeleton className="h-4 w-1/2 mt-2" />
                    </CardHeader>
                    </Card>
                ))}
                </div>
            ) : articles.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-muted-foreground/30 bg-muted/50 p-12 text-center h-96">
                <Newspaper className="h-12 w-12 text-muted-foreground" />
                <h3 className="mt-4 text-xl font-semibold">Nenhum artigo publicado ainda</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                    Volte em breve para ler nossas reflexões.
                </p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {articles.map((article) => (
                    <Link href={`/blog?slug=${article.slug}`} key={article.id} className="group block">
                    <Card className="flex h-full flex-col overflow-hidden transition-all group-hover:shadow-md group-hover:border-primary/50">
                        <div className="relative w-full aspect-video bg-muted overflow-hidden">
                            {article.coverImageUrl ? (
                                <Image
                                    src={article.coverImageUrl}
                                    alt={article.title}
                                    fill
                                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                                />
                            ) : (
                                <div className="flex items-center justify-center h-full">
                                    <Newspaper className="h-16 w-16 text-muted-foreground" />
                                </div>
                            )}
                        </div>
                        <CardHeader>
                        <CardTitle className="line-clamp-2">{article.title}</CardTitle>
                        {article.publishedAt && (
                            <CardDescription>
                            Publicado em {format(article.publishedAt.toDate(), "dd/MM/yy")} por {article.authorName}
                            </CardDescription>
                        )}
                        </CardHeader>
                        <CardContent className="flex-grow">
                            {article.excerpt && (
                                <p className="text-sm text-muted-foreground line-clamp-3">
                                    {article.excerpt}
                                </p>
                            )}
                        </CardContent>
                        <CardFooter className="flex justify-end p-4 pt-0">
                            <div className="flex items-center text-sm font-semibold text-primary">
                                Ler Artigo
                                <ArrowRight className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-1" />
                            </div>
                        </CardFooter>
                    </Card>
                    </Link>
                ))}
                </div>
            )}
            </div>
    );
}

function BlogPageContent() {
    const searchParams = useSearchParams();
    const slug = searchParams.get('slug');

    if (slug) {
        return <ArticleDetail />;
    }

    return <ArticleList />;
}


export default function BlogPage() {
    return (
        <Suspense fallback={<div>Carregando...</div>}>
            <BlogPageContent />
        </Suspense>
    )
}
