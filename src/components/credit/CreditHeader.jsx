
import React from 'react';
import { Button } from '@/components/ui/button';
import { RefreshCw, Save, GitCompare, Phone, HelpCircle, CheckCircle2 } from 'lucide-react';

export default function CreditHeader() {
  return (
    <div className="sticky top-0 z-10 bg-slate-900/90 backdrop-blur-md border-b border-slate-800 p-4 shadow-lg">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        
        {/* Left: Title & Status */}
        <div className="flex items-center gap-6">
          <div>
            <h1 className="text-2xl font-bold text-white tracking-tight">CRÉDITO</h1>
            <p className="text-xs text-slate-400 font-medium">Viabilizador Inteligente</p>
          </div>
          
          <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-green-900/20 border border-green-800/50 rounded-full">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(34,197,94,0.5)]"></div>
            <span className="text-xs font-bold text-green-400 flex items-center gap-1">
              Dados: Completo <CheckCircle2 className="w-3 h-3" />
            </span>
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" disabled className="text-slate-500 gap-2 hidden lg:flex">
            <RefreshCw className="w-4 h-4" /> Sincronizar
          </Button>
          
          <Button variant="outline" size="sm" className="bg-slate-800 border-slate-700 text-slate-300 hover:text-white hover:bg-slate-700 gap-2 hidden sm:flex">
            <Save className="w-4 h-4" /> Salvar simulação
          </Button>
          
          <Button variant="outline" size="sm" className="bg-slate-800 border-slate-700 text-slate-300 hover:text-white hover:bg-slate-700 gap-2 hidden sm:flex">
            <GitCompare className="w-4 h-4" /> Comparar
          </Button>
          
          <Button size="sm" className="bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-900/20 gap-2 font-semibold transition-all hover:scale-105">
            <Phone className="w-4 h-4" /> Falar com assessor
          </Button>
          
          <Button variant="ghost" size="icon" className="text-slate-400 hover:text-white hover:bg-slate-800 rounded-full">
            <HelpCircle className="w-5 h-5" />
          </Button>
        </div>
      </div>
    </div>
  );
}
