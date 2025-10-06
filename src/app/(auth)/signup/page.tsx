
import { SignUpForm } from "@/components/auth/SignUpForm";
import Image from "next/image";
import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";


export default function SignUpPage() {
  return (
    <Card className="w-full max-w-md border">
      <CardHeader className="items-center text-center space-y-3">
        <Image src="https://dynamic.tiggomark.com.br/images/logo-nexus.png" alt="NexusKey Logo" width={40} height={40} />
        <CardTitle className="text-2xl font-bold tracking-tight">
          Crie sua Conta
        </CardTitle>
        <CardDescription>
          Comece a utilizar sua plataforma de negociação.
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-0">
        <SignUpForm />
        <p className="mt-6 text-center text-sm text-muted-foreground">
          Já tem uma conta?{" "}
          <Link href="/login" className="font-semibold text-primary hover:underline">
            Faça login
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
