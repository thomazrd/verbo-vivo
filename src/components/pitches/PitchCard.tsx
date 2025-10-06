
"use client";

import type { Pitch } from "@/lib/types";
import Link from 'next/link';
import { Card, CardHeader, CardTitle, CardContent, CardFooter, CardDescription } from "@/components/ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { DollarSign, Percent, ChevronRight, Briefcase } from "lucide-react";

interface PitchCardProps {
    pitch: Pitch;
}

export function PitchCard({ pitch }: PitchCardProps) {
    
    const formatCurrency = (value: number) => {
        if (value >= 1_000_000) {
            return `R$ ${(value / 1_000_000).toFixed(1).replace('.',',')}M`;
        }
        if (value >= 1_000) {
            return `R$ ${(value / 1_000)}k`;
        }
        return `R$ ${value}`;
    }

    return (
        <Link href={`/pitches?pitchId=${pitch.id}`} className="group">
            <Card className="h-full flex flex-col hover:border-primary transition-colors">
                <CardHeader>
                    <div className="flex justify-between items-start">
                        <CardTitle className="text-lg line-clamp-2 group-hover:text-primary">{pitch.title}</CardTitle>
                         <div className="text-xs font-semibold px-2 py-1 rounded-full bg-secondary text-secondary-foreground flex items-center gap-1.5 shrink-0">
                            <Briefcase className="h-3 w-3" />
                            {pitch.sector}
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="flex-grow space-y-4">
                    <p className="text-sm text-muted-foreground line-clamp-3">{pitch.description}</p>
                    <div className="flex justify-around text-center border-t pt-4">
                        <div>
                            <p className="text-xs text-muted-foreground">Investimento</p>
                            <p className="font-bold text-primary">{formatCurrency(pitch.investmentSought)}</p>
                        </div>
                        <div>
                            <p className="text-xs text-muted-foreground">Equity</p>
                            <p className="font-bold text-primary">{pitch.equityOffered}%</p>
                        </div>
                    </div>
                </CardContent>
                <CardFooter className="flex justify-between items-center bg-muted/50 p-3">
                    <div className="flex items-center gap-2">
                        <Avatar className="h-8 w-8 border">
                            <AvatarImage src={pitch.creatorPhotoURL || ''} />
                            <AvatarFallback>{pitch.creatorName?.[0]}</AvatarFallback>
                        </Avatar>
                        <span className="text-xs font-medium text-muted-foreground">{pitch.creatorName}</span>
                    </div>
                    <ChevronRight className="h-5 w-5 text-muted-foreground group-hover:text-primary" />
                </CardFooter>
            </Card>
        </Link>
    )
}
