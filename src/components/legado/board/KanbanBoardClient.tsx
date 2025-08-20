
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import { db } from "@/lib/firebase";
import { doc, onSnapshot, collection, query, orderBy, getDocs, where } from "firebase/firestore";
import type { LegadoBoard, LegadoProcess, LegadoAgent, LegadoTask } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, ArrowLeft, Settings } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TaskCard } from "./TaskCard";
import { CreateTaskModal } from "./CreateTaskModal";
import { TaskDetailModal } from "./TaskDetailModal";

function BoardSkeleton() {
    return (
        <div className="p-4 sm:p-6 space-y-4 animate-pulse">
            <div className="flex items-center gap-4">
                <Skeleton className="h-9 w-9"/>
                <Skeleton className="h-8 w-48" />
            </div>
            <Skeleton className="h-10 w-full" />
            <div className="grid grid-cols-3 gap-4 pt-4">
                <div className="space-y-3">
                    <Skeleton className="h-40 w-full" />
                    <Skeleton className="h-40 w-full" />
                </div>
                <div className="space-y-3">
                    <Skeleton className="h-40 w-full" />
                </div>
                <div className="space-y-3">
                    <Skeleton className="h-40 w-full" />
                    <Skeleton className="h-40 w-full" />
                    <Skeleton className="h-40 w-full" />
                </div>
            </div>
        </div>
    )
}

