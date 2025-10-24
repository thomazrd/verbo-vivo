
"use client"
import { LoginForm } from "@/components/auth/LoginForm";
import { Briefcase, BookLock } from "lucide-react";
import Link from 'next/link';
import Image from 'next/image';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Suspense } from 'react';

function LoginPageContent() {
  return (
    <div className="flex flex-col items-center justify-center text-center space-y-6 w-full max-w-md">
        <div className="flex flex-col items-center gap-2">
            <BookLock className="h-12 w-12 text-primary"/>
            <h1 className="text-4xl font-bold font-display tracking-tight">Educação 360</h1>
            <h3 className="text-lg text-foreground/80 font-sans">Conectando o futuro da educação.</h3>
        </div>
        <Card className="w-full text-left bg-background/80 border">
            <CardContent className="pt-6">
                <LoginForm />
            </CardContent>
        </Card>
        <p className="text-sm text-muted-foreground">
            Problemas com o acesso? Entre em contato com a secretaria da sua escola.
        </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div>Carregando...</div>}>
      <LoginPageContent />
    </Suspense>
  )
}
