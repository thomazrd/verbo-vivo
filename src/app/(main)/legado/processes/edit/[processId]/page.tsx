
"use client";

import { ProcessBuilder } from "@/components/auctions/processes/ProcessBuilder";
import { useParams } from "next/navigation";

// THIS PAGE IS DEPRECATED AND WILL BE REPLACED BY THE AUCTIONS FEATURE.
// It is kept for reference during transition.
export default function EditProcessPage() {
  const params = useParams();
  const processId = params.processId as string;

  return <ProcessBuilder processId={processId} />;
}
