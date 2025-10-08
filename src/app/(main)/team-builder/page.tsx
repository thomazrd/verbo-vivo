
"use client";

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Loader2, Wand2, User, Mail, Plus, Handshake, Star, ThumbsUp, ArrowLeft } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Label } from '@/components/ui/label';

// --- Mock Data e Simulação de IA ---
type SuggestedMember = {
    id: string;
    name: string;
    title: string;
    avatar: string;
    justification: string;
    skills: string[];
};

const mockNetwork = [
    { id: 'carlos', name: 'Carlos Santana', title: 'Angel Investor', avatar: 'https://placehold.co/100x100/FBBF24/FFFFFF/png?text=CS', keywords: ['investimento', 'seed', 'anjo', 'capital'] },
    { id: 'sofia', name: 'Sofia Vergara', title: 'VC Partner', avatar: 'https://placehold.co/100x100/60A5FA/FFFFFF/png?text=SV', keywords: ['escala', 'venture capital', 'série a', 'mercado'] },
    { id: 'jeff', name: 'Jeff Bezos', title: 'CEO, Amazon', avatar: 'https://placehold.co/100x100/818CF8/FFFFFF/png?text=JB', keywords: ['logística', 'e-commerce', 'escala global', 'operação'] },
    { id: 'elon', name: 'Elon Musk', title: 'CEO, SpaceX & Tesla', avatar: 'https://placehold.co/100x100/A78BFA/FFFFFF/png?text=EM', keywords: ['tecnologia disruptiva', 'engenharia', 'produto', 'inovação'] },
    { id: 'ana', name: 'Ana Pereira', title: 'Marketing Specialist', avatar: 'https://placehold.co/100x100/EC4899/FFFFFF/png?text=AP', keywords: ['marketing', 'crescimento', 'aquisição', 'branding'] },
    { id: 'bruno', name: 'Bruno Costa', title: 'Desenvolvedor Full-Stack Sênior', avatar: 'https://placehold.co/100x100/22C55E/FFFFFF/png?text=BC', keywords: ['desenvolvimento', 'tecnologia', 'software', 'escalabilidade', 'produto'] },
];

const simulateAiAnalysis = (description: string): Promise<SuggestedMember[]> => {
    return new Promise(resolve => {
        setTimeout(() => {
            const descriptionLower = description.toLowerCase();
            const suggestions: SuggestedMember[] = [];
            const addedIds = new Set<string>();

            mockNetwork.forEach(member => {
                let matchCount = 0;
                let justification = '';

                const matchedKeyword = member.keywords.find(kw => descriptionLower.includes(kw));
                if (matchedKeyword) {
                     matchCount++;
                     justification = `Possui experiência chave em "${matchedKeyword}".`;
                }

                if (descriptionLower.includes('investimento') && member.title.toLowerCase().includes('investor')) {
                    matchCount += 2;
                    justification += ' Perfil ideal para captação de recursos.';
                }
                
                if (descriptionLower.includes('tecnologia') && (member.title.toLowerCase().includes('desenvolvedor') || member.title.toLowerCase().includes('engenharia'))) {
                    matchCount++;
                    justification += ' Habilidades técnicas essenciais para o desenvolvimento do produto.';
                }

                if (matchCount > 0 && !addedIds.has(member.id)) {
                    suggestions.push({
                        ...member,
                        justification: justification.trim(),
                        skills: member.keywords,
                    });
                    addedIds.add(member.id);
                }
            });

            suggestions.sort(() => Math.random() - 0.5); // Randomize for demo purposes
            resolve(suggestions.slice(0, 4)); // Limit to 4 suggestions
        }, 2500);
    });
};


