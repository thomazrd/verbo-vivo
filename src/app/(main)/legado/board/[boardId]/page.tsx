
"use client";

import { AuctionDetailClient } from "@/components/auctions/board/AuctionDetailClient";
import { useParams } from "next/navigation";

export default function AuctionBoardPage() {
  const params = useParams();
  const boardId = params.boardId as string;

  return <AuctionDetailClient auctionId={boardId} />;
}
