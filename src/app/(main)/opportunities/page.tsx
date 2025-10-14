
"use client";

import { useState, useEffect, Suspense, useMemo } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { OpportunityCard, type Opportunity } from "@/components/opportunities/OpportunityCard";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Gem, Home as HomeIcon, Rocket, Gavel, Search, Filter, CalendarCheck, Palette, Factory, ArrowLeft, Loader2, Info, Star } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import Image from 'next/image';
import { FilterModal, type Filters } from '@/components/opportunities/FilterModal';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { useToast } from '@/hooks/use-toast';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';


const mockOpportunities: Opportunity[] = [
  {
    id: 'gold-bar-1kg',
    type: 'Venda de Ativo',
    title: 'Barra de Ouro Suíço 1kg - Pronta Entrega',
    description: 'Ouro puro (999.9) com certificado de autenticidade. Ideal para diversificação de portfólio e proteção contra inflação.',
    icon: Gem,
    details: [
      { label: 'Valor', value: 'R$ 380.000,00' }
    ],
    imageUrl: 'https://dynamic.tiggomark.com.br/images/ouro.jpg',
    value: 380000,
    createdAt: new Date('2024-07-28T10:00:00Z'),
    advertiserName: 'John Doe',
    advertiserAvatar: 'https://placehold.co/100x100/34D399/FFFFFF/png?text=JD',
    advertiserReputation: 'Ouro',
    advertiserRating: 4.8,
  },
  {
    id: 'cobertura-rio',
    type: 'Imóvel de Luxo',
    title: 'Cobertura Duplex com Vista para o Mar',
    description: 'Imóvel exclusivo em área nobre, 4 suítes, piscina privativa e 5 vagas de garagem. Totalmente mobiliada e decorada por arquiteto renomado.',
    icon: HomeIcon,
    details: [
      { label: 'Valor', value: 'R$ 8.500.000,00' }
    ],
    imageUrl: 'https://placehold.co/800x600/3b82f6/ffffff.png?text=Im%C3%B3vel',
    value: 8500000,
    createdAt: new Date('2024-07-27T15:30:00Z'),
    advertiserName: 'Jane Smith',
    advertiserAvatar: 'https://placehold.co/100x100/F87171/FFFFFF/png?text=JS',
    advertiserReputation: 'Prata',
    advertiserRating: 4.6,
  },
  {
    id: 'fintech-ia-seed',
    type: 'Investimento em Startup',
    title: 'Investimento Anjo para Fintech de IA',
    description: 'Buscamos R$ 500k por 10% de equity para expandir nossa plataforma de análise de risco de crédito baseada em Inteligência Artificial. MVP validado e primeiros clientes pagantes.',
    icon: Rocket,
    details: [
      { label: 'Investimento', value: 'R$ 500.000,00' }
    ],
    imageUrl: 'https://placehold.co/800x600/10b981/ffffff.png?text=Startup',
    value: 500000,
    createdAt: new Date('2024-07-29T09:00:00Z'),
    advertiserName: 'Carlos Santana',
    advertiserAvatar: 'https://placehold.co/100x100/FBBF24/FFFFFF/png?text=CS',
    advertiserReputation: 'Diamante',
    advertiserRating: 4.9,
  },
  {
    id: 'jantar-clevel',
    type: 'Evento de Networking',
    title: 'Jantar Exclusivo com C-Levels',
    description: 'Acesso a um jantar privado com 5 executivos C-level do setor financeiro para discussão de tendências e parcerias. Apenas 3 vagas disponíveis.',
    icon: CalendarCheck,
    details: [
      { label: 'Valor por Assento', value: 'R$ 25.000,00' }
    ],
    imageUrl: 'https://placehold.co/800x600/8b5cf6/ffffff.png?text=Evento',
    value: 25000,
    createdAt: new Date('2024-07-20T18:00:00Z'),
  },
  {
    id: 'repasse-lava-loucas',
    type: 'Repasse',
    title: 'Repasse de Lote com 5.000 Unidades de Lava-Louças (500ml)',
    description: 'Lote de lava-louças Ypê (fragrância Maçã) recebido como parte de permuta. Preço especial para liquidação rápida. Ideal para varejistas.',
    icon: Gavel,
    details: [
      { label: 'Valor do Lote', value: 'R$ 15.000,00' },
    ],
    imageUrl: 'https://placehold.co/800x600/f59e0b/ffffff.png?text=Lote',
    value: 15000,
    createdAt: new Date('2024-07-26T14:00:00Z'),
  },
  {
    id: 'leilao-relogio-raro',
    type: 'Leilão de Item Raro',
    title: 'Leilão de Relógio de Luxo Vintage',
    description: 'Modelo Patek Philippe Ref. 2499, um dos relógios mais cobiçados do mundo. Em perfeito estado de conservação, com documentação completa.',
    icon: Gavel,
    details: [
      { label: 'Lance Inicial', value: 'R$ 1.200.000,00' }
    ],
    imageUrl: 'https://placehold.co/800x600/475569/ffffff.png?text=Leil%C3%A3o',
    value: 1200000,
    createdAt: new Date('2024-07-26T12:00:00Z'),
  },
  {
    id: 'arte-abaporu',
    type: 'Ativo de Luxo',
    title: 'Obra de Arte - "Abaporu" de Tarsila do Amaral',
    description: 'Oportunidade única de adquirir uma das obras mais icônicas da arte brasileira. Documentação e proveniência impecáveis.',
    icon: Palette,
    details: [
      { label: 'Valor', value: 'Sob Consulta' }
    ],
    imageUrl: 'https://placehold.co/800x600/ec4899/ffffff.png?text=Arte',
    value: 999999999, // High value for sorting
    createdAt: new Date('2024-07-15T11:00:00Z'),
    advertiserName: 'Galeria de Arte Principal',
    advertiserAvatar: 'https://placehold.co/100x100/F472B6/FFFFFF/png?text=GA',
    advertiserReputation: 'Ouro',
    advertiserRating: 4.7,
  },
  {
    id: 'lote-esmeraldas-colombia',
    type: 'Venda de Ativo',
    title: 'Lote de Esmeraldas Certificadas',
    description: 'Conjunto de 5 esmeraldas colombianas com certificação GIA, totalizando 12 quilates. Pedras de alta qualidade, ideais para joalheria de luxo ou investimento.',
    icon: Gem,
    details: [
      { label: 'Valor', value: 'R$ 250.000,00' }
    ],
    imageUrl: 'https://placehold.co/800x600/22c55e/ffffff.png?text=Esmeraldas',
    value: 250000,
    createdAt: new Date('2024-07-25T14:00:00Z'),
  },
  {
    id: 'holding-agro',
    type: 'Participação em Empresa',
    title: 'Cota de Participação em Holding de Agronegócio',
    description: 'Adquira 5% de uma holding com fazendas produtivas e tecnologia de ponta. Operação lucrativa e consolidada no mercado.',
    icon: Factory,
    details: [
        { label: 'Investimento', value: 'R$ 12.000.000,00' }
    ],
    imageUrl: 'https://placehold.co/800x600/84cc16/ffffff.png?text=Agro',
    value: 12000000,
    createdAt: new Date('2024-07-22T16:00:00Z'),
  },
  {
    id: 'frota-executiva-bh',
    type: 'Repasse',
    title: 'Repasse de Frota de Carros Executivos',
    description: 'Lote com 8 veículos sedan (Mercedes e BMW) com baixa quilometragem, ano 2022/23. Ideal para empresas de locação ou transporte executivo.',
    icon: Gavel,
    details: [
        { label: 'Valor do Lote', value: 'R$ 1.800.000,00' }
    ],
    imageUrl: 'https://placehold.co/800x600/64748b/ffffff.png?text=Frota',
    value: 1800000,
    createdAt: new Date('2024-07-24T18:00:00Z'),
  }
];


