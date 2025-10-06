"use client";

import { KanbanBoardClient } from "@/components/legado/board/KanbanBoardClient";
import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import { Loader2 } from 'lucide-react';

function BoardPageContent() {
    const searchParams = useSearchParams();
    const boardId = searchParams.get('boardId');

    if (!boardId) {
        // Handle case where boardId is missing
        return <div className="text-center p-8">ID do projeto não fornecido.</div>
    }

    return <KanbanBoardClient boardId={boardId} />;
}


export default function BoardPage() {
    return (
        <Suspense fallback={<div className="flex h-full items-center justify-center"><Loader2 className="h-8 w-8 animate-spin"/></div>}>
            <BoardPageContent />
        </Suspense>
    )
}
