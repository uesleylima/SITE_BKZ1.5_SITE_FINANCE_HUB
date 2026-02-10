import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  formatRetorno, 
  getRetornoColor, 
  getProvedoraBadge,
  getVolatilidadeColor
} from '@/utils/carteirasUtils';
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';

const CarteirasComparador = ({ carteiras, open, onClose }) => {
  if (!carteiras || carteiras.length === 0) return null;

  // Prepare data for charts
  const performanceData = carteiras.map(c => ({
    name: c.nome,
    Retorno: Number(c.retorno_12m || 0),
    Yield: Number(c.dividend_yield || 0),
  }));

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-5xl max-h-[90vh] overflow-hidden flex flex-col p-0 bg-white dark:bg-slate-900">
        <DialogHeader className="p-6 border-b border-slate-200 dark:border-slate-800 pb-4">
          <DialogTitle className="text-2xl font-bold">Comparador de Carteiras</DialogTitle>
          <p className="text-slate-500">Análise lado a lado das carteiras selecionadas.</p>
        </DialogHeader>

        <ScrollArea className="flex-1 p-6">
          {/* Top Info Grid */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <div className="hidden md:block pt-12 text-right pr-4 space-y-8 font-medium text-slate-500">
              <div className="h-8">Provedora</div>
              <div className="h-8">Tipo</div>
              <div className="h-8">Retorno 12m</div>
              <div className="h-8">Dividend Yield</div>
              <div className="h-8">Volatilidade</div>
              <div className="h-8">Nº Ativos</div>
            </div>
            
            {carteiras.map((carteira, idx) => (
              <div key={idx} className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-4 border border-slate-200 dark:border-slate-700 relative">
                <div className="font-bold text-lg mb-4 text-center h-12 flex items-center justify-center">
                  {carteira.nome}
                </div>
                
                <div className="space-y-8 text-center">
                  <div className="h-8 flex items-center justify-center">
                    <Badge className={getProvedoraBadge(carteira.provedora)}>{carteira.provedora}</Badge>
                  </div>
                  <div className="h-8 flex items-center justify-center text-slate-700 dark:text-slate-300">
                    {carteira.tipo}
                  </div>
                  <div className={`h-8 flex items-center justify-center text-lg font-bold ${getRetornoColor(carteira.retorno_12m)}`}>
                    {formatRetorno(carteira.retorno_12m)}
                  </div>
                  <div className="h-8 flex items-center justify-center font-semibold">
                    {carteira.dividend_yield}%
                  </div>
                  <div className="h-8 flex items-center justify-center">
                     <span className={`px-2 py-0.5 rounded text-xs ${getVolatilidadeColor(carteira.volatilidade)}`}>
                       {carteira.volatilidade}
                     </span>
                  </div>
                  <div className="h-8 flex items-center justify-center">
                    {carteira.carteira_ativos?.length || 0}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-6">
             <div className="h-[300px] border border-slate-100 dark:border-slate-800 rounded-xl p-4 bg-white dark:bg-slate-900 shadow-sm">
                <h4 className="text-center mb-4 font-semibold">Comparativo de Retorno & Yield (%)</h4>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={performanceData}>
                    <XAxis dataKey="name" hide />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="Retorno" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="Yield" fill="#10b981" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
             </div>
             
             {/* Simple logic for asset overlap could go here, for now a placeholder/visual */}
             <div className="h-[300px] border border-slate-100 dark:border-slate-800 rounded-xl p-4 bg-white dark:bg-slate-900 shadow-sm overflow-y-auto">
                <h4 className="text-center mb-4 font-semibold">Ativos em Comum</h4>
                <div className="space-y-2">
                   {/* Simplified common asset logic */}
                   {(() => {
                      const allTickers = carteiras.flatMap(c => c.carteira_ativos?.map(a => a.ativo_ticker) || []);
                      const uniqueTickers = [...new Set(allTickers)];
                      const common = uniqueTickers.filter(t => {
                        return carteiras.every(c => c.carteira_ativos?.some(a => a.ativo_ticker === t));
                      });
                      
                      if (common.length === 0) return <p className="text-center text-slate-500 py-10">Nenhum ativo comum a todas as carteiras selecionadas.</p>;
                      
                      return common.map(ticker => (
                        <div key={ticker} className="flex justify-between items-center p-3 bg-slate-50 dark:bg-slate-800 rounded-lg">
                          <span className="font-bold">{ticker}</span>
                          <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">Presente em todas</span>
                        </div>
                      ));
                   })()}
                </div>
             </div>
          </div>

        </ScrollArea>

        <div className="p-4 border-t border-slate-200 dark:border-slate-800 flex justify-end">
          <Button onClick={onClose}>Fechar Comparação</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default CarteirasComparador;