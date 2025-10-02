
"use client";

import { Card, CardHeader, CardTitle, CardContent, CardFooter, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowRight, LucideIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export interface Opportunity {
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
  const { type, title, description, icon: Icon, details, link = "#" } = opportunity;
  return (
    <Card className="flex flex-col h-full hover:border-primary transition-colors">
      <CardHeader>
        <div className="flex justify-between items-start gap-4">
          <div className="space-y-1.5">
            <Badge variant="secondary">{type}</Badge>
            <CardTitle className="text-lg leading-tight">{title}</CardTitle>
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
        <Button className="w-full">
          Ver Detalhes
          <ArrowRight className="ml-2 h-4 w-4" />
        </Button>
      </CardFooter>
    </Card>
  );
}
