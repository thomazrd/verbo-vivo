
"use client";

import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { Check } from 'lucide-react';

export interface Filters {
  types: string[];
  minVal: string;
  maxVal: string;
  sortBy: 'recent' | 'oldest' | 'highest_value' | 'lowest_value';
}

interface FilterModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApplyFilters: (filters: Filters) => void;
  currentFilters: Filters;
  allTypes: string[];
}

export function FilterModal({ isOpen, onClose, onApplyFilters, currentFilters, allTypes }: FilterModalProps) {
  const [localFilters, setLocalFilters] = useState<Filters>(currentFilters);

  useEffect(() => {
    setLocalFilters(currentFilters);
  }, [currentFilters, isOpen]);

  const handleTypeClick = (type: string) => {
    setLocalFilters(prev => {
      const newTypes = prev.types.includes(type)
        ? prev.types.filter(t => t !== type)
        : [...prev.types, type];
      return { ...prev, types: newTypes };
    });
  };

  const handleApply = () => {
    onApplyFilters(localFilters);
    onClose();
  };

  const handleClear = () => {
    const clearedFilters = {
        types: [],
        minVal: '',
        maxVal: '',
        sortBy: 'recent' as const,
    };
    setLocalFilters(clearedFilters);
    onApplyFilters(clearedFilters);
    onClose();
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Filtros Avançados</DialogTitle>
          <DialogDescription>
            Refine sua busca para encontrar a oportunidade perfeita.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4 space-y-6 max-h-[70vh] overflow-y-auto pr-2">
          {/* Filter by Type */}
          <div>
            <Label className="font-semibold">Tipo de Oportunidade</Label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-2">
              {allTypes.map(type => (
                <Card
                  key={type}
                  onClick={() => handleTypeClick(type)}
                  className={cn(
                    'cursor-pointer transition-all',
                    localFilters.types.includes(type)
                      ? 'border-primary ring-2 ring-primary/50'
                      : 'hover:border-primary/50'
                  )}
                >
                  <CardContent className="p-3 flex items-center justify-between text-sm font-medium">
                    <span>{type}</span>
                    {localFilters.types.includes(type) && <Check className="h-4 w-4 text-primary" />}
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
          
          {/* Filter by Value */}
          <div>
             <Label className="font-semibold">Valor</Label>
             <div className="grid grid-cols-2 gap-4 mt-2">
                <Input 
                    type="number" 
                    placeholder="Valor Mínimo"
                    value={localFilters.minVal}
                    onChange={e => setLocalFilters(f => ({...f, minVal: e.target.value}))}
                />
                <Input 
                    type="number" 
                    placeholder="Valor Máximo"
                    value={localFilters.maxVal}
                    onChange={e => setLocalFilters(f => ({...f, maxVal: e.target.value}))}
                />
             </div>
          </div>

          {/* Sort By */}
           <div>
             <Label className="font-semibold">Ordenar Por</Label>
             <Select
                value={localFilters.sortBy}
                onValueChange={(value) => setLocalFilters(f => ({...f, sortBy: value as Filters['sortBy']}))}
             >
                <SelectTrigger className="mt-2">
                    <SelectValue placeholder="Ordenar por..." />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="recent">Mais Recentes</SelectItem>
                    <SelectItem value="oldest">Mais Antigas</SelectItem>
                    <SelectItem value="highest_value">Maior Valor</SelectItem>
                    <SelectItem value="lowest_value">Menor Valor</SelectItem>
                </SelectContent>
             </Select>
          </div>

        </div>
        <DialogFooter className="flex-col-reverse sm:flex-row sm:justify-between w-full">
            <Button variant="ghost" onClick={handleClear}>Limpar Filtros</Button>
            <div className="flex gap-2">
                <Button variant="outline" onClick={onClose}>Cancelar</Button>
                <Button onClick={handleApply}>Aplicar Filtros</Button>
            </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
