
"use client";

import { useParams, useRouter } from "next/navigation";
import { OpportunityCard, type Opportunity } from "@/components/opportunities/OpportunityCard"; // Importando para obter os dados mockados
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, MessageSquare, Send } from "lucide-react";
import { Gem, Home as HomeIcon, Rocket, Gavel, CalendarCheck, Palette, Factory, User } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";

// Recriando os dados mockados aqui para simular a busca de dados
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
  }
];

function OpportunityChatMock() {
  const messages = [
    { sender: 'other', text: 'Olá! Vi que você demonstrou interesse no meu item. Fico à disposição para esclarecer qualquer dúvida.' },
    { sender: 'user', text: 'Excelente. Gostaria de saber mais sobre a proveniência e o estado de conservação do ativo.' },
    { sender: 'other', text: 'Claro. A documentação está toda em dia e o ativo foi avaliado recentemente por um especialista. Posso compartilhar o laudo.' },
    { sender: 'user', text: 'Perfeito. Tenho interesse em fazer uma oferta. Podemos agendar uma chamada para discutir os termos?' },
  ];
  
  return (
    <Card>
        <CardHeader>
            <CardTitle className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5" />
                Sala de Negociação
            </CardTitle>
            <CardDescription>
                Este é o espaço privado para discutir os detalhes desta oportunidade.
            </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
            {messages.map((msg, index) => (
                <div key={index} className={`flex items-end gap-2 ${msg.sender === 'user' ? 'justify-end' : ''}`}>
                    {msg.sender === 'other' && <Avatar className="h-8 w-8 border"><AvatarFallback>O</AvatarFallback></Avatar>}
                    <div className={`max-w-xs rounded-lg p-3 ${msg.sender === 'user' ? 'bg-primary text-primary-foreground rounded-br-none' : 'bg-muted rounded-bl-none'}`}>
                        <p className="text-sm">{msg.text}</p>
                    </div>
                     {msg.sender === 'user' && <Avatar className="h-8 w-8 border"><AvatarFallback><User className="h-4 w-4"/></AvatarFallback></Avatar>}
                </div>
            ))}
        </CardContent>
        <CardFooter className="pt-4 border-t">
             <div className="relative w-full flex items-center gap-2">
                <Textarea placeholder="Digite sua mensagem..." className="pr-12" rows={1}/>
                <Button size="icon" className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8">
                    <Send className="h-4 w-4" />
                </Button>
            </div>
        </CardFooter>
    </Card>
);
}

export default function OpportunityDetailPage() {
    const params = useParams();
    const router = useRouter();
    const opportunityId = params.opportunityId as string;
    
    // "Fetching" data from the mock list
    const opportunity = mockOpportunities.find(opp => opp.id === opportunityId);

    if (!opportunity) {
        return (
            <div className="container mx-auto max-w-4xl py-8 px-4 text-center">
                <h1 className="text-2xl font-bold">Oportunidade não encontrada</h1>
                <Button variant="link" onClick={() => router.push('/opportunities')}>
                    Voltar para o Feed
                </Button>
            </div>
        );
    }
    
    const Icon = opportunity.icon;

    return (
        <div className="container mx-auto max-w-4xl py-8 px-4">
            <div className="flex items-center gap-4 mb-8">
                <Button variant="outline" size="icon" className="h-9 w-9" onClick={() => router.push('/opportunities')}>
                    <ArrowLeft className="h-5 w-5" />
                </Button>
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">{opportunity.title}</h1>
                </div>
            </div>

            <div className="space-y-8">
                <Card>
                    <CardHeader>
                        <div className="flex items-start justify-between">
                             <CardTitle className="text-xl">{opportunity.type}</CardTitle>
                             <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 shrink-0">
                                <Icon className="h-6 w-6 text-primary" />
                             </div>
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <p className="text-muted-foreground leading-relaxed">
                            {opportunity.description}
                        </p>
                        <div className="border-t pt-4 space-y-2">
                            {opportunity.details.map(detail => (
                                <div key={detail.label} className="flex justify-between">
                                    <span className="text-muted-foreground">{detail.label}</span>
                                    <span className="font-bold">{detail.value}</span>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                    <CardFooter>
                         <Button className="w-full" size="lg">Demonstrar Interesse</Button>
                    </CardFooter>
                </Card>
                
                <OpportunityChatMock />
            </div>
        </div>
    );
}
