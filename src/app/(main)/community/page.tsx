
"use client";

import { useEffect, useState, useRef, useCallback, Suspense } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { db } from '@/lib/firebase';
import { doc, onSnapshot, collection, query, orderBy, addDoc, updateDoc, arrayUnion, arrayRemove, serverTimestamp, getDoc, increment, writeBatch } from 'firebase/firestore';
import type { Congregation, Post, Comment, TextContent, ImageContent, BackgroundTextContent, VideoContent, CongregationMember } from '@/lib/types';
import Link from 'next/link';
import { Loader2, Users, Plus, LogIn, ChevronRight, Church, XCircle, ArrowLeft, Send, MessageCircle, UserPlus, Copy, Check, Settings } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { CreatePostForm } from '@/components/community/CreatePostForm';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { PostCard } from '@/components/community/PostCard';
import { Card, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { TooltipProvider, Tooltip, TooltipTrigger, TooltipContent } from '@/components/ui/tooltip';
import { useTranslation } from 'react-i18next';
import { getFunctions, httpsCallable } from 'firebase/functions';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";


function CommunitySkeleton() {
  return (
    <div className="p-4 animate-pulse">
      <div className="flex justify-between items-center mb-4">
          <Skeleton className="h-10 w-48" />
          <Skeleton className="h-10 w-10 rounded-full" />
      </div>
      <div className="space-y-4">
        <Skeleton className="h-28 w-full" />
        <Skeleton className="h-48 w-full" />
      </div>
    </div>
  );
}

function CongregationDetail() {
  const { user, userProfile } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const congregationId = searchParams.get('congregationId');

  const [congregation, setCongregation] = useState<Congregation | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);

  useEffect(() => {
    if (!user || !congregationId) {
        setLoading(false);
        return;
    };

    if (userProfile && (userProfile.congregationId !== congregationId || userProfile.congregationStatus === 'PENDING')) {
        router.push('/community');
        return;
    }
    
    const congRef = doc(db, 'congregations', congregationId);
    const unsubCongregation = onSnapshot(congRef, (docSnap) => {
      if (docSnap.exists()) {
        setCongregation({ id: docSnap.id, ...docSnap.data() } as Congregation);
      } else {
        router.push('/community');
      }
    });

    const postsQuery = query(collection(db, 'congregations', congregationId, 'posts'), orderBy('createdAt', 'desc'));
    const unsubPosts = onSnapshot(postsQuery, (snapshot) => {
      const allPosts: Post[] = [];
      snapshot.forEach(doc => {
        allPosts.push({ id: doc.id, ...doc.data() } as Post);
      });
      setPosts(allPosts);
      setLoading(false);
    }, (error) => {
        console.error("Error fetching posts:", error);
        setLoading(false);
    });

    return () => {
      unsubCongregation();
      unsubPosts();
    };
  }, [congregationId, user, userProfile, router]);
  
  const handleLike = useCallback(async (postId: string, hasLiked: boolean) => {
    if (!user || !congregationId) return;
    const postRef = doc(db, 'congregations', congregationId, 'posts', postId);
    try {
        await updateDoc(postRef, {
            likeCount: increment(hasLiked ? -1 : 1),
            likes: hasLiked ? arrayRemove(user.uid) : arrayUnion(user.uid)
        });
    } catch(e) {
        console.error("Error liking post", e);
        toast({variant: 'destructive', title: 'Erro', description: 'Não foi possível registrar sua curtida.'});
    }
  }, [user, congregationId, toast]);

  if (loading) {
    return <CommunitySkeleton />;
  }

  if (!congregation) {
    return <div className="text-center p-8">Congregação não encontrada ou acesso negado.</div>
  }
  
  const canManage = userProfile?.congregationStatus === 'ADMIN';

  return (
    <>
      <header className="sticky top-0 z-10 bg-background/80 backdrop-blur-sm border-b">
        <div className="container mx-auto max-w-2xl flex items-center justify-between p-4">
            <div className="flex items-center gap-4">
                <Button variant="outline" size="icon" className="h-9 w-9" asChild>
                    <Link href="/community"><ArrowLeft className="h-5 w-5" /></Link>
                </Button>
                <div>
                    <h1 className="text-xl font-bold truncate">{congregation.name}</h1>
                </div>
            </div>
            <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" onClick={() => setIsInviteModalOpen(true)}>
                    <UserPlus className="mr-2 h-4 w-4" /> Convidar
                </Button>
                 {canManage && (
                    <Button variant="secondary" size="icon" asChild>
                        <Link href={`/community/manage?congregationId=${congregation.id}`}><Settings className="h-4 w-4"/></Link>
                    </Button>
                )}
            </div>
        </div>
      </header>

      <main className="container mx-auto max-w-2xl py-4 space-y-4">
        {user && congregationId && <CreatePostForm user={user} congregationId={congregationId} />}
        {posts.map(post => <PostCard key={post.id} post={post} congregationId={congregationId} onLike={handleLike} />)}
         {posts.length === 0 && (
            <div className="text-center py-16 text-muted-foreground">
                <MessageCircle className="h-12 w-12 mx-auto" />
                <p className="mt-4">Nenhuma publicação ainda. Seja o primeiro!</p>
            </div>
        )}
      </main>

       <Dialog open={isInviteModalOpen} onOpenChange={setIsInviteModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Convidar Membros</DialogTitle>
            <DialogDescription>
              Compartilhe este código com pessoas da sua igreja para que elas possam solicitar a entrada na comunidade.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <Label htmlFor="invite-code">Código de Convite</Label>
            <div className="flex items-center gap-2 mt-1">
                <Input id="invite-code" value={congregation.inviteCode} readOnly className="font-mono text-lg tracking-widest" />
                <Button size="icon" onClick={() => { navigator.clipboard.writeText(congregation.inviteCode); toast({title: "Código Copiado!"}) }}>
                    <Copy className="h-4 w-4"/>
                </Button>
            </div>
          </div>
          <DialogFooter>
             <Button onClick={() => setIsInviteModalOpen(false)}>Fechar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}


function CommunityListPage() {
  const { user, userProfile } = useAuth();
  const { toast } = useToast();
  const { t } = useTranslation();
  const [congregation, setCongregation] = useState<Congregation | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [newCongregationName, setNewCongregationName] = useState("");
  const [newCongregationCity, setNewCongregationCity] = useState("");
  const [newCongregationPastor, setNewCongregationPastor] = useState("");
  const [isCreating, setIsCreating] = useState(false);

  const [isJoinDialogOpen, setIsJoinDialogOpen] = useState(false);
  const [inviteCode, setInviteCode] = useState("");
  const [isJoining, setIsJoining] = useState(false);
  
  useEffect(() => {
    if (!user) {
      setIsLoading(false);
      return;
    }

    const userDocRef = doc(db, 'users', user.uid);
    const unsubscribeUser = onSnapshot(userDocRef, (docSnap) => {
      if (docSnap.exists()) {
        const profile = docSnap.data() as UserProfile;
        if (profile.congregationId) {
            const congRef = doc(db, 'congregations', profile.congregationId);
            const unsubscribeCong = onSnapshot(congRef, (congDoc) => {
                if (congDoc.exists()) {
                    setCongregation({ id: congDoc.id, ...congDoc.data()} as Congregation);
                } else {
                    setCongregation(null);
                }
                setIsLoading(false);
            });
            return () => unsubscribeCong();
        } else {
            setCongregation(null);
            setIsLoading(false);
        }
      } else {
        setIsLoading(false);
      }
    });

    return () => unsubscribeUser();
  }, [user]);

   const handleCreateCongregation = async () => {
    if (!user || !newCongregationName.trim() || userProfile?.congregationId) return;
    setIsCreating(true);
    
    try {
        const functions = getFunctions();
        const createCongregation = httpsCallable(functions, 'createCongregation');
        await createCongregation({
            uid: user.uid,
            name: newCongregationName,
            city: newCongregationCity,
            pastorName: newCongregationPastor,
        });

        toast({ title: t('toast_success'), description: t('toast_congregation_created') });
        setNewCongregationName("");
        setNewCongregationCity("");
        setNewCongregationPastor("");
        setIsCreateDialogOpen(false);

    } catch (error: any) {
      console.error("Error creating congregation:", error);
      toast({ variant: "destructive", title: t('toast_error'), description: error.message || t('toast_congregation_create_error') });
    } finally {
      setIsCreating(false);
    }
  };
  
  const handleJoinCongregation = async () => {
      if (!user || !inviteCode.trim() || userProfile?.congregationId) return;
      setIsJoining(true);
      
      try {
        const functions = getFunctions();
        const requestToJoin = httpsCallable(functions, 'requestToJoinCongregation');
        const result = await requestToJoin({ uid: user.uid, inviteCode: inviteCode.trim().toUpperCase() });
        const data = result.data as { success: boolean, message: string, congregationName?: string };

        if(data.success) {
            toast({ title: t('toast_request_sent'), description: t('toast_join_request_sent', { name: data.congregationName }) });
            setInviteCode("");
            setIsJoinDialogOpen(false);
        } else {
             toast({ variant: "destructive", title: t('toast_error'), description: data.message });
        }

      } catch (error: any) {
          console.error("Error joining congregation:", error);
          toast({ variant: "destructive", title: t('toast_error'), description: error.message || t('toast_join_request_error') });
      } finally {
          setIsJoining(false);
      }
  }

  const handleCancelRequest = async () => {
    if (!user || !userProfile?.congregationId) return;
    setIsProcessing(true);
    
    const batch = writeBatch(db);
    const memberRef = doc(db, 'congregations', userProfile.congregationId, 'members', user.uid);
    const userRef = doc(db, 'users', user.uid);

    batch.delete(memberRef);
    batch.update(userRef, {
      congregationId: null,
      congregationStatus: 'NONE'
    });

    try {
      await batch.commit();
      toast({ title: "Solicitação cancelada", description: "Você não está mais na fila de espera para esta congregação." });
    } catch (error) {
      console.error("Error cancelling request:", error);
      toast({ variant: "destructive", title: "Erro", description: "Não foi possível cancelar a solicitação." });
    } finally {
      setIsProcessing(false);
    }
  }

  const userHasCongregation = !!userProfile?.congregationId;

  if (isLoading) {
    return (
      <div className="container mx-auto max-w-4xl py-8 px-4 space-y-4">
        <Skeleton className="h-12 w-1/2" />
        <Skeleton className="h-20 w-full rounded-lg" />
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-4xl py-8 px-4">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{t('nav_community')}</h1>
          <p className="mt-1 text-muted-foreground">
            {t('community_subtitle')}
          </p>
        </div>
         <TooltipProvider>
            <div className="flex gap-2">
                 <Tooltip>
                    <TooltipTrigger asChild>
                        <div tabIndex={0}>
                            <Dialog open={isJoinDialogOpen} onOpenChange={setIsJoinDialogOpen}>
                                <DialogTrigger asChild>
                                    <Button variant="outline" disabled={userHasCongregation}>
                                        <LogIn className="mr-2 h-4 w-4" /> {t('join_button')}
                                    </Button>
                                </DialogTrigger>
                                <DialogContent>
                                    <DialogHeader>
                                        <DialogTitle>{t('join_congregation_title')}</DialogTitle>
                                        <DialogDescription>{t('join_congregation_desc')}</DialogDescription>
                                    </DialogHeader>
                                    <div className="grid gap-4 py-4">
                                        <Label htmlFor="invite-code">{t('invite_code_label')}</Label>
                                        <Input id="invite-code" value={inviteCode} onChange={(e) => setInviteCode(e.target.value.toUpperCase())} className="font-mono tracking-widest" placeholder="ABCXYZ" />
                                    </div>
                                    <DialogFooter>
                                        <Button onClick={handleJoinCongregation} disabled={isJoining || !inviteCode.trim()}>
                                        {isJoining && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                        {t('request_join_button')}
                                        </Button>
                                    </DialogFooter>
                                </DialogContent>
                            </Dialog>
                        </div>
                    </TooltipTrigger>
                    {userHasCongregation && <TooltipContent><p>{t('community_tooltip_leave_to_join')}</p></TooltipContent>}
                 </Tooltip>
                
                 <Tooltip>
                    <TooltipTrigger asChild>
                        <div tabIndex={0}>
                            <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
                                <DialogTrigger asChild>
                                    <Button disabled={userHasCongregation}><Plus className="mr-2 h-4 w-4" /> {t('create_button')}</Button>
                                </DialogTrigger>
                                <DialogContent>
                                    <DialogHeader>
                                        <DialogTitle>{t('create_congregation_title')}</DialogTitle>
                                        <DialogDescription>{t('create_congregation_desc')}</DialogDescription>
                                    </DialogHeader>
                                    <div className="grid gap-4 py-4">
                                        <div className="space-y-2">
                                            <Label htmlFor="cong-name">{t('church_name_label')}</Label>
                                            <Input id="cong-name" value={newCongregationName} onChange={(e) => setNewCongregationName(e.target.value)} placeholder={t('church_name_placeholder')} />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="cong-city">{t('city_label')}</Label>
                                            <Input id="cong-city" value={newCongregationCity} onChange={(e) => setNewCongregationCity(e.target.value)} placeholder={t('city_placeholder')} />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="cong-pastor">{t('pastor_name_label')}</Label>
                                            <Input id="cong-pastor" value={newCongregationPastor} onChange={(e) => setNewCongregationPastor(e.target.value)} placeholder={t('pastor_name_placeholder')} />
                                        </div>
                                    </div>
                                    <DialogFooter>
                                        <Button onClick={handleCreateCongregation} disabled={isCreating || !newCongregationName.trim()}>
                                        {isCreating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                        {t('create_congregation_button')}
                                        </Button>
                                    </DialogFooter>
                                </DialogContent>
                            </Dialog>
                        </div>
                    </TooltipTrigger>
                     {userHasCongregation && <TooltipContent><p>{t('community_tooltip_leave_to_create')}</p></TooltipContent>}
                </Tooltip>
            </div>
        </TooltipProvider>
      </div>

      <div className="mt-8 space-y-4">
        {!congregation && userProfile?.congregationStatus !== 'PENDING' && (
          <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-muted-foreground/30 bg-muted/50 p-12 text-center">
            <Users className="h-12 w-12 text-muted-foreground" />
            <h3 className="mt-4 text-xl font-semibold">{t('no_congregation_title')}</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              {t('no_congregation_desc')}
            </p>
          </div>
        )}
        
        {userProfile?.congregationStatus === 'PENDING' && congregation && (
             <Card>
                <CardHeader>
                    <CardTitle className="text-center">{t('pending_request_title')}</CardTitle>
                    <CardDescription className="text-center">
                        {t('pending_request_desc', { name: congregation.name })}
                    </CardDescription>
                </CardHeader>
                <CardFooter className="flex justify-center">
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="destructive" disabled={isProcessing}>
                          {isProcessing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <XCircle className="mr-2 h-4 w-4" />}
                          Cancelar Solicitação
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Cancelar Solicitação?</AlertDialogTitle>
                        <AlertDialogDescription>
                          Você tem certeza que deseja cancelar sua solicitação para entrar na comunidade "{congregation.name}"? Esta ação não pode ser desfeita.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Voltar</AlertDialogCancel>
                        <AlertDialogAction onClick={handleCancelRequest} className="bg-destructive hover:bg-destructive/90">
                          Sim, cancelar
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </CardFooter>
             </Card>
        )}

        {congregation && userProfile?.congregationStatus !== 'PENDING' && (
            <Link href={`/community?congregationId=${congregation.id}`} className="block">
                <Card className="transition-all hover:shadow-md hover:border-primary/50">
                    <div className="flex items-center justify-between p-4 sm:p-6">
                        <div className="flex items-center gap-4">
                            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                            <Church className="h-6 w-6 text-primary" />
                            </div>
                            <div>
                            <CardTitle className="text-lg font-semibold">{congregation.name}</CardTitle>
                            <CardDescription>{t('member_count', { count: congregation.memberCount })}</CardDescription>
                            </div>
                        </div>
                        <ChevronRight className="h-5 w-5 text-muted-foreground" />
                    </div>
                </Card>
            </Link>
        )}
        </div>
    </div>
  );
}

function CommunityPageContent() {
    const searchParams = useSearchParams();
    const congregationId = searchParams.get('congregationId');

    if (congregationId) {
        return <CongregationDetail />;
    }
    return <CommunityListPage />;
}


export default function CommunityPage() {
    return (
        <Suspense fallback={<div className="flex h-full items-center justify-center"><Loader2 className="h-8 w-8 animate-spin"/></div>}>
            <CommunityPageContent />
        </Suspense>
    )
}
