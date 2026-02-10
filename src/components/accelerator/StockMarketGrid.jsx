import React from 'react';
import { Card } from '@/components/ui/card';
import { TrendingUp, BarChart2, Globe } from 'lucide-react';

export default function StockMarketGrid() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 mb-4">
        <TrendingUp className="h-6 w-6 text-blue-600" />
        <h2 className="text-2xl font-bold text-slate-800">Visão Geral do Mercado</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Market Overview Placeholder */}
        <Card className="p-6 flex flex-col items-center justify-center text-center min-h-[200px] border-t-4 border-t-blue-500">
          <BarChart2 className="h-12 w-12 text-slate-300 mb-4" />
          <h3 className="font-bold text-lg mb-2">Ibovespa</h3>
          <p className="text-slate-500 text-sm">Acompanhamento dos principais índices.</p>
        </Card>

         <Card className="p-6 flex flex-col items-center justify-center text-center min-h-[200px] border-t-4 border-t-green-500">
          <Globe className="h-12 w-12 text-slate-300 mb-4" />
          <h3 className="font-bold text-lg mb-2">Mercado Internacional</h3>
          <p className="text-slate-500 text-sm">S&P 500, Nasdaq e índices globais.</p>
        </Card>
        
        <Card className="p-6 flex flex-col items-center justify-center text-center min-h-[200px] border-t-4 border-t-purple-500">
          <TrendingUp className="h-12 w-12 text-slate-300 mb-4" />
          <h3 className="font-bold text-lg mb-2">Maiores Altas/Baixas</h3>
          <p className="text-slate-500 text-sm">Destaques do pregão de hoje.</p>
        </Card>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-8 text-center">
        <h3 className="text-xl font-bold text-blue-800 mb-2">Em Construção</h3>
        <p className="text-blue-600">Este painel será conectado em breve com dados de mercado em tempo real.</p>
      </div>
    </div>
  );
}