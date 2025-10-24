import {
  Home,
  Settings,
  LayoutDashboard,
  FilePlus2,
} from "lucide-react";
import type { TFunction } from 'i18next';

export const mainNavItems = (t: TFunction) => [
  { href: "/dashboard/gestor", label: 'Painel do Gestor', icon: LayoutDashboard },
  { href: "/cadastros", label: 'Gerenciar Cadastros', icon: FilePlus2 },
];

export const secondaryNavItems = (t: TFunction) => [
    { href: "/settings", label: t('nav_settings'), icon: Settings },
];
