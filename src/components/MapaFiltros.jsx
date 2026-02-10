import React, { useState } from 'react';
import { Search, ChevronDown, ChevronUp, User, PieChart, Building, Coins, Activity, Rocket, BarChart2, Star } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';

// Constants for filters
const THESES = ['Dividendos', 'Crescimento', 'Valor', 'Proteção', 'Arbitragem', 'Carrego', 'Hedge'];
const HOUSES = ['BTG', 'Itaú', 'Bradesco', 'XP', 'Safra', 'Genial', 'C6', 'Nubank', 'Caixa', 'BKZ'];
const CLASSES = ['Ações', 'Fundos', 'Renda Fixa', 'ETF', 'Internacional', 'Cripto', 'Alternativos'];
const DREAMS = ['Crescimento', 'Proteção', 'Trocar de Carro', 'Renda', 'Comprar Casa', 'Viagem'];

const FilterSection = ({ title, icon: Icon, children, defaultOpen = true, className }) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  return (
    <div className={cn("border-b border-slate-700/50 py-3", className)}>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center justify-between w-full text-left text-sm font-semibold text-slate-300 hover:text-white transition-colors group mb-2"
      >
        <span className="flex items-center gap-2 uppercase text-xs tracking-wider">
           {Icon && <Icon className="w-3.5 h-3.5 text-slate-500 group-hover:text-white" />}
           {title}
        </span>
        {isOpen ? <ChevronUp className="w-3 h-3 text-slate-500"/> : <ChevronDown className="w-3 h-3 text-slate-500"/>}
      </button>
      {isOpen && <div className="space-y-2 animate-in slide-in-from-top-1 duration-200 pl-1">{children}</div>}
    </div>
  );
};