function OpportunityList() {
    const [searchTerm, setSearchTerm] = useState('');
    const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
    const [activeFilters, setActiveFilters] = useState<Filters>({
        types: [],
        minVal: '',
        maxVal: '',
        sortBy: 'recent',
    });

    const filteredAndSortedOpportunities = useMemo(() => {
        let opportunities = mockOpportunities;

        // Search term filter
        if (searchTerm) {
            const lowercasedSearch = searchTerm.toLowerCase();
            opportunities = opportunities.filter(opp => 
                opp.title.toLowerCase().includes(lowercasedSearch) ||
                opp.description.toLowerCase().includes(lowercasedSearch)
            );
        }

        // Type filter
        if (activeFilters.types.length > 0) {
            opportunities = opportunities.filter(opp => activeFilters.types.includes(opp.type));
        }

        // Min value filter
        if (activeFilters.minVal) {
            const min = parseFloat(activeFilters.minVal);
            opportunities = opportunities.filter(opp => opp.value >= min);
        }
        
        // Max value filter
        if (activeFilters.maxVal) {
            const max = parseFloat(activeFilters.maxVal);
            opportunities = opportunities.filter(opp => opp.value <= max);
        }

        // Sorting
        switch(activeFilters.sortBy) {
            case 'recent':
                opportunities.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
                break;
            case 'oldest':
                opportunities.sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
                break;
            case 'highest_value':
                opportunities.sort((a, b) => b.value - a.value);
                break;
            case 'lowest_value':
                opportunities.sort((a, b) => a.value - b.value);
                break;
        }

        return opportunities;
    }, [searchTerm, activeFilters]);

    return (
    <>
        <div className="container mx-auto max-w-7xl py-8 px-4">
        <div className="mb-8">
            <h1 className="text-3xl font-bold tracking-tight">Feed de Oportunidades</h1>
            <p className="mt-1 text-muted-foreground">
            Explore um fluxo curado de negócios, ativos e propostas de investimento.
            </p>
        </div>

        <div className="mb-6 flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
                placeholder="Buscar por palavra-chave..." 
                className="pl-10 h-11" 
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
            />
            </div>
            <div className="flex gap-4">
                <Button 
                    variant="outline" 
                    className="w-full md:w-auto h-11"
                    onClick={() => setIsFilterModalOpen(true)}
                >
                    <Filter className="mr-2 h-4 w-4"/>
                    Filtros
                </Button>
            </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredAndSortedOpportunities.map((opp) => (
            <OpportunityCard key={opp.id} opportunity={opp} />
            ))}
        </div>
        </div>
        <FilterModal
            isOpen={isFilterModalOpen}
            onClose={() => setIsFilterModalOpen(false)}
            onApplyFilters={setActiveFilters}
            currentFilters={activeFilters}
            allTypes={[...new Set(mockOpportunities.map(opp => opp.type))]}
        />
    </>
  );
}

