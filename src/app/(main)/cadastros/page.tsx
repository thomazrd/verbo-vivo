"use client";

import { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Edit, Plus, Search, Trash2 } from "lucide-react";
import { FormularioCadastro } from '@/components/cadastros/FormularioCadastro';
import type { EntityType } from '@/components/cadastros/FormularioCadastro';


const mockData = {
    escolas: [
        { id: '1', nome: 'E.M. João Silva', turmas: 5, alunos: 150 },
        { id: '2', nome: 'E.E. Maria Aparecida', turmas: 8, alunos: 240 },
    ],
    turmas: [
        { id: 't1', nome: '8º Ano A', escola: 'E.M. João Silva', alunos: 30 },
        { id: 't2', nome: '9º Ano B', escola: 'E.E. Maria Aparecida', alunos: 28 },
    ],
    professores: [
        { id: 'p1', nome: 'Carlos Andrade', email: 'carlos@email.com', turmas: 2 },
        { id: 'p2', nome: 'Ana Souza', email: 'ana@email.com', turmas: 3 },
    ],
    alunos: [
        { id: 'a1', nome: 'João da Silva', turma: '8º Ano A', escola: 'E.M. João Silva', responsavel: 'Maria da Silva' },
        { id: 'a2', nome: 'Pedro Oliveira', turma: '9º Ano B', escola: 'E.E. Maria Aparecida', responsavel: 'José Oliveira' },
    ]
}

export default function CadastrosPage() {
    const [activeTab, setActiveTab] = useState<EntityType>('escolas');
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingEntity, setEditingEntity] = useState<any>(null);

    const handleAdd = () => {
        setEditingEntity(null);
        setIsFormOpen(true);
    }
    
    const handleEdit = (entity: any) => {
        setEditingEntity(entity);
        setIsFormOpen(true);
    }

    const tabConfig: Record<EntityType, { title: string, buttonText: string, columns: string[], data: any[] }> = {
        escolas: { title: 'Escolas', buttonText: 'Adicionar Nova Escola', columns: ['Nome da Escola', 'Nº de Turmas', 'Nº de Alunos', 'Ações'], data: mockData.escolas },
        turmas: { title: 'Turmas', buttonText: 'Adicionar Nova Turma', columns: ['Nome da Turma', 'Escola', 'Nº de Alunos', 'Ações'], data: mockData.turmas },
        professores: { title: 'Professores', buttonText: 'Adicionar Novo Professor', columns: ['Nome do Professor', 'Email', 'Nº de Turmas', 'Ações'], data: mockData.professores },
        alunos: { title: 'Alunos', buttonText: 'Adicionar Novo Aluno', columns: ['Nome do Aluno', 'Turma', 'Escola', 'Responsável', 'Ações'], data: mockData.alunos },
    };

    return (
        <>
            <div className="container mx-auto max-w-7xl py-8 px-4">
                <header className="mb-8">
                    <h1 className="text-3xl font-bold tracking-tight">Gerenciamento de Cadastros</h1>
                    <p className="text-muted-foreground">Adicione, edite e visualize as entidades do sistema.</p>
                </header>

                <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as EntityType)}>
                    <TabsList className="grid w-full grid-cols-4">
                        <TabsTrigger value="escolas">Escolas</TabsTrigger>
                        <TabsTrigger value="turmas">Turmas</TabsTrigger>
                        <TabsTrigger value="professores">Professores</TabsTrigger>
                        <TabsTrigger value="alunos">Alunos</TabsTrigger>
                    </TabsList>
                    
                    <Card className="mt-4">
                        <CardHeader className="flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                           <div>
                             <CardTitle>{tabConfig[activeTab].title}</CardTitle>
                             <CardDescription>Visualize e gerencie os registros.</CardDescription>
                           </div>
                           <div className="flex w-full sm:w-auto gap-2">
                                <div className="relative flex-1 sm:flex-initial">
                                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                                    <Input placeholder="Buscar por nome..." className="pl-8 sm:w-64" />
                                </div>
                                <Button onClick={handleAdd}>
                                    <Plus className="mr-2 h-4 w-4" />
                                    {tabConfig[activeTab].buttonText}
                                </Button>
                           </div>
                        </CardHeader>
                        <CardContent>
                             <Table>
                                <TableHeader>
                                    <TableRow>
                                        {tabConfig[activeTab].columns.map(col => <TableHead key={col}>{col}</TableHead>)}
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {tabConfig[activeTab].data.map((item) => (
                                        <TableRow key={item.id}>
                                            {Object.values(item).slice(1).map((value, index) => <TableCell key={index}>{value as any}</TableCell>)}
                                            <TableCell>
                                                 <div className="flex gap-2">
                                                    <Button variant="outline" size="icon" onClick={() => handleEdit(item)}>
                                                        <Edit className="h-4 w-4" />
                                                    </Button>
                                                     <Button variant="destructive" size="icon">
                                                        <Trash2 className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                </Tabs>
            </div>
            <FormularioCadastro 
                isOpen={isFormOpen}
                onClose={() => setIsFormOpen(false)}
                entityType={activeTab}
                entityData={editingEntity}
            />
        </>
    );
}