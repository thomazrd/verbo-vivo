"use client";

import { useState } from 'react';
import Image from 'next/image';
import { Card, CardHeader, CardTitle, CardContent, CardFooter, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Copy, ShieldCheck, ArrowRight, Banknote, ScanLine, Handshake, Truck, BadgeCheck } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Separator } from '@/components/ui/separator';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';


const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
};

const securePaymentSteps = [
    {
        icon: Banknote,
        title: "1. Depósito de Garantia",
        description: "Você realiza o pagamento via PIX. O valor é transferido para uma conta de custódia segura e fica retido, não sendo liberado para o vendedor."
    },
    {
        icon: Handshake,
        title: "2. Coordenação da Entrega",
        description: "Com o pagamento confirmado em garantia, nosso sistema notifica ambas as partes. Você e o vendedor combinam os detalhes da logística para a entrega do ativo."
    },
    {
        icon: Truck,
        title: "3. Verificação e Liberação",
        description: "Após receber e inspecionar o ativo, você confirma a posse em nossa plataforma. Somente com a sua confirmação o valor é liberado para o vendedor."
    },
    {
        icon: ShieldCheck,
        title: "4. Sua Proteção Total",
        description: "Se o ativo não for entregue ou estiver em desacordo com o anunciado, nosso sistema de mediação é acionado para garantir a devolução integral do seu depósito."
    }
]


export default function CheckoutPage() {
    const { toast } = useToast();
    const [hasCopied, setHasCopied] = useState(false);
    
    const pixCode = "00020126360014br.gov.bcb.pix0114+55119999999995204000053039865802BR5913NOME DO VENDEDOR6008BRASILIA62070503***6304E4A5";

    const handleCopy = () => {
        navigator.clipboard.writeText(pixCode);
        setHasCopied(true);
        toast({ title: "Código PIX Copiado!", description: "Você pode colar o código na área PIX do seu banco." });
        setTimeout(() => setHasCopied(false), 3000);
    }

    return (
        <div className="container mx-auto max-w-6xl py-8 px-4">
            <header className="mb-8">
                <h1 className="text-3xl font-bold tracking-tight">Checkout de Pagamento</h1>
                <p className="text-muted-foreground">Finalize sua aquisição com segurança.</p>
            </header>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
                {/* Coluna do Item e Vendedor */}
                <div className="space-y-6">
                    <Card className="overflow-hidden">
                         <div className="relative w-full aspect-video bg-muted">
                            <Image 
                                src="https://placehold.co/800x450/1a1a1a/FFFFFF/png?text=Hurac%C3%A1n+STO" 
                                alt="Lamborghini Huracán STO"
                                layout="fill"
                                objectFit="cover"
                                data-ai-hint="lamborghini car"
                            />
                         </div>
                         <CardHeader>
                             <CardTitle className="text-2xl">Lamborghini Huracán STO</CardTitle>
                             <CardDescription>Ano/Modelo: 2022/2022</CardDescription>
                         </CardHeader>
                         <CardFooter>
                            <div className="text-3xl font-bold text-primary w-full text-right">
                                {formatCurrency(4500000)}
                            </div>
                         </CardFooter>
                    </Card>

                    <Card>
                        <CardHeader>
                           <CardTitle>Informações do Vendedor</CardTitle>
                        </CardHeader>
                        <CardContent className="flex items-center gap-4">
                            <Avatar className="h-16 w-16 border">
                                <AvatarImage src="https://placehold.co/100x100/34D399/FFFFFF/png?text=JD" />
                                <AvatarFallback>JD</AvatarFallback>
                            </Avatar>
                            <div className="flex-1">
                                <p className="font-bold text-lg">John Doe</p>
                                <Badge variant="secondary" className="bg-green-100 text-green-800 border-green-200 mt-1">
                                    <BadgeCheck className="mr-1 h-4 w-4"/>
                                    Vendedor Verificado
                                </Badge>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Coluna do Pagamento */}
                <div className="space-y-4">
                    <Card>
                        <CardHeader>
                            <CardTitle>Pagamento via PIX</CardTitle>
                             <CardDescription>Use o QR Code ou copie o código para pagar.</CardDescription>
                        </CardHeader>
                        <CardContent className="flex flex-col items-center gap-4">
                             <div className="p-4 bg-white rounded-lg border">
                                <Image
                                    src="https://placehold.co/300x300/FFFFFF/000000/png?text=QR+CODE"
                                    alt="QR Code de Exemplo para Pagamento PIX"
                                    width={250}
                                    height={250}
                                    data-ai-hint="QR code"
                                />
                             </div>
                             <p className="text-sm text-muted-foreground">Abra o app do seu banco e escaneie o código.</p>
                             <Separator />
                             <Button onClick={handleCopy} className="w-full">
                                <Copy className="mr-2 h-4 w-4"/>
                                {hasCopied ? "Código Copiado!" : "Copiar Código PIX"}
                             </Button>
                        </CardContent>
                    </Card>
                </div>
            </div>

             {/* Seção Pagamento Seguro */}
            <div className="mt-12">
                <Card className="bg-muted/30 border-primary/20">
                    <CardHeader className="text-center">
                        <ShieldCheck className="h-12 w-12 mx-auto text-primary" />
                        <CardTitle className="text-2xl mt-4">Seu Pagamento Seguro</CardTitle>
                        <CardDescription className="max-w-2xl mx-auto">
                            Em negociações de alto valor, confiança é tudo. Nosso sistema de custódia garante que sua transação seja 100% segura do início ao fim.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 pt-4 text-center">
                       {securePaymentSteps.map((step, index) => {
                           const Icon = step.icon;
                           return (
                               <div key={index} className="flex flex-col items-center">
                                   <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground mb-4">
                                       <Icon className="h-6 w-6"/>
                                   </div>
                                   <h3 className="font-bold">{step.title}</h3>
                                   <p className="text-sm text-muted-foreground mt-1">{step.description}</p>
                               </div>
                           )
                       })}
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