export default function MapaFiltros({ filters, updateFilter, resetFilters, className }) {
  
  const toggleArray = (field, value) => {
    const current = filters[field] || [];
    const updated = current.includes(value) 
      ? current.filter(item => item !== value)
      : [...current, value];
    updateFilter(field, updated);
  };

  const toggleRiskReturn = (risk, ret) => {
    const val = `${risk}-${ret}`;
    toggleArray('riskReturn', val);
  };

  return (
    <div className={cn("flex flex-col h-full bg-[#111827] text-white border-r border-slate-800", className)}>
      {/* Header - FILTROS */}
      <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-[#1f2937]">
         <div className="flex items-center gap-2">
            <div className="w-1 h-4 bg-red-500 rounded-full"></div>
            <h2 className="text-sm font-bold text-red-500 tracking-wider">FILTROS</h2>
         </div>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-4 space-y-5">
          
          {/* 1. BUSCA GLOBAL */}
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-500" />
            <Input 
              placeholder="Busca global..." 
              value={filters.search}
              onChange={(e) => updateFilter('search', e.target.value)}
              className="pl-9 h-9 bg-slate-800 border-slate-700 text-white placeholder:text-slate-500 focus:border-red-500 rounded-lg"
            />
          </div>

          {/* 2. SEU PERFIL */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
                SEU PERFIL
            </div>
            <div className="flex bg-slate-800 p-1 rounded-md">
                {['Conservador', 'Moderado', 'Arrojado'].map(profile => (
                    <button
                        key={profile}
                        onClick={() => updateFilter('riskProfile', profile)}
                        className={cn(
                            "flex-1 text-[10px] py-1.5 rounded font-bold transition-all uppercase",
                            filters.riskProfile === profile ? "bg-red-500 text-white shadow-sm" : "text-slate-400 hover:text-white"
                        )}
                    >
                        {profile}
                    </button>
                ))}
            </div>
          </div>

          {/* 3. MAPA DE SONHOS (NEW) */}
          <FilterSection title="Mapa de Sonhos" icon={Star}>
             <div className="grid grid-cols-2 gap-2">
                {DREAMS.map(d => (
                   <button
                      key={d}
                      onClick={() => toggleArray('dreamMap', d)}
                      className={cn(
                         "flex items-center gap-2 px-2 py-1.5 rounded border text-[10px] font-medium transition-all text-left",
                         filters.dreamMap?.includes(d) 
                           ? "bg-blue-900/30 border-blue-500 text-blue-400" 
                           : "bg-slate-800 border-slate-700 text-slate-400 hover:border-slate-600"
                      )}
                   >
                      {d === 'Crescimento' && <TrendingUpIcon className="w-3 h-3" />}
                      {d === 'Renda' && <CoinsIcon className="w-3 h-3" />}
                      {d === 'Viagem' && <PlaneIcon className="w-3 h-3" />}
                      {!['Crescimento','Renda','Viagem'].includes(d) && <div className={cn("w-1.5 h-1.5 rounded-full", filters.dreamMap?.includes(d) ? "bg-blue-400" : "bg-slate-600")} />}
                      <span className="truncate">{d}</span>
                   </button>
                ))}
             </div>
          </FilterSection>

          {/* 4. TESE DE INVESTIMENTO */}
          <FilterSection title="Tese de Investimento" icon={PieChart}>
             <div className="grid grid-cols-2 gap-y-2 gap-x-1">
                {THESES.map(t => (
                   <div key={t} className="flex items-center space-x-2">
                      <Checkbox 
                         id={`thesis-${t}`} 
                         checked={filters.theses?.includes(t)}
                         onCheckedChange={() => toggleArray('theses', t)}
                         className="border-slate-600 data-[state=checked]:bg-red-500 data-[state=checked]:border-red-500 w-3.5 h-3.5 rounded-[3px]"
                      />
                      <label htmlFor={`thesis-${t}`} className="text-xs text-slate-300 cursor-pointer select-none leading-none hover:text-white transition-colors">
                         {t}
                      </label>
                   </div>
                ))}
             </div>
          </FilterSection>
          
          {/* 5. SCORE BKZ */}
          <FilterSection title="Score BKZ" icon={Activity}>
             <div className="px-2 pt-4 pb-1">
                <Slider 
                   value={filters.scoreRange || [0, 10]} 
                   min={0} max={10} step={0.5}
                   onValueChange={(v) => updateFilter('scoreRange', v)}
                   className="mb-2"
                />
                <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                   <span>0</span>
                   <span className="text-red-500 font-bold">Min: {filters.scoreRange?.[0] || 0}</span>
                   <span>10</span>
                </div>
             </div>
          </FilterSection>

          {/* 6. CASA DE ANÁLISE */}
          <FilterSection title="Casa de Análise" icon={Building}>
             <div className="grid grid-cols-2 gap-y-2 gap-x-1">
                {HOUSES.map(h => (
                   <div key={h} className="flex items-center space-x-2">
                      <Checkbox 
                         id={`house-${h}`} 
                         checked={filters.houses?.includes(h)}
                         onCheckedChange={() => toggleArray('houses', h)}
                         className="border-slate-600 data-[state=checked]:bg-blue-600 data-[state=checked]:border-blue-600 w-3.5 h-3.5 rounded-[3px]"
                      />
                      <label htmlFor={`house-${h}`} className="text-xs text-slate-300 cursor-pointer select-none leading-none hover:text-white transition-colors">
                         {h}
                      </label>
                   </div>
                ))}
             </div>
          </FilterSection>

          {/* 7. CLASSE DE ATIVO */}
          <FilterSection title="Classe de Ativo" icon={Coins}>
             <div className="grid grid-cols-2 gap-y-2 gap-x-1">
                {CLASSES.map(c => (
                   <div key={c} className="flex items-center space-x-2">
                      <Checkbox 
                         id={`class-${c}`} 
                         checked={filters.classes?.includes(c)}
                         onCheckedChange={() => toggleArray('classes', c)}
                         className="border-slate-600 data-[state=checked]:bg-purple-600 data-[state=checked]:border-purple-600 w-3.5 h-3.5 rounded-[3px]"
                      />
                      <label htmlFor={`class-${c}`} className="text-xs text-slate-300 cursor-pointer select-none leading-none hover:text-white transition-colors">
                         {c}
                      </label>
                   </div>
                ))}
             </div>
          </FilterSection>

          {/* 8. RISCO E RETORNO (NEW) */}
          <FilterSection title="Risco e Retorno" icon={BarChart2}>
             <div className="bg-slate-800/50 rounded-lg p-2 border border-slate-700/50">
                <div className="grid grid-cols-4 gap-1 text-[9px] font-bold text-slate-500 text-center mb-1">
                   <div></div>
                   <div>Bx Ret</div>
                   <div>Méd Ret</div>
                   <div>Alt Ret</div>
                </div>
                {['Baixo', 'Médio', 'Alto'].map(risk => (
                   <div key={risk} className="grid grid-cols-4 gap-1 mb-1 items-center">
                      <div className="text-[9px] font-bold text-slate-500 text-right pr-1 uppercase">{risk.substring(0,3)} Risco</div>
                      {['Baixo', 'Médio', 'Alto'].map(ret => {
                         const isActive = filters.riskReturn?.includes(`${risk}-${ret}`);
                         return (
                            <button
                               key={ret}
                               onClick={() => toggleRiskReturn(risk, ret)}
                               className={cn(
                                  "h-6 rounded border transition-all flex items-center justify-center",
                                  isActive 
                                    ? "bg-blue-600 border-blue-500 shadow-sm" 
                                    : "bg-slate-800 border-slate-700 hover:bg-slate-700"
                               )}
                               title={`Risco ${risk} / Retorno ${ret}`}
                            >
                               {isActive && <div className="w-1.5 h-1.5 bg-white rounded-full" />}
                            </button>
                         );
                      })}
                   </div>
                ))}
             </div>
          </FilterSection>

          {/* TOGGLES EXTRA */}
          <div className="space-y-3 py-2 border-t border-slate-700/50 pt-4">
             <div className="flex items-center justify-between">
                <label className="text-xs text-slate-300 cursor-pointer font-medium">Somente compatíveis</label>
                <Switch 
                   checked={filters.onlyCompatible}
                   onCheckedChange={(v) => updateFilter('onlyCompatible', v)}
                   className="data-[state=checked]:bg-green-500 scale-75 origin-right"
                />
             </div>
             <div className="flex items-center justify-between">
                <label className="text-xs text-slate-300 cursor-pointer font-medium">Destaques BKZ</label>
                <Switch 
                   checked={filters.onlyFeatured}
                   onCheckedChange={(v) => updateFilter('onlyFeatured', v)}
                   className="data-[state=checked]:bg-red-500 scale-75 origin-right"
                />
             </div>
          </div>

        </div>
      </ScrollArea>

      <div className="p-4 border-t border-slate-800 bg-[#1f2937]">
        <Button 
          variant="secondary" 
          className="w-full bg-slate-700 text-white hover:bg-slate-600 hover:text-white transition-colors text-xs h-9 uppercase font-bold tracking-wider"
          onClick={resetFilters}
        >
          Limpar Filtros
        </Button>
      </div>
    </div>
  );
}

// Simple icons for dream section
const TrendingUpIcon = ({className}) => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"></polyline><polyline points="17 6 23 6 23 12"></polyline></svg>
const CoinsIcon = ({className}) => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><circle cx="12" cy="12" r="8"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>
const PlaneIcon = ({className}) => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M2 12h20"></path><path d="M13 2l9 10-9 10"></path></svg>