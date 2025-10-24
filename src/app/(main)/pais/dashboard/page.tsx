"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { AlertCircle, BarChart, Check, MessageSquare, Newspaper, Percent } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";

const mockNotas = [
    { disciplina: 'Matemática', avaliacao: 'Prova Trimestral', nota: 8.5 },
    { disciplina: 'História', avaliacao: 'Trabalho em Grupo', nota: 10.0 },
    { disciplina: 'Ciências', avaliacao: 'Média Parcial', nota: 6.0 },
    { disciplina: 'Português', avaliacao: 'Redação', nota: 7.0 },
];


export default function PaisDashboardPage() {
    const nomeAluno = "João da Silva";

    return (
        <div className="container mx-auto max-w-4xl py-8 px-4 space-y-6">
            <header className="flex items-center justify-between">
                <h1 className="text-3xl font-bold tracking-tight">Diário de {nomeAluno}</h1>
                {/* Futuramente, se houver múltiplos filhos, o seletor aparecerá aqui */}
                {/* <Select defaultValue="joao">
                    <SelectTrigger className="w-[180px]">
                        <SelectValue placeholder="Selecionar filho" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="joao">João da Silva</SelectItem>
                        <SelectItem value="maria">Maria da Silva</SelectItem>
                    </SelectContent>
                </Select> */}
            </header>

            <Card className="bg-destructive/10 border-destructive/20">
                <CardHeader className="flex-row items-center gap-4 space-y-0">
                    <AlertCircle className="h-8 w-8 text-destructive"/>
                    <div>
                        <CardTitle className="text-destructive">Alerta de Ausência!</CardTitle>
                        <CardDescription className="text-destructive/80">{nomeAluno} faltou hoje, 21/10/2024.</CardDescription>
                    </div>
                </CardHeader>
                 <CardContent>
                    <Button variant="outline" className="border-destructive/50 text-destructive hover:bg-destructive/10 hover:text-destructive">Justificar ausência</Button>
                </CardContent>
            </Card>

             <div className="grid md:grid-cols-2 gap-6">
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-base">
                            <Percent className="h-5 w-5 text-accent"/>
                            Frequência (Mês Atual)
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-5xl font-bold text-accent">98%</p>
                        <p className="text-sm text-muted-foreground mt-1">Total de Faltas no mês: 1</p>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-base">
                            <BarChart className="h-5 w-5 text-primary"/>
                            Média Geral
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-5xl font-bold text-primary">7.5</p>
                        <p className="text-sm text-muted-foreground mt-1">Desempenho em todas as disciplinas.</p>
                    </CardContent>
                </Card>
            </div>
            
            <Card>
                <CardHeader>
                    <CardTitle>Últimas Notas Lançadas</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    {mockNotas.map((item, index) => {
                        const isLowScore = item.nota < 7.0;
                        return (
                            <div key={index} className="flex justify-between items-center p-3 bg-muted/50 rounded-md">
                                <div>
                                    <p className="font-semibold">{item.disciplina} - <span className="font-normal text-muted-foreground">{item.avaliacao}</span></p>
                                </div>
                                <p className={`font-bold text-lg ${isLowScore ? 'text-destructive' : 'text-primary'}`}>{item.nota.toFixed(1)}</p>
                            </div>
                        )
                    })}
                </CardContent>
            </Card>

             <Card>
                <CardHeader>
                    <CardTitle>Comunicados da Escola</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex items-start gap-3">
                         <Newspaper className="h-5 w-5 text-muted-foreground mt-1"/>
                         <div>
                            <p className="font-semibold">Reunião de Pais e Mestres</p>
                            <p className="text-sm text-muted-foreground">A reunião do 3º bimestre acontecerá no dia 05/11. Sua presença é fundamental!</p>
                         </div>
                    </div>
                     <div className="flex items-start gap-3">
                         <Check className="h-5 w-5 text-muted-foreground mt-1"/>
                         <div>
                            <p className="font-semibold">Rematrícula 2025</p>
                            <p className="text-sm text-muted-foreground">O período de rematrículas online já está aberto no portal da escola.</p>
                         </div>
                    </div>
                </CardContent>
                <CardFooter>
                    <Button variant="outline" className="w-full">
                        <MessageSquare className="h-4 w-4 mr-2"/>
                        Falar com a Escola
                    </Button>
                </CardFooter>
            </Card>

        </div>
    )
}
