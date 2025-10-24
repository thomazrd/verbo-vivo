
"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { ChevronRight, Users } from "lucide-react";
import Link from "next/link";


const mockTurmas = [
    { id: 'turma1', nome: '8º Ano A', periodo: 'Matutino', escola: 'E.M. João Silva', alunoCount: 28 },
    { id: 'turma2', nome: '9º Ano B', periodo: 'Matutino', escola: 'E.M. João Silva', alunoCount: 25 },
    { id: 'turma3', nome: '7º Ano C', periodo: 'Vespertino', escola: 'E.M. João Silva', alunoCount: 31 },
];


export default function ProfessorDashboardPage() {
    return (
        <div className="container mx-auto max-w-7xl py-8 px-4 space-y-8">
             <header>
                <h1 className="text-3xl font-bold tracking-tight">Painel do Professor</h1>
                <p className="text-muted-foreground">Selecione uma turma para lançar notas ou frequência.</p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {mockTurmas.map((turma) => (
                    <Link href={`/professor/diario/${turma.id}`} key={turma.id} className="group block">
                        <Card className="h-full flex flex-col hover:border-primary transition-colors">
                            <CardHeader>
                                <CardTitle className="group-hover:text-primary transition-colors">{turma.nome} - {turma.periodo}</CardTitle>
                                <CardDescription>{turma.escola}</CardDescription>
                            </CardHeader>
                            <CardContent className="flex-grow">
                                <div className="flex items-center text-sm text-muted-foreground">
                                    <Users className="h-4 w-4 mr-2" />
                                    <span>{turma.alunoCount} Alunos</span>
                                </div>
                            </CardContent>
                             <CardFooter className="flex justify-end p-4">
                                <div className="flex items-center text-sm font-semibold text-primary">
                                    Acessar Diário
                                    <ChevronRight className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-1" />
                                </div>
                            </CardFooter>
                        </Card>
                    </Link>
                ))}
            </div>
        </div>
    );
}
