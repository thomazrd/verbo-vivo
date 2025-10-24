
"use client";

import { useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ChevronRight, Calendar as CalendarIcon, UserCheck, UserX } from "lucide-react";
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const mockAlunos = [
    { id: 'a1', nome: 'Alice Cunha', avatar: 'https://i.pravatar.cc/150?u=a1' },
    { id: 'a2', nome: 'Bruno Dias', avatar: 'https://i.pravatar.cc/150?u=a2' },
    { id: 'a3', nome: 'Carla Faria', avatar: 'https://i.pravatar.cc/150?u=a3' },
    { id: 'a4', nome: 'Daniel Gomes', avatar: 'https://i.pravatar.cc/150?u=a4' },
];

const mockAvaliacoes = [
    { id: 'av1', nome: 'Prova 1º Trimestre - Matemática' },
    { id: 'av2', nome: 'Trabalho em Grupo - Ciências' },
    { id: 'av3', nome: 'Apresentação Oral - História' },
];


export default function DiarioClassePage() {
    const params = useParams();
    const [date, setDate] = useState<Date>(new Date());
    const [frequencias, setFrequencias] = useState<Record<string, 'P' | 'F'>>(
        mockAlunos.reduce((acc, aluno) => ({ ...acc, [aluno.id]: 'P' }), {})
    );

    const handleToggleFrequencia = (alunoId: string, value: 'P' | 'F') => {
        if(value) setFrequencias(prev => ({ ...prev, [alunoId]: value }));
    };

    const marcarTodosPresentes = () => {
         setFrequencias(mockAlunos.reduce((acc, aluno) => ({ ...acc, [aluno.id]: 'P' }), {}));
    }

    return (
        <div className="container mx-auto max-w-7xl py-8 px-4 space-y-8">
            <header>
                 <div className="flex items-center text-sm text-muted-foreground mb-2">
                    <Link href="/professor/dashboard" className="hover:text-primary">Minhas Turmas</Link>
                    <ChevronRight className="h-4 w-4" />
                    <span className="font-semibold text-foreground">8º Ano A</span>
                </div>
                <h1 className="text-3xl font-bold tracking-tight">Diário de Classe: 8º Ano A</h1>
            </header>

            <Tabs defaultValue="frequencia">
                <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="frequencia">Frequência</TabsTrigger>
                    <TabsTrigger value="notas">Notas</TabsTrigger>
                </TabsList>
                
                {/* Aba de Frequência */}
                <TabsContent value="frequencia" className="mt-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Lançamento de Frequência</CardTitle>
                            <CardDescription>Selecione a data e marque a presença ou falta dos alunos.</CardDescription>
                            <div className="flex flex-col sm:flex-row gap-4 pt-4">
                               <Popover>
                                    <PopoverTrigger asChild>
                                        <Button variant="outline" className="w-full sm:w-auto justify-start text-left font-normal">
                                            <CalendarIcon className="mr-2 h-4 w-4" />
                                            {format(date, "PPP", { locale: ptBR })}
                                        </Button>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-auto p-0">
                                        <Calendar mode="single" selected={date} onSelect={(d) => d && setDate(d)} initialFocus/>
                                    </PopoverContent>
                                </Popover>
                                <Button onClick={marcarTodosPresentes} className="w-full sm:w-auto bg-accent text-accent-foreground hover:bg-accent/90">Marcar Todos como Presentes</Button>
                            </div>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {mockAlunos.map(aluno => (
                                <div key={aluno.id} className="flex items-center justify-between p-3 rounded-lg border">
                                    <div className="flex items-center gap-3">
                                        <Avatar>
                                            <AvatarImage src={aluno.avatar} />
                                            <AvatarFallback>{aluno.nome[0]}</AvatarFallback>
                                        </Avatar>
                                        <span className="font-medium">{aluno.nome}</span>
                                    </div>
                                    <ToggleGroup type="single" value={frequencias[aluno.id]} onValueChange={(value: 'P' | 'F') => handleToggleFrequencia(aluno.id, value)}>
                                        <ToggleGroupItem value="P" aria-label="Presente" className="data-[state=on]:bg-accent data-[state=on]:text-accent-foreground">
                                            <UserCheck className="h-5 w-5"/>
                                        </ToggleGroupItem>
                                        <ToggleGroupItem value="F" aria-label="Falta" className="data-[state=on]:bg-destructive data-[state=on]:text-destructive-foreground">
                                            <UserX className="h-5 w-5"/>
                                        </ToggleGroupItem>
                                    </ToggleGroup>
                                </div>
                            ))}
                        </CardContent>
                        <CardFooter className="justify-end">
                            <Button size="lg">Salvar Frequência</Button>
                        </CardFooter>
                    </Card>
                </TabsContent>
                
                {/* Aba de Notas */}
                <TabsContent value="notas" className="mt-6">
                    <Card>
                         <CardHeader>
                             <CardTitle>Lançamento de Notas</CardTitle>
                            <CardDescription>Selecione a avaliação e insira as notas dos alunos.</CardDescription>
                            <div className="pt-4">
                                <Select>
                                    <SelectTrigger className="w-full sm:w-[300px]">
                                        <SelectValue placeholder="Selecione uma avaliação..." />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {mockAvaliacoes.map(av => (
                                            <SelectItem key={av.id} value={av.id}>{av.nome}</SelectItem>
                                        ))}
                                         <SelectItem value="new" className="text-primary font-semibold">[+ Criar Nova Avaliação]</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Nome do Aluno</TableHead>
                                        <TableHead className="w-[120px]">Nota</TableHead>
                                        <TableHead className="w-[120px]">Observações</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {mockAlunos.map(aluno => (
                                        <TableRow key={aluno.id}>
                                            <TableCell className="font-medium">{aluno.nome}</TableCell>
                                            <TableCell>
                                                <Input type="number" step="0.1" min="0" max="10" placeholder="0.0" />
                                            </TableCell>
                                            <TableCell>
                                                <Button variant="outline" size="icon">
                                                    <ChevronRight className="h-4 w-4"/>
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </CardContent>
                         <CardFooter className="justify-end">
                            <Button size="lg">Salvar Notas da Avaliação</Button>
                        </CardFooter>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    )
}
