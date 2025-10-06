"use client";

import { useEffect, useState, useRef, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { db } from '@/lib/firebase';
import { doc, onSnapshot, collection, query, orderBy, addDoc, updateDoc, arrayUnion, arrayRemove, serverTimestamp, getDoc, increment, writeBatch } from 'firebase/firestore';
import type { Congregation, Post, Comment, TextContent, ImageContent, BackgroundTextContent, VideoContent, CongregationMember } from '@/lib/types';
import Link from 'next/link';

import { ArrowLeft, Loader2, Send, MessageCircle, UserPlus, Copy, Check, Settings } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { CreatePostForm } from '@/components/community/CreatePostForm';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { PostCard } from '@/components/community/PostCard';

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
        <Skeleton className="h-32 w-full" />
      </div>
    </div>
  );
}


export default function CongregationPage() {
  const { user, userProfile } = useAuth();
  const router = useRouter();
  const params = useParams();
  const { toast } = useToast();
  const congregationId = params.congregationId as string;

  const [congregation, setCongregation] = useState<Congregation | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);

  useEffect(() => {
    if (!user || !congregationId) return;

    // Acesso negado
    if (userProfile && (userProfile.congregationId !== congregationId || userProfile.congregationStatus === 'PENDING')) {
        router.push('/community');
        return;
    }
    
    // Listener da congregação
    const congRef = doc(db, 'congregations', congregationId);
    const unsubCongregation = onSnapshot(congRef, (docSnap) => {
      if (docSnap.exists()) {
        setCongregation({ id: docSnap.id, ...docSnap.data() } as Congregation);
      } else {
        router.push('/community');
      }
    });

    // Listener dos posts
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
    if (!user) return;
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
                <Button variant="outline" size="icon" className="h-9 w-9" onClick={() => router.push('/community')}>
                    <ArrowLeft className="h-5 w-5" />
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
                        <Link href={`/community/manage/${congregation.id}`}><Settings className="h-4 w-4"/></Link>
                    </Button>
                )}
            </div>
        </div>
      </header>

      <main className="container mx-auto max-w-2xl py-4 space-y-4">
        {user && <CreatePostForm user={user} congregationId={congregationId} />}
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
