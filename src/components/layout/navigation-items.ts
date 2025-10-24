import {
  Home,
  Settings,
  LayoutDashboard,
  FilePlus2,
  BookUser,
  Users
} from "lucide-react";
import type { TFunction } from 'i18next';

export const mainNavItems = (t: TFunction) => [
  { href: "/dashboard/gestor", label: 'Painel do Gestor', icon: LayoutDashboard },
  { href: "/cadastros", label: 'Gerenciar Cadastros', icon: FilePlus2 },
  { href: "/professor/dashboard", label: 'Painel do Professor', icon: BookUser },
  { href: "/pais/dashboard", label: 'Painel dos Pais', icon: Users },
];

export const secondaryNavItems = (t: TFunction) => [
    { href: "/settings", label: t('nav_settings'), icon: Settings },
];
