"use client";

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { LucideIcon } from "lucide-react";

interface StatCardProps {
    title: string;
    value: string;
    icon: LucideIcon;
    valueIcon?: LucideIcon;
}

export function StatCard({ title, value, icon: Icon, valueIcon: ValueIcon }: StatCardProps) {
    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{title}</CardTitle>
                <Icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold flex items-center gap-1.5">
                    {ValueIcon && <ValueIcon className="h-5 w-5 text-amber-500 fill-amber-500" />}
                    <span>{value}</span>
                </div>
            </CardContent>
        </Card>
    );
}
