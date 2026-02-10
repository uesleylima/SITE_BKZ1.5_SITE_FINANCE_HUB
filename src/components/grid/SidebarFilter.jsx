import React, { useState } from 'react';
import { Search, ChevronDown, ChevronUp, Filter, Check } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import SliderScore from './SliderScore';

const FilterSection = ({ title, isOpen, onToggle, children }) => (
  <div className="border-b border-slate-800 py-4">
    <button 
      onClick={onToggle}
      className="flex items-center justify-between w-full text-left mb-2 group"
    >
      <span className="text-sm font-semibold text-slate-300 group-hover:text-blue-400 transition-colors">
        {title}
      </span>
      {isOpen ? (
        <ChevronUp className="w-4 h-4 text-slate-500" />
      ) : (
        <ChevronDown className="w-4 h-4 text-slate-500" />
      )}
    </button>
    <AnimatePresence>
      {isOpen && (
        <motion.div 
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          className="overflow-hidden"
        >
          <div className="pt-2 pb-1 space-y-3">
            {children}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  </div>
);

export default function SidebarFilter({ filters, setFilters, className }) {
  const [sections, setSections] = useState({
    universe: true,
    score: true,
    sector: true,
    advanced: false
  });

  const toggleSection = (key) => setSections(prev => ({ ...prev, [key]: !prev[key] }));

  const toggleUniverse = (u) => {
    setFilters(prev => ({ ...prev, universe: u }));
  };

  return (
    <div className={cn("w-72 bg-slate-900 border-r border-slate-800 flex flex-col h-full", className)}>
      <div className="p-4 border-b border-slate-800 flex items-center gap-2">
         <Filter className="w-4 h-4 text-blue-500" />
         <span className="font-bold text-slate-100 text-sm tracking-wide">FILTROS</span>
      </div>

      <div className="p-4 flex-1 overflow-y-auto custom-scrollbar">
        {/* Search */}
        <div className="mb-6 relative">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
          <Input 
            placeholder="Buscar ticker (ex: PETR4)..." 
            className="pl-9 bg-slate-800 border-slate-700 text-slate-200 placeholder:text-slate-500 focus:ring-blue-600 focus:border-blue-600"
            value={filters.search}
            onChange={(e) => setFilters({...filters, search: e.target.value})}
          />
        </div>

        {/* Universe */}
        <FilterSection title="Universo" isOpen={sections.universe} onToggle={() => toggleSection('universe')}>
           <div className="flex flex-wrap gap-2">
             {['TODOS', 'BR', 'US', 'CRYPTO', 'FII'].map(u => (
               <button
                 key={u}
                 onClick={() => toggleUniverse(u)}
                 className={cn(
                   "px-3 py-1.5 rounded-full text-xs font-bold transition-all border",
                   filters.universe === u
                     ? "bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-900/50"
                     : "bg-slate-800 border-slate-700 text-slate-400 hover:border-slate-600 hover:text-slate-200"
                 )}
               >
                 {u}
               </button>
             ))}
           </div>
        </FilterSection>

        {/* Score */}
        <FilterSection title="Score BKZ" isOpen={sections.score} onToggle={() => toggleSection('score')}>
           <SliderScore 
             label="Score Mínimo" 
             value={filters.minScore} 
             onValueChange={(val) => setFilters({...filters, minScore: val})} 
           />
        </FilterSection>

        {/* Advanced Toggles */}
        <FilterSection title="Configurações Avançadas" isOpen={sections.advanced} onToggle={() => toggleSection('advanced')}>
           <div className="space-y-4">
              <div className="flex items-center justify-between">
                 <Label htmlFor="liquidity" className="text-sm text-slate-400">Alta Liquidez Apenas</Label>
                 <Switch 
                   id="liquidity" 
                   checked={filters.highLiquidityOnly}
                   onCheckedChange={(c) => setFilters({...filters, highLiquidityOnly: c})}
                   className="data-[state=checked]:bg-blue-600"
                 />
              </div>
              <div className="flex items-center justify-between">
                 <Label htmlFor="volatility" className="text-sm text-slate-400">Alta Volatilidade</Label>
                 <Switch 
                   id="volatility" 
                   checked={filters.volatilityOnly}
                   onCheckedChange={(c) => setFilters({...filters, volatilityOnly: c})}
                   className="data-[state=checked]:bg-blue-600"
                 />
              </div>
           </div>
        </FilterSection>
      </div>
      
      {/* Footer Reset */}
      <div className="p-4 border-t border-slate-800">
         <Button 
           variant="outline" 
           className="w-full border-slate-700 text-slate-400 hover:bg-slate-800 hover:text-white"
           onClick={() => setFilters({
              search: '',
              universe: 'TODOS',
              minScore: 0,
              highLiquidityOnly: false,
              volatilityOnly: false
           })}
         >
           Limpar Filtros
         </Button>
      </div>
    </div>
  );
}