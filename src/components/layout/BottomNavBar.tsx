
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookMarked, Swords, Home, NotebookText } from "lucide-react";
import { cn } from "@/lib/utils";
import { useTranslation } from "react-i18next";

export function BottomNavBar() {
  const pathname = usePathname();
  const { t } = useTranslation();

  const navItems = [
    { href: "/home", label: t('nav_home'), icon: Home },
    { href: "/battle-plans", label: t('nav_training'), icon: Swords },
    { href: "/bible", label: t('nav_bible_reader'), icon: BookMarked },
    { href: "/journal", label: t('nav_journal'), icon: NotebookText },
  ];

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-background border-t z-40">
      <nav className="grid h-full grid-cols-4 items-center">
        {navItems.map((item) => {
          const isActive = pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center justify-center gap-1 text-xs font-medium h-full",
                isActive ? "text-primary" : "text-muted-foreground"
              )}
            >
              <item.icon className="h-5 w-5" />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
