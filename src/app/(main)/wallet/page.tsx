
"use client";

import { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { ArrowUpRight, ArrowDownLeft, Wallet, Send, Coins } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface Transaction {
  id: string;
  date: Date;
  type: 'Compra de Ativo' | 'Venda de Ativo' | 'Taxa de Rede' | 'Recebimento';
  amount: number;
  status: 'Concluída' | 'Pendente' | 'Falhou';
}

const mockTransactions: Transaction[] = [
  { id: '1', date: new Date(), type: 'Compra de Ativo', amount: -250.50, status: 'Concluída' },
  { id: '2', date: new Date(Date.now() - 86400000), type: 'Recebimento', amount: 1500.00, status: 'Concluída' },
  { id: '3', date: new Date(Date.now() - 172800000), type: 'Taxa de Rede', amount: -15.75, status: 'Concluída' },
  { id: '4', date: new Date(Date.now() - 259200000), type: 'Venda de Ativo', amount: 800.00, status: 'Pendente' },
  { id: '5', date: new Date(Date.now() - 345600000), type: 'Compra de Ativo', amount: -1200.00, status: 'Falhou' },
];

const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(value);
}

const formatCurrencyUSD = (value: number) => {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
    }).format(value);
}

export default function WalletPage() {
    const [balance] = useState(1250.75);

    const getStatusBadge = (status: Transaction['status']) => {
        switch(status) {
            case 'Concluída': return <Badge variant="secondary" className="bg-green-100 text-green-800 border-green-200">Concluída</Badge>;
            case 'Pendente': return <Badge variant="secondary" className="bg-amber-100 text-amber-800 border-amber-200">Pendente</Badge>;
            case 'Falhou': return <Badge variant="destructive">Falhou</Badge>;
            default: return <Badge variant="outline">Desconhecido</Badge>;
        }
    }

    return (
        <div className="container mx-auto max-w-4xl py-8 px-4">
            <header className="mb-8">
                <h1 className="text-3xl font-bold tracking-tight">Minha Carteira CNT</h1>
                <p className="text-muted-foreground">Seu balanço e histórico de transações do token de utilidade.</p>
            </header>

            <div className="space-y-8">
                <Card className="bg-secondary text-secondary-foreground">
                    <CardHeader>
                        <CardTitle className="flex items-center justify-between">
                            <span>Saldo Disponível</span>
                            <Wallet className="h-6 w-6" />
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-5xl font-bold flex items-baseline gap-2">
                           <Coins className="h-8 w-8" />
                           <span>{formatCurrency(balance)}</span>
                           <span className="text-3xl font-semibold opacity-80">CNT</span>
                        </div>
                        <p className="text-lg text-secondary-foreground/70 mt-2">
                            ≈ {formatCurrencyUSD(balance)}
                        </p>
                    </CardContent>
                    <CardFooter className="gap-2">
                        <Button className="w-full bg-primary-foreground/20 hover:bg-primary-foreground/30 text-secondary-foreground">
                            <ArrowUpRight className="mr-2 h-4 w-4" /> Enviar
                        </Button>
                        <Button className="w-full bg-primary-foreground/20 hover:bg-primary-foreground/30 text-secondary-foreground">
                            <ArrowDownLeft className="mr-2 h-4 w-4" /> Receber
                        </Button>
                    </CardFooter>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Histórico de Transações</CardTitle>
                        <CardDescription>Suas movimentações mais recentes.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Tipo</TableHead>
                                    <TableHead className="hidden sm:table-cell">Data</TableHead>
                                    <TableHead className="text-right">Valor</TableHead>
                                    <TableHead className="text-right">Status</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {mockTransactions.map(tx => (
                                    <TableRow key={tx.id}>
                                        <TableCell>
                                            <div className="font-medium">{tx.type}</div>
                                            <div className="text-xs text-muted-foreground sm:hidden">
                                                {format(tx.date, "dd/MM/yy 'às' HH:mm", { locale: ptBR })}
                                            </div>
                                        </TableCell>
                                        <TableCell className="hidden sm:table-cell">
                                            {format(tx.date, "dd 'de' MMM, yyyy", { locale: ptBR })}
                                        </TableCell>
                                        <TableCell className={`text-right font-mono ${tx.amount > 0 ? 'text-green-600' : 'text-destructive'}`}>
                                            {tx.amount > 0 ? '+' : ''}{formatCurrency(tx.amount)}
                                        </TableCell>
                                        <TableCell className="text-right">{getStatusBadge(tx.status)}</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
