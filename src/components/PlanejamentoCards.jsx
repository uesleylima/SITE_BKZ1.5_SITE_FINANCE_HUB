import React, { memo } from 'react';
import { cn } from '@/lib/utils';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const PlanejamentoCards = memo(({ items, selectedItemId, onCardClick, isLoading }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {items.map((item) => {
        const isSelected = selectedItemId === item.id;
        
        return (
          <Card 
            key={item.id} 
            onClick={() => !isLoading && onCardClick(item)}
            className={cn(
              "cursor-pointer transition-all duration-300 border-2",
              "hover:scale-[1.02] hover:shadow-lg",
              isSelected 
                ? "border-blue-500 bg-blue-50/50 dark:bg-blue-900/10 shadow-md ring-2 ring-blue-500/20" 
                : "border-transparent hover:border-slate-200 dark:hover:border-slate-700",
              isLoading ? "opacity-50 cursor-not-allowed pointer-events-none" : ""
            )}
          >
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-3 text-lg">
                <span className={cn(
                  "text-3xl filter transition-transform duration-300",
                  isSelected ? "scale-110 drop-shadow-md" : "grayscale-[0.2]"
                )}>
                  {item.icone}
                </span>
                <span className={cn(
                  "font-bold",
                  isSelected ? "text-blue-700 dark:text-blue-300" : "text-slate-700 dark:text-slate-200"
                )}>
                  {item.titulo}
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className={cn(
                "text-sm leading-relaxed transition-colors",
                isSelected ? "text-blue-600/80 dark:text-blue-200/60" : "text-slate-500 dark:text-slate-400"
              )}>
                {item.descricao}
              </p>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
});

PlanejamentoCards.displayName = 'PlanejamentoCards';

export default PlanejamentoCards;