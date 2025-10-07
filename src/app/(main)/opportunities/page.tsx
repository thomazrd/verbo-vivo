
"use client";

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { OpportunityCard, type Opportunity } from "@/components/opportunities/OpportunityCard";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Gem, Home as HomeIcon, Rocket, Gavel, Search, Filter, CalendarCheck, Palette, Factory, ArrowLeft, Loader2, Info } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';
import { Badge } from '@/components/ui/badge';
import Image from 'next/image';


const mockOpportunities: Opportunity[] = [
  {
    id: 'gold-bar-1kg',
    type: 'Venda de Ativo',
    title: 'Barra de Ouro Suíço 1kg - Pronta Entrega',
    description: 'Ouro puro (999.9) com certificado de autenticidade. Ideal para diversificação de portfólio e proteção contra inflação.',
    icon: Gem,
    details: [
      { label: 'Valor', value: 'R$ 380.000,00' },
      { label: 'Local', value: 'São Paulo, SP' }
    ],
    imageUrl: 'https://placehold.co/800x600/ffd700/000000.png?text=Ouro'
  },
  {
    id: 'cobertura-rio',
    type: 'Imóvel de Luxo',
    title: 'Cobertura Duplex com Vista para o Mar',
    description: 'Imóvel exclusivo em área nobre, 4 suítes, piscina privativa e 5 vagas de garagem. Totalmente mobiliada e decorada por arquiteto renomado.',
    icon: HomeIcon,
    details: [
      { label: 'Valor', value: 'R$ 8.500.000,00' },
      { label: 'Local', value: 'Rio de Janeiro, RJ' }
    ],
    imageUrl: 'https://placehold.co/800x600/3b82f6/ffffff.png?text=Im%C3%B3vel'
  },
  {
    id: 'fintech-ia-seed',
    type: 'Investimento em Startup',
    title: 'Investimento Anjo para Fintech de IA',
    description: 'Buscamos R$ 500k por 10% de equity para expandir nossa plataforma de análise de risco de crédito baseada em Inteligência Artificial. MVP validado e primeiros clientes pagantes.',
    icon: Rocket,
    details: [
      { label: 'Investimento', value: 'R$ 500.000,00' },
      { label: 'Setor', value: 'Tecnologia' }
    ],
    imageUrl: 'https://placehold.co/800x600/10b981/ffffff.png?text=Startup'
  },
  {
    id: 'jantar-clevel',
    type: 'Evento de Networking',
    title: 'Jantar Exclusivo com C-Levels',
    description: 'Acesso a um jantar privado com 5 executivos C-level do setor financeiro para discussão de tendências e parcerias. Apenas 3 vagas disponíveis.',
    icon: CalendarCheck,
    details: [
      { label: 'Valor por Assento', value: 'R$ 25.000,00' },
      { label: 'Data', value: '25/10/2024' }
    ],
    imageUrl: 'https://placehold.co/800x600/8b5cf6/ffffff.png?text=Evento'
  },
  {
    id: 'leilao-relogio-raro',
    type: 'Leilão de Item Raro',
    title: 'Leilão de Relógio de Luxo Vintage',
    description: 'Modelo Patek Philippe Ref. 2499, um dos relógios mais cobiçados do mundo. Em perfeito estado de conservação, com documentação completa.',
    icon: Gavel,
    details: [
      { label: 'Lance Inicial', value: 'R$ 1.200.000,00' },
      { label: 'Status', value: 'Aberto' }
    ],
    imageUrl: 'https://placehold.co/800x600/475569/ffffff.png?text=Leil%C3%A3o'
  },
  {
    id: 'arte-abaporu',
    type: 'Ativo de Luxo',
    title: 'Obra de Arte - "Abaporu" de Tarsila do Amaral',
    description: 'Oportunidade única de adquirir uma das obras mais icônicas da arte brasileira. Documentação e proveniência impecáveis.',
    icon: Palette,
    details: [
      { label: 'Valor', value: 'Sob Consulta' },
      { label: 'Tipo', value: 'Venda Direta' }
    ],
    imageUrl: 'https://placehold.co/800x600/ec4899/ffffff.png?text=Arte'
  },
  {
    id: 'lote-esmeraldas-colombia',
    type: 'Venda de Ativo',
    title: 'Lote de Esmeraldas Certificadas',
    description: 'Conjunto de 5 esmeraldas colombianas com certificação GIA, totalizando 12 quilates. Pedras de alta qualidade, ideais para joalheria de luxo ou investimento.',
    icon: Gem,
    details: [
      { label: 'Valor', value: 'R$ 250.000,00' },
      { label: 'Origem', value: 'Colômbia' }
    ],
    imageUrl: 'https://placehold.co/800x600/22c55e/ffffff.png?text=Esmeraldas'
  },
  {
    id: 'holding-agro',
    type: 'Participação em Empresa',
    title: 'Cota de Participação em Holding de Agronegócio',
    description: 'Adquira 5% de uma holding com fazendas produtivas e tecnologia de ponta. Operação lucrativa e consolidada no mercado.',
    icon: Factory,
    details: [
      { label: 'Investimento', value: 'R$ 12.000.000,00' },
      { label: 'EBITDA (12M)', value: 'R$ 28.000.000,00' }
    ],
    imageUrl: 'https://placehold.co/800x600/84cc16/ffffff.png?text=Agro'
  },
  {
    id: 'frota-executiva-bh',
    type: 'Repasse',
    title: 'Repasse de Frota de Carros Executivos',
    description: 'Lote com 8 veículos sedan (Mercedes e BMW) com baixa quilometragem, ano 2022/23. Ideal para empresas de locação ou transporte executivo.',
    icon: Gavel,
    details: [
      { label: 'Valor do Lote', value: 'R$ 1.800.000,00' },
      { label: 'Local', value: 'Belo Horizonte, MG' }
    ],
    imageUrl: 'https://placehold.co/800x600/64748b/ffffff.png?text=Frota'
  }
];


function OpportunityList() {
    return (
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
          <Input placeholder="Buscar por palavra-chave..." className="pl-10 h-11" />
        </div>
        <div className="flex gap-4">
          <Select>
            <SelectTrigger className="w-full md:w-[180px] h-11">
              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4"/>
                <SelectValue placeholder="Filtrar por tipo" />
              </div>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos os Tipos</SelectItem>
              <SelectItem value="asset_sale">Venda de Ativo</SelectItem>
              <SelectItem value="real_estate">Imóvel de Luxo</SelectItem>
              <SelectItem value="startup">Investimento em Startup</SelectItem>
              <SelectItem value="auction">Leilão</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {mockOpportunities.map((opp) => (
          <OpportunityCard key={opp.id} opportunity={opp} />
        ))}
      </div>
    </div>
  );
}

function OpportunityDetail({ opportunityId }: { opportunityId: string }) {
    const router = useRouter();
    const opportunity = mockOpportunities.find(opp => opp.id === opportunityId);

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

    const { type, title, description, icon: Icon, details } = opportunity;

    return (
        <div className="container mx-auto max-w-3xl py-8 px-4">
             <Button variant="ghost" onClick={() => router.push('/opportunities')} className="mb-4">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Voltar para Oportunidades
            </Button>
            <Card>
                {opportunity.imageUrl && (
                    <div className="aspect-video w-full relative overflow-hidden rounded-t-lg">
                        <Image
                            src={opportunity.imageUrl}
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
