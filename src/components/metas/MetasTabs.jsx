
import React from 'react';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function MetasTabs({ activeTab, onTabChange, counts }) {
  const tabs = [
    { id: 'todas', label: 'Todas', color: 'bg-slate-500', ariaLabel: 'Mostrar todas as metas' },
    { id: 'curto', label: 'Curto Prazo', color: 'bg-emerald-500', ariaLabel: 'Filtrar por curto prazo' },
    { id: 'medio', label: 'Médio Prazo', color: 'bg-blue-500', ariaLabel: 'Filtrar por médio prazo' },
    { id: 'longo', label: 'Longo Prazo', color: 'bg-purple-500', ariaLabel: 'Filtrar por longo prazo' },
    { id: 'concluidas', label: 'Concluídas', icon: Sparkles, color: 'bg-yellow-500', ariaLabel: 'Mostrar metas concluídas' }
  ];

  return (
    <Tabs value={activeTab} onValueChange={onTabChange} className="w-full">
      <TabsList 
        className="bg-slate-900/50 p-1 gap-1 h-auto flex flex-wrap justify-start border border-slate-800 rounded-xl"
        aria-label="Filtros de categorias de metas"
      >
        {tabs.map((tab) => (
          <TabsTrigger 
            key={tab.id}
            id={`tab-${tab.id}`}
            value={tab.id}
            aria-label={tab.ariaLabel}
            aria-controls={`panel-${tab.id}`}
            className={cn(
              "data-[state=active]:bg-slate-800 data-[state=active]:text-white text-slate-400 px-4 py-2.5 h-auto rounded-lg transition-all gap-2 flex items-center border border-transparent focus:outline-none focus:ring-2 focus:ring-emerald-500/50",
              activeTab === tab.id && tab.id !== 'todas' && `data-[state=active]:border-${tab.color.split('-')[1]}-500/30 data-[state=active]:bg-${tab.color.split('-')[1]}-950/30 data-[state=active]:text-${tab.color.split('-')[1]}-400`
            )}
          >
            {tab.icon ? (
              <tab.icon className={cn("w-3.5 h-3.5", activeTab === tab.id ? "text-yellow-400" : "text-slate-500")} aria-hidden="true" />
            ) : (
              <span className={cn("w-1.5 h-1.5 rounded-full transition-colors", activeTab === tab.id ? tab.color : "bg-slate-600")} aria-hidden="true"></span>
            )}
            {tab.label}
            {counts && counts[tab.id] > 0 && (
              <span className="ml-1 text-[10px] bg-slate-800/80 px-1.5 py-0.5 rounded-full text-slate-300">
                {counts[tab.id]}
              </span>
            )}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}
