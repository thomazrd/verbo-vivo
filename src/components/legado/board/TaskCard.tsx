
"use client";

import type { LegadoTask } from "@/lib/types";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Bot, User, Loader2, CheckCircle, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface TaskCardProps {
  task: LegadoTask;
  onClick: () => void;
}

export function TaskCard({ task, onClick }: TaskCardProps) {

  const statusMap = {
    PENDING: { icon: Loader2, text: "Processando", color: "text-blue-600", animate: true },
    RUNNING: { icon: Loader2, text: "Processando", color: "text-blue-600", animate: true },
    COMPLETED: { icon: CheckCircle, text: "Concluído", color: "text-green-600" },
    FAILED: { icon: XCircle, text: "Falhou", color: "text-destructive" },
  };

  const statusInfo = task.automationStatus !== 'IDLE' ? statusMap[task.automationStatus] : null;

  return (
    <Card className="hover:bg-card/90 cursor-pointer" onClick={onClick}>
      <CardContent className="p-3">
        <p className="font-medium text-sm text-foreground">{task.title}</p>
        
      </CardContent>
       {statusInfo && (
          <CardFooter className="p-3 pt-0">
            <div className={cn("flex items-center gap-1.5 text-xs", statusInfo.color)}>
              <statusInfo.icon className={cn("h-3.5 w-3.5", statusInfo.animate && "animate-spin")} />
              <span>{statusInfo.text}</span>
            </div>
          </CardFooter>
        )}
    </Card>
  );
}
