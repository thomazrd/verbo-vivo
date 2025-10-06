

import { type ReactNode } from 'react';
import Image from 'next/image';
import { Manrope } from "next/font/google";
import { cn } from '@/lib/utils';

const fontSerif = Manrope({
  subsets: ["latin"],
  variable: "--font-serif",
});


export default function PonteLayout({ children }: { children: ReactNode }) {
  return (
    <div className={cn("min-h-screen", fontSerif.variable)}>
      <header className="py-4 border-b bg-background">
        <div className="container mx-auto flex items-center gap-2">
            <Image src="https://dynamic.tiggomark.com.br/images/logo-nexus.png" alt="NexusKey Logo" width={32} height={32} />
            <span className="font-semibold">NexusKey</span>
        </div>
      </header>
      <main className="bg-slate-50 font-serif">
        {children}
      </main>
      <footer className="py-8 bg-slate-100 border-t">
        <div className="container mx-auto text-center text-sm text-muted-foreground">
            <p>&copy; {new Date().getFullYear()} NexusKey. Todos os direitos reservados.</p>
        </div>
      </footer>
    </div>
  );
}
