import {
  Home,
  Settings,
} from "lucide-react";
import type { TFunction } from 'i18next';

export const mainNavItems = (t: TFunction) => [
  { href: "/home", label: t('nav_home'), icon: Home },
];

export const secondaryNavItems = (t: TFunction) => [
    { href: "/settings", label: t('nav_settings'), icon: Settings },
];
