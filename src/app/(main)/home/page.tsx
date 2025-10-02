
"use client";

import { useAuth } from "@/hooks/use-auth";
import { HomePageSkeleton } from "@/components/home/HomePageSkeleton";
import { WelcomeHeader } from "@/components/home/WelcomeHeader";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertTriangle, CalendarPlus, Gavel, Presentation, Target, Landmark, ChevronRight } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import Link from "next/link";

interface Feature {
  icon: React.ElementType;
  title: string;
  description: string;
  linkTo: string;
}

const features: Feature[] = [
  {
    icon: Target,
    title: "Acessar Oportunidades",
    description: "Explore um feed curado de negócios, investimentos e parcerias estratégicas.",
    linkTo: "/opportunities",
  },
  {
    icon: Gavel,
    title: "Leilão Online",
    description: "Crie ou participe de leilões exclusivos para negociar ativos de alto valor com segurança e transparência.",
    linkTo: "/auctions/dashboard",
  },
  {
    icon: Presentation,
    title: "Cadastrar Pitch de Vendas",
    description: "Apresente sua proposta de negócio ou produto para uma rede qualificada de investidores e parceiros.",
    linkTo: "/pitches/create",
  },
  {
    icon: Landmark,
    title: "Cadastrar Interesse de Ativos",
    description: "Registre seu interesse na compra ou venda de ativos específicos, de imóveis a commodities de luxo.",
    linkTo: "/home",
  },
   {
    icon: CalendarPlus,
    title: "Criar Eventos de Networking",
    description: "Organize encontros, masterminds e eventos exclusivos para expandir sua rede de influência.",
    linkTo: "/events/create",
  },
];


export default function HomePage() {
  const { userProfile, loading } = useAuth();
  const { t } = useTranslation();

  if (loading) {
    return <HomePageSkeleton />;
  }

  if (!userProfile) {
    return (
      <div className="flex items-center justify-center h-full">
        <Alert variant="destructive" className="max-w-md">
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle>{t('toast_data_error_title')}</AlertTitle>
            <AlertDescription>
              {t('toast_data_error_desc')}
            </AlertDescription>
        </Alert>
      </div>
    )
  }

  return (
    <div className="container mx-auto max-w-7xl py-8 px-4 space-y-8">
      <WelcomeHeader userName={userProfile.displayName || t('default_username')} />
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {features.map((feature) => {
          const Icon = feature.icon;
          return (
            <Link href={feature.linkTo} key={feature.title} className="group block h-full">
              <Card className="flex flex-col h-full hover:border-primary/50 transition-colors">
                <CardHeader className="flex-row items-start gap-4 space-y-0">
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 shrink-0">
                    <Icon className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <CardTitle>{feature.title}</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="flex-grow">
                  <CardDescription>{feature.description}</CardDescription>
                </CardContent>
                 <CardFooter>
                  <div className="flex items-center text-sm font-semibold text-primary/80 group-hover:text-primary transition-colors">
                      Acessar
                      <ChevronRight className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </div>
                </CardFooter>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