function OpportunityDetail({ opportunityId }: { opportunityId: string }) {
    const router = useRouter();
    const opportunity = mockOpportunities.find(opp => opp.id === opportunityId);
    const { toast } = useToast();
    const [isProcessing, setIsProcessing] = useState(false);

    if (!opportunity) {
        return (
            <div className="container mx-auto max-w-2xl py-8 px-4 text-center">
                 <h2 className="text-2xl font-bold">Oportunidade não encontrada</h2>
                 <Button variant="link" onClick={() => router.push('/opportunities')}>
                    Voltar para a lista
                 </Button>
            </div>
        )
    }
    
    const handleInterest = async () => {
        setIsProcessing(true);
        toast({ title: "Processando...", description: "Redirecionando para o checkout seguro."});
        await new Promise(resolve => setTimeout(resolve, 1500));
        router.push(`/checkout?opportunityId=${opportunityId}`);
        setIsProcessing(false);
    }

    const { type, title, description, icon: Icon, details, imageUrl, advertiserName, advertiserAvatar, advertiserReputation, advertiserRating } = opportunity;

    return (
        <div className="container mx-auto max-w-3xl py-8 px-4">
             <Button variant="ghost" onClick={() => router.push('/opportunities')} className="mb-4">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Voltar para Oportunidades
            </Button>
            <div className="space-y-6">
                <Card>
                    {imageUrl && (
                        <div className="aspect-video w-full relative overflow-hidden rounded-t-lg">
                            <Image
                                src={imageUrl}
                                alt={title}
                                fill
                                className="object-cover"
                                data-ai-hint="opportunity image"
                            />
                        </div>
                    )}
                    <CardHeader>
                        <div className="flex justify-between items-start gap-4">
                             <div>
                                <Badge variant="secondary">{type}</Badge>
                                <CardTitle className="text-3xl mt-2">{title}</CardTitle>
                            </div>
                            <div className="flex h-16 w-16 items-center justify-center rounded-lg bg-primary/10 shrink-0">
                                <Icon className="h-8 w-8 text-primary" />
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <p className="text-lg text-muted-foreground">{description}</p>
                         <div className="pt-4 border-t space-y-3">
                            <h3 className="font-semibold">Detalhes</h3>
                             {details.map((detail, index) => (
                                <div key={index} className="flex justify-between items-baseline text-sm">
                                    <span className="text-muted-foreground">{detail.label}:</span>
                                    <span className="font-semibold text-right">{detail.value}</span>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>

                {advertiserName && (
                  <Card>
                      <CardHeader>
                          <CardTitle>Originador da Oportunidade</CardTitle>
                      </CardHeader>
                      <CardContent className="flex items-center gap-4">
                          <Avatar className="h-14 w-14 border">
                              <AvatarImage src={advertiserAvatar} alt={advertiserName} />
                              <AvatarFallback>{advertiserName.charAt(0)}</AvatarFallback>
                          </Avatar>
                          <div className="flex-1">
                              <p className="font-bold">{advertiserName}</p>
                              {advertiserRating && (
                                <TooltipProvider>
                                  <Tooltip>
                                    <TooltipTrigger asChild>
                                        <div className="flex items-center gap-1.5 text-amber-500 font-semibold cursor-default mt-1">
                                            <Star className="h-5 w-5 fill-amber-500"/>
                                            <span>{advertiserRating}</span>
                                        </div>
                                    </TooltipTrigger>
                                    <TooltipContent>
                                        <p>Reputação {advertiserReputation}</p>
                                    </TooltipContent>
                                  </Tooltip>
                                </TooltipProvider>
                              )}
                          </div>
                          <Button variant="outline">Ver Perfil</Button>
                      </CardContent>
                  </Card>
                )}

                 <Card>
                    <CardHeader>
                        <CardTitle>Próximos Passos</CardTitle>
                        <CardDescription>Interessado nesta oportunidade? Inicie uma conversa segura.</CardDescription>
                    </CardHeader>
                    <CardFooter>
                        <AlertDialog>
                            <AlertDialogTrigger asChild>
                                <Button className="w-full sm:w-auto" disabled={isProcessing}>
                                    {isProcessing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                                    Demonstrar Interesse
                                </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                                <AlertDialogHeader>
                                    <AlertDialogTitle>Confirmar Interesse</AlertDialogTitle>
                                    <AlertDialogDescription>
                                        Você está prestes a iniciar o processo de aquisição. Você será redirecionado para a página de checkout seguro para continuar.
                                    </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                    <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                    <AlertDialogAction onClick={handleInterest}>Continuar</AlertDialogAction>
                                </AlertDialogFooter>
                            </AlertDialogContent>
                        </AlertDialog>
                    </CardFooter>
                 </Card>
            </div>
        </div>
    )
}

function OpportunitiesPageContent() {
    const searchParams = useSearchParams();
    const opportunityId = searchParams.get('opportunityId');

    if (opportunityId) {
        return <OpportunityDetail opportunityId={opportunityId} />;
    }

    return <OpportunityList />;
}

export default function OpportunitiesPage() {
    return (
        <Suspense fallback={<div className="flex h-full w-full items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>}>
            <OpportunitiesPageContent />
        </Suspense>
    );
}
