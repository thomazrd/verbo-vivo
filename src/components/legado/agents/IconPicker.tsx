
"use client";

import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";
import * as Icons from "lucide-react";

interface IconPickerProps {
  value: string;
  onChange: (iconName: string) => void;
}

const availableIcons: (keyof typeof Icons)[] = [
  "Bot", "User", "Briefcase", "BookCheck", "Lightbulb", "Gavel",
  "PenSquare", "Code", "PieChart", "BarChart", "ClipboardList", "Mail",
  "Search", "Cloud", "Database", "FileText", "Image", "Video",
];

export function IconPicker({ value, onChange }: IconPickerProps) {
  const SelectedIcon = (Icons as any)[value] || Icons.Bot;

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" size="icon" className="h-14 w-14 shrink-0">
          <SelectedIcon className="h-7 w-7" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-64 p-2">
        <ScrollArea className="h-64">
          <div className="grid grid-cols-5 gap-1">
            {availableIcons.map((iconName) => {
              const Icon = (Icons as any)[iconName];
              return (
                <Button
                  key={iconName}
                  variant={value === iconName ? "secondary" : "ghost"}
                  size="icon"
                  className="h-10 w-10"
                  onClick={() => onChange(iconName)}
                >
                  <Icon className="h-5 w-5" />
                </Button>
              );
            })}
          </div>
        </ScrollArea>
      </PopoverContent>
    </Popover>
  );
}
