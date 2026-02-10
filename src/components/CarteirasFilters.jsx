import React from 'react';
import { Search, Filter, ArrowUpDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { cn } from '@/lib/utils';

const CarteirasFilters = ({ filters, onFilterChange, isLoading }) => {
  const handleTypeChange = (type) => {
    onFilterChange({ ...filters, tipo: type });
  };

  const handleProviderChange = (provider) => {
    onFilterChange({ ...filters, provedora: provider });
  };

  const handleSortChange = (sort) => {
    onFilterChange({ ...filters, ordenarPor: sort });
  };

  const handleSearchChange = (e) => {
    onFilterChange({ ...filters, searchKeyword: e.target.value });
  };

  const clearFilters = () => {
    onFilterChange({
      tipo: 'Todas',
      provedora: 'Todas',
      ordenarPor: 'Recente',
      searchKeyword: ''
    });
  };

  const types = ['Todas', 'Ações', 'Dividendos', 'BDR', 'Fundos Imob', 'Small Caps'];
  const providers = ['Todas', 'Safra', 'BTG'];

  return (
    <div className="bg-white dark:bg-slate-900 p-4 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 space-y-4">
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        
        {/* Search */}
        <div className="relative w-full md:w-1/3">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input 
            placeholder="Buscar por nome, provedora..." 
            className="pl-9 bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800"
            value={filters.searchKeyword}
            onChange={handleSearchChange}
          />
        </div>

        {/* Desktop Filters Group */}
        <div className="hidden md:flex items-center gap-2 overflow-x-auto pb-2 md:pb-0 w-full md:w-auto">
          {types.map(type => (
            <button
              key={type}
              onClick={() => handleTypeChange(type)}
              className={cn(
                "px-3 py-1.5 text-sm rounded-full transition-colors whitespace-nowrap",
                filters.tipo === type 
                  ? "bg-blue-600 text-white font-medium" 
                  : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700"
              )}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-4 pt-2 border-t border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-4 w-full md:w-auto">
          {/* Mobile Type Select */}
          <div className="md:hidden w-1/2">
            <Select value={filters.tipo} onValueChange={handleTypeChange}>
              <SelectTrigger>
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Tipo" />
              </SelectTrigger>
              <SelectContent>
                {types.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>

          <div className="w-1/2 md:w-[180px]">
            <Select value={filters.provedora} onValueChange={handleProviderChange}>
              <SelectTrigger>
                <span className="text-slate-500 mr-2">Provedora:</span>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {providers.map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>

          <div className="w-1/2 md:w-[180px]">
            <Select value={filters.ordenarPor} onValueChange={handleSortChange}>
              <SelectTrigger>
                <ArrowUpDown className="w-4 h-4 mr-2 text-slate-500" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Recente">Recente</SelectItem>
                <SelectItem value="Retorno ↓">Maior Retorno</SelectItem>
                <SelectItem value="Dividend Yield">Dividend Yield</SelectItem>
                <SelectItem value="Volatilidade">Volatilidade</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="ml-auto">
          <Button variant="ghost" size="sm" onClick={clearFilters} className="text-slate-500 hover:text-slate-700">
            Limpar Filtros
          </Button>
        </div>
      </div>
    </div>
  );
};

export default CarteirasFilters;