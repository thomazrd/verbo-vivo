"use client";

import { UserProfileClient } from "@/components/profile/UserProfileClient";
import { useParams } from "next/navigation";

export default function UserProfilePage() {
    const params = useParams();
    const userId = params.userId as string;
    
    // O componente cliente cuidará de buscar os dados do usuário com base no ID
    return <UserProfileClient userId={userId} />;
}
