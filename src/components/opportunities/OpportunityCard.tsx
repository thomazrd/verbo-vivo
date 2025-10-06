
"use client";

import Link from "next/link";
import { Card, CardHeader, CardTitle, CardContent, CardFooter, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowRight, LucideIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export interface Opportunity {
  id: string; // Added ID for routing
  type: string;
  title: string;
  description: string;
  icon: LucideIcon;
  details: { label: string; value: string }[];
  link?: string;
}

interface OpportunityCardProps {
  opportunity: Opportunity;
}

export function OpportunityCard({ opportunity }: OpportunityCardProps) {
  const { id, type, title, description, icon: Icon, details } = opportunity;
  
  // Conditionally set the link based on the opportunity type
  const isAuction = type.toLowerCase().includes('leilão');
  const link = isAuction ? `/auctions/board?boardId=${id}` : `/opportunities?opportunityId=${id}`;

  return (
    <Link href={link} className="group block h-full">
      <Card className="flex flex-col h-full hover:border-primary transition-colors">
        <CardHeader>
          <div className="flex justify-between items-start gap-4">
            <div className="space-y-1.5">
              <Badge variant="secondary">{type}</Badge>
              <CardTitle className="text-lg leading-tight group-hover:text-primary transition-colors">{title}</CardTitle>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 shrink-0">
              <Icon className="h-6 w-6 text-primary" />
            </div>
          </div>
        </CardHeader>
        <CardContent className="flex-grow">
          <CardDescription className="line-clamp-4">
            {description}
          </CardDescription>
          <div className="mt-4 pt-4 border-t space-y-2">
              {details.map((detail, index) => (
                  <div key={index} className="flex justify-between items-baseline text-sm">
                      <span className="text-muted-foreground">{detail.label}:</span>
                      <span className="font-semibold text-right">{detail.value}</span>
                  </div>
              ))}
          </div>
        </CardContent>
        <CardFooter>
          <div className="text-sm font-semibold text-primary flex items-center">
            Ver Detalhes
            <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
          </div>
        </CardFooter>
      </Card>
    </Link>
  );
}
