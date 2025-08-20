"use client";

import { KanbanBoardClient } from "@/components/legado/board/KanbanBoardClient";
import { useParams } from "next/navigation";

export default function LegadoBoardPage() {
  const params = useParams();
  const boardId = params.boardId as string;

  return <KanbanBoardClient boardId={boardId} />;
}
