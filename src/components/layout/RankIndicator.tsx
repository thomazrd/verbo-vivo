
"use client";

import { useState } from 'react';
import { LucideIcon, Crown, Wallet, Eye, EyeOff } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Tooltip, TooltipProvider, TooltipTrigger, TooltipContent } from '../ui/tooltip';
import { Button } from '../ui/button';
import { useAuth } from '@/hooks/use-auth';

interface WalletBalanceIndicatorProps {
  isCollapsed: boolean;
}

const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(value);
}

export function RankIndicator({ isCollapsed }: WalletBalanceIndicatorProps) {
    const { userProfile } = useAuth();
    const [isVisible, setIsVisible] = useState(true);

    const balance = userProfile?.aiCredits ?? 0;
    const Icon = Wallet;
    const iconColor = "text-primary";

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
                        <p className="font-semibold">Saldo</p>
                        <p>{formatCurrency(balance)} CNT</p>
                    </TooltipContent>
                </Tooltip>
            </TooltipProvider>
        )
    }

  return (
    <div className="flex items-center gap-2 rounded-lg px-3 py-2 text-muted-foreground transition-all bg-accent/10 mx-2 my-1">
      <Icon className={cn("h-6 w-6 shrink-0", iconColor)} />
      <div className='flex flex-col flex-1 min-w-0'>
        <span className="text-xs text-foreground/80 leading-tight">Saldo CNT</span>
         <span className="text-base font-bold text-foreground leading-tight truncate">
            {isVisible ? `${formatCurrency(balance)}` : '•••••'}
         </span>
      </div>
       <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0" onClick={() => setIsVisible(!isVisible)}>
        {isVisible ? <EyeOff className="h-4 w-4"/> : <Eye className="h-4 w-4"/>}
       </Button>
    </div>
  );
}
