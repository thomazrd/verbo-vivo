
"use client";

import Link from "next/link";
import { Card, CardHeader, CardTitle, CardContent, CardFooter, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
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
      <Card className="flex flex-col h-full hover:shadow-md transition-colors duration-300 ease-in-out">
        {imageUrl && (
            <div className="aspect-video w-full relative overflow-hidden rounded-t-lg">
                <Image
                    src={imageUrl}
                    alt={title}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-300"
                    data-ai-hint="opportunity image"
                />
            </div>
        )}
        <CardHeader>
          <Badge variant="secondary" className="w-fit mb-2">{type}</Badge>
          <CardTitle className="text-lg leading-tight group-hover:text-primary transition-colors">{title}</CardTitle>
        </CardHeader>
        <CardContent className="flex-grow">
          <CardDescription className="line-clamp-3">
            {description}
          </CardDescription>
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
