
"use client";

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { Search, Loader2, ArrowRight, ArrowDown, Share2 } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

// --- Mock Data ---
type Node = {
    id: string;
    name: string;
    title: string;
    avatar: string;
    connections: string[];
}

const mockNetwork: Record<string, Node> = {
  'user': {
    id: 'user',
    name: 'Você',
    title: 'Negociador',
    avatar: 'https://placehold.co/100x100/34D399/FFFFFF/png?text=VC',
    connections: ['carlos'],
  },
  'carlos': {
    id: 'carlos',
    name: 'Carlos Santana',
    title: 'Angel Investor',
    avatar: 'https://placehold.co/100x100/FBBF24/FFFFFF/png?text=CS',
    connections: ['user', 'sofia'],
  },
  'sofia': {
    id: 'sofia',
    name: 'Sofia Vergara',
    title: 'VC Partner',
    avatar: 'https://placehold.co/100x100/60A5FA/FFFFFF/png?text=SV',
    connections: ['carlos', 'jeff'],
  },
   'jeff': {
    id: 'jeff',
    name: 'Jeff Bezos',
    title: 'CEO, Amazon',
    avatar: 'https://placehold.co/100x100/818CF8/FFFFFF/png?text=JB',
    connections: ['sofia', 'elon'],
  },
  'elon': {
    id: 'elon',
    name: 'Elon Musk',
    title: 'CEO, SpaceX & Tesla',
    avatar: 'https://placehold.co/100x100/A78BFA/FFFFFF/png?text=EM',
    connections: ['jeff'],
  },
};


const findPath = (startId: string, endId: string, network: Record<string, Node>): Node[] | null => {
    if (!network[startId] || !network[endId]) return null;
    if (startId === endId) return [network[startId]];
    
    let queue: { id: string, path: Node[] }[] = [{ id: startId, path: [network[startId]] }];
    const visited = new Set([startId]);

    while (queue.length > 0) {
        const { id, path } = queue.shift()!;
        
        for (const connectionId of network[id].connections) {
            if (!visited.has(connectionId)) {
                visited.add(connectionId);
                const newPath = [...path, network[connectionId]];
                if (connectionId === endId) {
                    return newPath;
                }
                queue.push({ id: connectionId, path: newPath });
            }
        }
    }
    return null;
}

function PathNode({ node, isFirst, isLast }: { node: Node, isFirst?: boolean, isLast?: boolean }) {
  return (
    <Card className="w-full sm:w-56 text-center shrink-0 bg-card/60 backdrop-blur-sm border-primary/20 hover:shadow-primary/10 hover:shadow-lg transition-shadow">
      <CardContent className="p-4">
        <Avatar className="w-24 h-24 border-4 border-background ring-2 ring-primary mx-auto">
            <AvatarImage src={node.avatar} alt={node.name} />
            <AvatarFallback className="text-2xl font-bold">{node.name.charAt(0)}</AvatarFallback>
        </Avatar>
        <p className="font-bold mt-3 text-lg text-foreground truncate">{node.name}</p>
        <p className="text-sm text-muted-foreground truncate">{node.title}</p>
         {isFirst && <Badge variant="secondary" className="mt-2">Você</Badge>}
         {isLast && <Badge variant="default" className="mt-2">Alvo</Badge>}
      </CardContent>
    </Card>
  );
}

function PathConnector() {
    return (
        <>
            {/* Mobile Vertical Connector */}
            <div className="md:hidden flex items-center justify-center my-2 h-16 w-full">
                <div className="w-px h-full border-r border-dashed border-border relative">
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-card p-1 rounded-full border">
                      <ArrowDown className="h-4 w-4 text-muted-foreground"/>
                    </div>
                </div>
            </div>
            {/* Desktop Horizontal Connector */}
            <div className="hidden md:flex items-center justify-center mx-2 w-16">
                 <div className="w-full h-px border-t border-dashed border-border relative">
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-card px-2 rounded-full border">
                       <ArrowRight className="h-5 w-5 text-muted-foreground/70" />
                    </div>
                </div>
            </div>
        </>
    )
}


export default function NetworkGraphPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [path, setPath] = useState<Node[] | null>(null);
  const [searchedTerm, setSearchedTerm] = useState<string>("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchTerm.trim()) return;
    
    setIsLoading(true);
    setPath(null);
    setSearchedTerm(searchTerm.trim());

    setTimeout(() => {
      const normalizedSearch = searchTerm.trim().toLowerCase();
      const targetNode = Object.values(mockNetwork).find(
        (node) => node.name.toLowerCase() === normalizedSearch
      );
      
      const foundPath = targetNode ? findPath('user', targetNode.id, mockNetwork) : null;
      setPath(foundPath);
      setIsLoading(false);
    }, 1000);
  };
  
  const targetName = path ? path[path.length - 1].name : searchedTerm;

  return (
    <div className="container mx-auto max-w-6xl py-8 px-4">
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center h-16 w-16 rounded-full bg-primary/10 mb-4">
            <Share2 className="h-8 w-8 text-primary" />
        </div>
        <h1 className="text-3xl font-bold tracking-tight">Pesquisa de Rede</h1>
        <p className="mt-2 text-muted-foreground max-w-2xl mx-auto">
          Mapeie seu caminho até contatos estratégicos através de sua rede de confiança e descubra as pontes para suas próximas grandes negociações.
        </p>
      </div>

      <Card className="max-w-2xl mx-auto">
        <CardContent className="p-4">
          <form onSubmit={handleSearch} className="flex items-start gap-2">
            <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                    placeholder="Buscar por um contato-alvo... Ex: Elon Musk"
                    className="pl-10 h-11 text-base"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>
            <Button type="submit" className="h-11" disabled={isLoading}>
              {isLoading ? <Loader2 className="animate-spin" /> : 'Buscar'}
            </Button>
          </form>
        </CardContent>
      </Card>
      
      <AnimatePresence mode="wait">
        {isLoading ? (
            <motion.div key="loader" className="text-center py-12">
                 <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary"/>
                 <p className="mt-2 text-muted-foreground">Analisando conexões...</p>
            </motion.div>
        ) : path ? (
          <motion.div
            key="path"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-12"
          >
            <Card className="bg-card/50">
                <CardHeader>
                    <CardTitle>Seu Caminho até {targetName}</CardTitle>
                    <CardDescription>
                        Este é o caminho mais curto encontrado em sua rede para chegar ao seu contato-alvo.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <ScrollArea>
                        <div className="flex flex-col md:flex-row items-center p-4 min-w-max">
                            {path.map((node, index) => (
                            <div key={node.id} className="flex flex-col md:flex-row items-center w-full md:w-auto">
                                <PathNode node={node} isFirst={index === 0} isLast={index === path.length - 1} />
                                {index < path.length - 1 && <PathConnector />}
                            </div>
                            ))}
                        </div>
                        <ScrollBar orientation="horizontal" />
                    </ScrollArea>
                </CardContent>
            </Card>
          </motion.div>
        ) : searchedTerm && !path ? (
             <motion.div key="not-found" className="text-center py-12">
                 <p className="text-muted-foreground">Nenhum caminho encontrado para "{searchedTerm}" em sua rede.</p>
            </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

