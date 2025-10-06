import { AuctionDetailClient } from "@/components/auctions/board/AuctionDetailClient";

// Esta página agora é um Server Component simples que renderiza um Client Component.
export default function AuctionDetailPage() {
    // A lógica para obter o ID foi movida para o AuctionDetailClient.
    return <AuctionDetailClient />;
}
