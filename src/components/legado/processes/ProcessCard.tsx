
"use client";

import type { LegadoProcess } from "@/lib/types";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Edit, Trash2, ListChecks } from "lucide-react";
import { useRouter } from "next/navigation";

interface ProcessCardProps {
  process: LegadoProcess;
  onDelete: () => void;
}

export function ProcessCard({ process, onDelete }: ProcessCardProps) {
  const router = useRouter();

  const handleEdit = () => {
    router.push(`/legado/processes/edit/${process.id}`);
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{process.name}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <ListChecks className="h-4 w-4" />
            <span>{process.stages.length} etapa(s)</span>
        </div>
      </CardContent>
      <CardFooter className="justify-end gap-2">
        <Button variant="outline" size="sm" onClick={handleEdit}>
          <Edit className="mr-2 h-4 w-4" /> Editar
        </Button>
        <Button variant="destructive" size="sm" onClick={onDelete}>
          <Trash2 className="mr-2 h-4 w-4" /> Excluir
        </Button>
      </CardFooter>
    </Card>
  );
}
