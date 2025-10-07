
"use client";

import Link from "next/link";
import { Card, CardHeader, CardTitle, CardContent, CardFooter, CardDescription } from "@/components/ui/card";
import { ArrowRight, LucideIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import Image from 'next/image';

export interface Opportunity {
  id: string;
  type: string;
  title: string;
  description: string;
  icon: LucideIcon;
  details: { label: string; value: string }[];
  link?: string;
  imageUrl?: string;
  value: number; // For sorting and filtering
  createdAt: Date;
}

interface OpportunityCardProps {
  opportunity: Opportunity;
}

export function OpportunityCard({ opportunity }: OpportunityCardProps) {
  const { id, type, title, description, icon: Icon, details, imageUrl } = opportunity;
  
  const isAuction = type.toLowerCase().includes('leilão');
  const link = isAuction ? `/auctions/board/${id}` : `/opportunities?opportunityId=${id}`;

  return (
    <Link href={link} className="group block h-full">
      <Card className="flex flex-col h-full hover:shadow-md hover:border-primary transition-all duration-300 ease-in-out">
        <CardHeader className="flex-row items-start gap-4 space-y-0 pb-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 shrink-0">
              <Icon className="h-6 w-6 text-primary" />
            </div>
            <div>
              <CardTitle className="text-base leading-tight mb-1 group-hover:text-primary transition-colors">{title}</CardTitle>
              <Badge variant="secondary">{type}</Badge>
            </div>
        </CardHeader>
        <CardContent className="flex-grow space-y-3">
          {details.map((detail) => (
            <div key={detail.label} className="flex justify-between items-baseline text-sm">
              <span className="text-muted-foreground">{detail.label}:</span>
              <span className="font-semibold text-right">{detail.value}</span>
            </div>
          ))}
        </CardContent>
        <CardFooter>
          <div className="text-sm font-semibold text-primary/80 group-hover:text-primary flex items-center transition-colors">
            Ver mais
            <ArrowRight className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-1" />
          </div>
        </CardFooter>
      </Card>
    </Link>
  );
}