export function KanbanBoardClient({ boardId }: { boardId: string }) {
    const { user, loading: authLoading } = useAuth();
    const router = useRouter();
    const [board, setBoard] = useState<LegadoBoard | null>(null);
    const [process, setProcess] = useState<LegadoProcess | null>(null);
    const [allProcesses, setAllProcesses] = useState<LegadoProcess[]>([]);
    const [agents, setAgents] = useState<LegadoAgent[]>([]);
    const [tasks, setTasks] = useState<LegadoTask[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [selectedTask, setSelectedTask] = useState<LegadoTask | null>(null);

    useEffect(() => {
        if (!user) return;
        
        let unsubProcess: () => void = () => {};
        
        const boardRef = doc(db, 'legadoBoards', boardId);
        const unsubBoard = onSnapshot(boardRef, (docSnap) => {
            if (docSnap.exists() && docSnap.data().ownerId === user.uid) {
                const boardData = { id: docSnap.id, ...docSnap.data() } as LegadoBoard;
                setBoard(boardData);

                // Fetch associated process
                const processRef = doc(db, 'legadoProcesses', boardData.processId);
                unsubProcess = onSnapshot(processRef, (procSnap) => {
                    if (procSnap.exists()) {
                        setProcess({ id: procSnap.id, ...procSnap.data() } as LegadoProcess);
                    } else {
                        setProcess(null);
                    }
                });
            } else {
                setBoard(null);
                setIsLoading(false);
            }
        });

        // Fetch tasks
        const tasksQuery = query(collection(db, `legadoBoards/${boardId}/tasks`), orderBy('createdAt', 'desc'));
        const unsubTasks = onSnapshot(tasksQuery, (querySnapshot) => {
            const boardTasks = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as LegadoTask));
            setTasks(boardTasks);
            setIsLoading(false);
        });

        // Fetch all user agents for the automation selectors
        const agentsQuery = query(collection(db, `legadoAgents`), where('creatorId', '==', user.uid));
        const unsubAgents = onSnapshot(agentsQuery, (snapshot) => {
            setAgents(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as LegadoAgent)));
        });

        // Fetch all user processes for the automation selectors
        const processesQuery = query(collection(db, `legadoProcesses`), where('creatorId', '==', user.uid));
        const unsubAllProcesses = onSnapshot(processesQuery, (snapshot) => {
            setAllProcesses(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as LegadoProcess)));
        });

        return () => {
            unsubBoard();
            unsubTasks();
            unsubProcess();
            unsubAgents();
            unsubAllProcesses();
        };

    }, [boardId, user]);


    if (isLoading || authLoading) {
        return <BoardSkeleton />;
    }

    if (!board) {
        return <div className="text-center p-8">Projeto não encontrado ou acesso negado.</div>;
    }
    
    if (!process) {
        return <div className="text-center p-8">Processo associado a este projeto não encontrado.</div>;
    }
    
    const stages = process.stages || [];

    return (
        <div className="flex flex-col h-full">
             <header className="p-4 border-b bg-background/80 backdrop-blur-sm sticky top-0 z-10">
                <div className="flex items-center gap-4 justify-between">
                    <div className="flex items-center gap-4 flex-1 min-w-0">
                        <Button variant="outline" size="icon" className="h-9 w-9 shrink-0" onClick={() => router.push('/legado/dashboard')}>
                            <ArrowLeft className="h-5 w-5" />
                        </Button>
                        <div className="min-w-0">
                            <h1 className="text-xl font-bold truncate">{board.name}</h1>
                            <p className="text-sm text-muted-foreground truncate">{board.purpose || "Sem propósito definido"}</p>
                        </div>
                    </div>
                    <Button variant="outline" size="sm" onClick={() => router.push(`/legado/processes/edit/${board.processId}`)}>
                        <Settings className="mr-2 h-4 w-4" />
                        Configurar
                    </Button>
                </div>
            </header>

            <main className="flex-1 overflow-auto">
                {/* Mobile/Tablet View with Tabs */}
                <div className="p-4 md:hidden">
                    <Tabs defaultValue={stages[0]?.id}>
                        <TabsList className="grid w-full" style={{ gridTemplateColumns: `repeat(${stages.length}, 1fr)`}}>
                            {stages.map(stage => (
                                <TabsTrigger key={stage.id} value={stage.id}>{stage.name}</TabsTrigger>
                            ))}
                        </TabsList>
                        {stages.map(stage => (
                            <TabsContent key={stage.id} value={stage.id} className="mt-4 space-y-3">
                                {tasks.filter(t => t.stageId === stage.id).map(task => (
                                    <TaskCard key={task.id} task={task} onClick={() => setSelectedTask(task)} />
                                ))}
                                {tasks.filter(t => t.stageId === stage.id).length === 0 && (
                                    <div className="text-center py-8 text-muted-foreground text-sm">Nenhuma tarefa aqui.</div>
                                )}
                            </TabsContent>
                        ))}
                    </Tabs>
                </div>

                {/* Desktop View with Columns */}
                <div className="hidden md:flex gap-4 p-4 h-full">
                    {stages.map(stage => (
                        <div key={stage.id} className="w-72 lg:w-80 flex-shrink-0 bg-muted rounded-lg flex flex-col">
                            <h2 className="font-semibold p-3 border-b">{stage.name}</h2>
                            <div className="flex-1 overflow-y-auto p-3 space-y-3">
                                {tasks.filter(t => t.stageId === stage.id).map(task => (
                                    <TaskCard key={task.id} task={task} onClick={() => setSelectedTask(task)} />
                                ))}
                                {tasks.filter(t => t.stageId === stage.id).length === 0 && (
                                     <div className="text-center py-8 text-muted-foreground text-sm">Nenhuma tarefa aqui.</div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </main>
             <Button 
                onClick={() => setIsCreateModalOpen(true)}
                className="fixed bottom-6 right-6 h-14 w-14 rounded-full shadow-lg z-10"
             >
                <Plus className="h-6 w-6" />
                <span className="sr-only">Adicionar Nova Tarefa</span>
            </Button>
            <CreateTaskModal 
                isOpen={isCreateModalOpen}
                onClose={() => setIsCreateModalOpen(false)}
                boardId={boardId}
                stages={stages}
            />
            {selectedTask && (
                 <TaskDetailModal
                    isOpen={!!selectedTask}
                    onClose={() => setSelectedTask(null)}
                    task={selectedTask}
                    boardId={boardId}
                    process={process}
                    allProcesses={allProcesses}
                    agents={agents}
                />
            )}
        </div>
    );
}
