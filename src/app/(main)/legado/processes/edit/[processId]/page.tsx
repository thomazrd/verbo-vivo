
"use client";

import { ProcessBuilder } from "@/components/legado/processes/ProcessBuilder";
import { useParams } from "next/navigation";

export default function EditProcessPage() {
  const params = useParams();
  const processId = params.processId as string;

  return <ProcessBuilder processId={processId} />;
}