// --- Componente do Card de Sugestão ---
function SuggestionCard({ member }: { member: SuggestedMember }) {
  return (
    <motion.div
        layout
        initial={{ opacity: 0, y: 20, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -20, scale: 0.95 }}
        transition={{ duration: 0.5, type: 'spring' }}
    >
        <Card className="bg-card/50 overflow-hidden">
            <CardHeader className="flex flex-row items-start gap-4">
                <Avatar className="h-14 w-14 border-2">
                    <AvatarImage src={member.avatar} />
                    <AvatarFallback>{member.name[0]}</AvatarFallback>
                </Avatar>
                <div>
                    <CardTitle className="text-xl">{member.name}</CardTitle>
                    <CardDescription>{member.title}</CardDescription>
                </div>
            </CardHeader>
            <CardContent>
                <div className="border-l-4 border-primary pl-4">
                    <p className="text-sm italic text-muted-foreground">" {member.justification} "</p>
                </div>
                <div className="flex flex-wrap gap-2 mt-4">
                    {member.skills.map(skill => (
                        <Badge key={skill} variant="secondary">{skill}</Badge>
                    ))}
                </div>
            </CardContent>
            <CardFooter className="bg-muted/30 p-3 flex justify-end gap-2">
                 <Button variant="ghost" size="sm"><Mail className="mr-2 h-4 w-4"/> Contatar</Button>
                 <Button size="sm"><Plus className="mr-2 h-4 w-4"/> Adicionar ao Projeto</Button>
            </CardFooter>
        </Card>
    </motion.div>
  );
}


export default function TeamBuilderPage() {
    const [projectDescription, setProjectDescription] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [suggestions, setSuggestions] = useState<SuggestedMember[]>([]);
    const [view, setView] = useState<'input' | 'results'>('input');

    const handleBuildTeam = async () => {
        if (!projectDescription.trim()) return;
        setIsLoading(true);
        setView('results'); // Muda a tela para a visualização de carregamento/resultados
        const results = await simulateAiAnalysis(projectDescription);
        setSuggestions(results);
        setIsLoading(false);
    };

    const handleBack = () => {
        setView('input');
        setSuggestions([]);
        setProjectDescription('');
    };

    return (
        <div className="container mx-auto max-w-4xl py-8 px-4">
            <AnimatePresence mode="wait">
                {view === 'input' && (
                    <motion.div
                        key="input"
                        initial={{ opacity: 0, x: -50 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 50 }}
                        transition={{ duration: 0.3 }}
                    >
                        <div className="text-center mb-8">
                            <div className="inline-flex items-center justify-center h-16 w-16 rounded-full bg-primary/10 mb-4">
                                <Wand2 className="h-8 w-8 text-primary" />
                            </div>
                            <h1 className="text-3xl font-bold tracking-tight">Montador de Equipes IA</h1>
                            <p className="mt-2 text-muted-foreground max-w-2xl mx-auto">
                                Descreva seu projeto ou desafio, e nossa IA analisará sua rede para sugerir a equipe dos sonhos.
                            </p>
                        </div>
                        <Card className="mb-8">
                            <CardContent className="p-6 space-y-4">
                                <div>
                                    <Label htmlFor="project-description" className="text-lg font-semibold">Descreva seu projeto</Label>
                                    <Textarea
                                        id="project-description"
                                        placeholder="Ex: Estou desenvolvendo uma startup de agrotech para monitorar safras com drones e preciso de um investidor anjo com experiência no setor e um desenvolvedor sênior para escalar a plataforma..."
                                        className="min-h-[150px] mt-2 text-base"
                                        value={projectDescription}
                                        onChange={(e) => setProjectDescription(e.target.value)}
                                    />
                                </div>
                                <Button size="lg" className="w-full" onClick={handleBuildTeam} disabled={!projectDescription.trim()}>
                                    <Wand2 className="mr-2 h-5 w-5" />
                                    Montar Equipe com IA
                                </Button>
                            </CardContent>
                        </Card>
                    </motion.div>
                )}

                {view === 'results' && (
                    <motion.div
                        key="results"
                        initial={{ opacity: 0, x: 50 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -50 }}
                        transition={{ duration: 0.3 }}
                    >
                         <div className="flex items-center gap-4 mb-8">
                            <Button variant="outline" size="icon" className="h-9 w-9" onClick={handleBack}>
                                <ArrowLeft className="h-5 w-5" />
                            </Button>
                            <div>
                                <h1 className="text-3xl font-bold tracking-tight">Equipe Sugerida</h1>
                                <p className="text-muted-foreground">Estes são os perfis ideais encontrados em sua rede.</p>
                            </div>
                        </div>

                        {isLoading ? (
                            <div className="text-center py-24">
                                <Loader2 className="h-12 w-12 animate-spin mx-auto text-primary" />
                                <p className="mt-4 text-muted-foreground">Analisando sua rede para encontrar os melhores talentos...</p>
                            </div>
                        ) : suggestions.length > 0 ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {suggestions.map(member => (
                                    <SuggestionCard key={member.id} member={member} />
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-24">
                                <p className="text-muted-foreground">Nenhuma sugestão encontrada para esta descrição.</p>
                            </div>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

