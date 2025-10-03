

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Briefcase,
  ChevronLeft,
  ChevronRight,
  Settings,
  MoreHorizontal, // Adicionado
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Button } from "../ui/button";
import { useTranslation } from "react-i18next";
import { mainNavItems, secondaryNavItems } from "./navigation-items";
import { RankIndicator } from "./RankIndicator";
import { useAuth } from "@/hooks/use-auth";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ScrollArea } from "../ui/scroll-area";


interface SidebarProps {
  isCollapsed: boolean;
  onToggle: () => void;
}

export function Sidebar({ isCollapsed, onToggle }: SidebarProps) {
  const pathname = usePathname();
  const { t } = useTranslation();
  const { userProfile } = useAuth();
  const appVersion = process.env.NEXT_PUBLIC_APP_VERSION;
  
  const allNavItems = mainNavItems(t);
  const allSecondaryItems = secondaryNavItems(t);
  const visibleNavItems = userProfile?.visibleNavItems && userProfile.visibleNavItems.length > 0
    ? allNavItems.filter(item => userProfile.visibleNavItems!.includes(item.href))
    : allNavItems;

  const hiddenNavItems = allSecondaryItems.filter(item => !visibleNavItems.find(v => v.href === item.href) && item.href !== '/settings');


  return (
    <nav
      aria-label="Navegação Principal"
      className={cn(
        "hidden md:fixed md:inset-y-0 md:left-0 md:z-20 md:flex md:flex-col border-e bg-background transition-[width] duration-300 ease-in-out",
        isCollapsed ? "md:w-[68px]" : "md:w-[220px] lg:w-[280px]"
      )}
    >
      <div className="flex h-full max-h-screen flex-col gap-2">
        <div className="flex h-16 items-center border-b px-4 lg:px-6 shrink-0">
          <Link href="/home" className="flex items-center gap-2 font-semibold">
            <Briefcase className="h-6 w-6 text-primary" />
            {!isCollapsed && <span className="">Aura</span>}
          </Link>
        </div>

        <RankIndicator 
            isCollapsed={isCollapsed}
        />

        <div className="flex-1 overflow-y-auto overflow-x-hidden">
          <TooltipProvider delayDuration={0}>
            <ul className="grid items-start px-2 text-sm font-medium lg:px-4 gap-1 py-4">
              {visibleNavItems.map((item) => (
                <li key={item.href}>
                  {isCollapsed ? (
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Link
                          href={item.href}
                          className={cn(
                            "flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:text-primary md:h-8 md:w-8",
                            pathname.startsWith(item.href) && "bg-muted text-primary"
                          )}
                        >
                          <item.icon className="h-5 w-5" />
                          <span className="sr-only">{item.label}</span>
                        </Link>
                      </TooltipTrigger>
                      <TooltipContent side="right">{item.label}</TooltipContent>
                    </Tooltip>
                  ) : (
                    <Link
                      href={item.href}
                      className={cn(
                        "flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary",
                        pathname.startsWith(item.href) && "bg-muted text-primary"
                      )}
                    >
                      <item.icon className="h-4 w-4" />
                      {item.label}
                    </Link>
                  )}
                </li>
              ))}
               <li>
                {isCollapsed ? (
                   <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                         <Tooltip>
                            <TooltipTrigger asChild>
                                <button className="flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:text-primary md:h-8 md:w-8 w-full">
                                    <MoreHorizontal className="h-5 w-5" />
                                </button>
                            </TooltipTrigger>
                            <TooltipContent side="right">Mais Ferramentas</TooltipContent>
                        </Tooltip>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent side="right" align="start">
                        {hiddenNavItems.map(item => (
                            <DropdownMenuItem key={item.href} asChild>
                                <Link href={item.href} className="flex items-center gap-2">
                                    <item.icon className="h-4 w-4" />
                                    <span>{item.label}</span>
                                </Link>
                            </DropdownMenuItem>
                        ))}
                      </DropdownMenuContent>
                  </DropdownMenu>
                ) : (
                  <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                          <button className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary w-full">
                              <MoreHorizontal className="h-4 w-4" />
                              Mais Ferramentas
                          </button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent>
                          {hiddenNavItems.map(item => (
                            <DropdownMenuItem key={item.href} asChild>
                                <Link href={item.href} className="flex items-center gap-2">
                                    <item.icon className="h-4 w-4" />
                                    <span>{item.label}</span>
                                </Link>
                            </DropdownMenuItem>
                        ))}
                      </DropdownMenuContent>
                  </DropdownMenu>
                )}
              </li>
            </ul>
             <ul className="grid items-start px-2 text-sm font-medium lg:px-4 gap-1 py-4 mt-auto border-t">
              {secondaryNavItems(t).map((item) => {
                  if (item.href === '/settings') {
                    return (
                        <li key={item.href}>
                        {isCollapsed ? (
                            <Tooltip>
                            <TooltipTrigger asChild>
                                <Link
                                href={item.href}
                                className={cn(
                                    "flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:text-primary md:h-8 md:w-8",
                                    pathname.startsWith(item.href) && "bg-muted text-primary"
                                )}
                                >
                                <item.icon className="h-5 w-5" />
                                <span className="sr-only">{item.label}</span>
                                </Link>
                            </TooltipTrigger>
                            <TooltipContent side="right">{item.label}</TooltipContent>
                            </Tooltip>
                        ) : (
                            <Link
                            href={item.href}
                            className={cn(
                                "flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary",
                                pathname.startsWith(item.href) && "bg-muted text-primary"
                            )}
                            >
                            <item.icon className="h-4 w-4" />
                            {item.label}
                            </Link>
                        )}
                        </li>
                    )
                  }
                  return null;
              })}
            </ul>
          </TooltipProvider>
        </div>
        <div className="mt-auto p-4 space-y-2 border-t">
           {appVersion && (
            <div className={cn("text-center text-xs text-muted-foreground font-mono", isCollapsed && "hidden")}>
                {t('version_label')}: {appVersion}
            </div>
           )}
           <Button variant="outline" size="icon" className="w-full h-9" onClick={onToggle} aria-label={isCollapsed ? 'Expandir barra lateral' : 'Recolher barra lateral'}>
            {isCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </Button>
        </div>
      </div>
    </nav>
  );
}
