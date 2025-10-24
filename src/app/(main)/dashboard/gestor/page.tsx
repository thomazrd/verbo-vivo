
"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ArrowDown, ArrowUp, BarChart, Bell, UserCheck, UserX } from "lucide-react";
import { Line, LineChart, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";


const kpiData = [
  { name: 'Índice de Risco de Evasão', value: '12.5%', change: '+1.2%', changeType: 'negative', icon: UserX },
  { name: 'Frequência Média da Rede', value: '91%', change: '-0.5%', changeType: 'negative', icon: UserCheck },
  { name: 'Desempenho Médio da Rede', value: '7.8', change: '+0.3', changeType: 'positive', icon: BarChart },
  { name: 'Alertas Ativos', value: '4', change: '+1', changeType: 'neutral', icon: Bell },
];

const schoolPerformance = [
  { name: 'E.M. João Silva', attendance: '95%', averageGrade: 8.2, atRisk: 5 },
  { name: 'E.E. Maria Aparecida', attendance: '88%', averageGrade: 7.1, atRisk: 12 },
  { name: 'Colégio Inovação', attendance: '98%', averageGrade: 8.9, atRisk: 1 },
  { name: 'Escola Nova Geração', attendance: '92%', averageGrade: 7.5, atRisk: 8 },
];

const alertClasses = [
    { name: '8º Ano B - E.M. João Silva', reason: 'Frequência abaixo de 75%' },
    { name: '9º Ano A - E.E. Maria Aparecida', reason: 'Média de notas abaixo de 6.0' },
];

const attendanceData = [
  { month: 'Jan', Frequência: 92 },
  { month: 'Fev', Frequência: 91 },
  { month: 'Mar', Frequência: 93 },
  { month: 'Abr', Frequência: 90 },
  { month: 'Mai', Frequência: 88 },
  { month: 'Jun', Frequência: 91 },
];


export default function GestorDashboardPage() {
    return (
        <div className="container mx-auto max-w-7xl py-8 px-4 space-y-8">
            <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Visão Geral da Rede Municipal</h1>
                    <p className="text-muted-foreground">Acompanhe os indicadores chave da sua rede de ensino.</p>
                </div>
                <div className="flex gap-2 w-full sm:w-auto">
                     <Select defaultValue="30d">
                        <SelectTrigger className="w-full sm:w-[160px]">
                            <SelectValue placeholder="Período" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="30d">Últimos 30 dias</SelectItem>
                            <SelectItem value="90d">Último Trimestre</SelectItem>
                            <SelectItem value="1y">Último Ano</SelectItem>
                        </SelectContent>
                    </Select>
                     <Select>
                        <SelectTrigger className="w-full sm:w-[180px]">
                            <SelectValue placeholder="Filtrar por Escola" />
                        </SelectTrigger>
                        <SelectContent>
                             <SelectItem value="all">Todas as Escolas</SelectItem>
                             <SelectItem value="school1">E.M. João Silva</SelectItem>
                             <SelectItem value="school2">E.E. Maria Aparecida</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </header>

            {/* KPI Cards */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                {kpiData.map((item) => (
                    <Card key={item.name}>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">{item.name}</CardTitle>
                            <item.icon className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className={`text-2xl font-bold ${item.changeType === 'negative' && item.name.includes('Risco') ? 'text-destructive' : ''}`}>{item.value}</div>
                            <p className="text-xs text-muted-foreground flex items-center">
                                <span className={`flex items-center ${item.changeType === 'positive' ? 'text-green-600' : item.changeType === 'negative' ? 'text-red-600' : ''}`}>
                                    {item.changeType === 'positive' ? <ArrowUp className="h-4 w-4" /> : item.changeType === 'negative' ? <ArrowDown className="h-4 w-4" /> : null}
                                    {item.change}
                                </span>
                                {' '} em relação ao último mês
                            </p>
                        </CardContent>
                    </Card>
                ))}
            </div>
            
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
                <Card className="lg:col-span-4">
                    <CardHeader>
                        <CardTitle>Frequência Média Mensal</CardTitle>
                    </CardHeader>
                    <CardContent className="pl-2">
                         <ResponsiveContainer width="100%" height={300}>
                            <LineChart data={attendanceData}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="month" />
                                <YAxis domain={[70, 100]} tickFormatter={(value) => `${value}%`} />
                                <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--background))', border: '1px solid hsl(var(--border))' }} />
                                <Line type="monotone" dataKey="Frequência" stroke="hsl(var(--accent))" strokeWidth={2} activeDot={{ r: 8, fill: 'hsl(var(--accent))' }} dot={{ fill: 'hsl(var(--accent))' }} />
                            </LineChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>
                 <Card className="lg:col-span-3">
                    <CardHeader>
                        <CardTitle>Turmas em Alerta</CardTitle>
                        <CardDescription>Turmas com indicadores que precisam de atenção.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {alertClasses.map((item, index) => (
                             <div key={index} className="flex items-center">
                                <div className="p-2 bg-destructive/10 rounded-full mr-3">
                                    <Bell className="h-5 w-5 text-destructive" />
                                </div>
                                <div>
                                    <p className="text-sm font-semibold">{item.name}</p>
                                    <p className="text-xs text-destructive">{item.reason}</p>
                                </div>
                            </div>
                        ))}
                    </CardContent>
                </Card>
            </div>

            {/* School Performance Table */}
            <Card>
                <CardHeader>
                    <CardTitle>Desempenho Consolidado por Escola</CardTitle>
                    <CardDescription>Visão geral do desempenho de cada escola da rede.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Nome da Escola</TableHead>
                                <TableHead className="text-center">% Frequência</TableHead>
                                <TableHead className="text-center">Média de Notas</TableHead>
                                <TableHead className="text-center">Alunos em Risco</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {schoolPerformance.map((school) => (
                                <TableRow key={school.name} className="cursor-pointer">
                                    <TableCell className="font-medium">{school.name}</TableCell>
                                    <TableCell className="text-center">{school.attendance}</TableCell>
                                    <TableCell className="text-center">{school.averageGrade}</TableCell>
                                    <TableCell className="text-center">{school.atRisk}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}
