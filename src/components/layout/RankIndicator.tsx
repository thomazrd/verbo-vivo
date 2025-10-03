
"use client";

import { LucideIcon, Crown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipProvider, TooltipTrigger, TooltipContent } from '../ui/tooltip';
import { Button } from '../ui/button';
import { useTranslation } from 'react-i18next';

interface RankIndicatorProps {
  isCollapsed: boolean;
}

export function RankIndicator({ isCollapsed }: RankIndicatorProps) {
    const { t } = useTranslation();

    const rankName = "Membro Premium";
    const negotiations = 54;
    const Icon = Crown;
    const iconColor = "text-amber-500";

    if (isCollapsed) {
        return (
            <TooltipProvider>
                <Tooltip>
                    <TooltipTrigger asChild>
                        <div className="px-2 py-2">
                            <Button variant="ghost" size="icon" className="w-full h-auto p-2">
                                <Icon className={cn("h-6 w-6", iconColor)} />
                            </Button>
                        </div>
                    </TooltipTrigger>
                    <TooltipContent side="right">
                        <p className="font-semibold">{rankName}</p>
                        <p>{negotiations} negociações</p>
                    </TooltipContent>
                </Tooltip>
            </TooltipProvider>
        )
    }

  return (
    <div className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all bg-accent/10 mx-2 my-1">
      <Icon className={cn("h-6 w-6 shrink-0", iconColor)} />
      <div className='flex flex-col'>
        <span className="text-base font-bold text-foreground leading-tight">{rankName}</span>
        <span className="text-xs text-foreground/80">{negotiations} negociações</span>
      </div>
    </div>
  );
}
