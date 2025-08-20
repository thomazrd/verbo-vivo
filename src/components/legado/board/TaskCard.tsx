
"use client";

import type { LegadoTask } from "@/lib/types";
import { Card, CardContent } from "@/components/ui/card";
import { Bot, User } from "lucide-react";

interface TaskCardProps {
  task: LegadoTask;
  onClick: () => void;
}

export function TaskCard({ task, onClick }: TaskCardProps) {
  const hasAutomation = task.automationStatus !== 'IDLE';

  return (
    <Card className="hover:bg-card/90 cursor-pointer" onClick={onClick}>
      <CardContent className="p-3">
        <p className="font-medium text-sm text-foreground">{task.title}</p>
        <div className="flex items-center justify-between mt-2">
            <div className="flex items-center gap-2">
                 {hasAutomation && (
                    <div className="flex items-center gap-1 text-xs text-blue-600">
                        <Bot className="h-3 w-3" />
                        <span>Automação</span>
                    </div>
                )}
            </div>
             {task.assignedTo && (
                <div className="h-6 w-6 rounded-full bg-muted border flex items-center justify-center" title={`Responsável: ${task.assignedTo}`}>
                    <User className="h-4 w-4 text-muted-foreground"/>
                </div>
             )}
        </div>
      </CardContent>
    </Card>
  );
}
