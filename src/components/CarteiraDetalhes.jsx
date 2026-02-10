import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, Legend } from 'recharts';
import { Check, ShieldCheck, TrendingUp, DollarSign } from 'lucide-react';
import { 
  formatRetorno, 
  getRetornoColor, 
  getProvedoraBadge,
  getVolatilidadeColor
} from '@/utils/carteirasUtils';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d', '#ffc658', '#8dd1e1'];

const CarteiraDetalhes = ({ carteira, open, onClose, onAddToPortfolio }) => {
  if (!carteira) return null;

  const chartData = carteira.carteira_ativos?.map(ativo => ({
    name: ativo.ativo_ticker,
    value: Number(ativo.peso_percentual)
  })) || [];

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden flex flex-col p-0 gap-0 bg-white dark:bg-slate-900">
        <div className="p-6 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50">
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <div className="flex items-center gap-2 mb-2">
                <Badge className={getProvedoraBadge(carteira.provedora)}>{carteira.provedora}</Badge>
                <Badge variant="outline" className="border-slate-300 dark:border-slate-700">{carteira.tipo}</Badge>
              </div>
              <DialogTitle className="text-2xl font-bold text-slate-900 dark:text-white">
                {carteira.nome}
              </DialogTitle>
              <DialogDescription className="text-slate-500 dark:text-slate-400">
                {carteira.descricao || "Uma carteira balanceada focada em resultados."}
              </DialogDescription>
            </div>
            <div className="text-right hidden md:block">
              <div className="text-sm text-slate-500">Retorno 12 Meses</div>
              <div className={`text-2xl font-bold ${getRetornoColor(carteira.retorno_12m)}`}>
                {formatRetorno(carteira.retorno_12m)}
              </div>
            </div>
          </div>
        </div>

        <ScrollArea className="flex-1 p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-lg border border-slate-100 dark:border-slate-700">
              <div className="flex items-center gap-2 mb-1 text-slate-500 text-sm font-medium">
                <ShieldCheck className="w-4 h-4" /> Volatilidade
              </div>
              <div className={`inline-block px-2 py-1 rounded text-sm font-bold mt-1 ${getVolatilidadeColor(carteira.volatilidade)}`}>
                {carteira.volatilidade}
              </div>
            </div>
            <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-lg border border-slate-100 dark:border-slate-700">
              <div className="flex items-center gap-2 mb-1 text-slate-500 text-sm font-medium">
                <DollarSign className="w-4 h-4" /> Dividend Yield
              </div>
              <div className="text-lg font-bold text-slate-900 dark:text-white">
                {carteira.dividend_yield ? `${carteira.dividend_yield}%` : '-'}
              </div>
            </div>
            <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-lg border border-slate-100 dark:border-slate-700">
              <div className="flex items-center gap-2 mb-1 text-slate-500 text-sm font-medium">
                <TrendingUp className="w-4 h-4" /> Ativos
              </div>
              <div className="text-lg font-bold text-slate-900 dark:text-white">
                {carteira.carteira_ativos?.length || 0}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Chart */}
            <div className="h-[300px] w-full">
              <h4 className="font-semibold mb-4 text-slate-900 dark:text-white flex items-center gap-2">
                <PieChart className="w-4 h-4" /> Composição
              </h4>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <RechartsTooltip 
                    formatter={(value) => `${value}%`}
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                  />
                  <Legend verticalAlign="bottom" height={36}/>
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Table */}
            <div>
               <h4 className="font-semibold mb-4 text-slate-900 dark:text-white">Lista de Ativos</h4>
               <div className="space-y-3">
                 {carteira.carteira_ativos?.sort((a,b) => b.peso_percentual - a.peso_percentual).map((ativo, idx) => (
                   <div key={idx} className="flex items-center justify-between p-3 bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-lg hover:border-blue-200 transition-colors">
                     <div className="flex items-center gap-3">
                       <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-700 flex items-center justify-center text-xs font-bold text-slate-600 dark:text-slate-300">
                         {idx + 1}
                       </div>
                       <div>
                         <p className="font-bold text-slate-900 dark:text-white">{ativo.ativo_ticker}</p>
                         <p className="text-xs text-slate-500">{ativo.ativo_nome}</p>
                       </div>
                     </div>
                     <div className="text-right">
                       <p className="font-bold text-blue-600 dark:text-blue-400">{ativo.peso_percentual}%</p>
                     </div>
                   </div>
                 ))}
               </div>
            </div>
          </div>
        </ScrollArea>

        <div className="p-6 border-t border-slate-200 dark:border-slate-800 flex justify-end gap-3 bg-white dark:bg-slate-900">
          <Button variant="outline" onClick={onClose}>Fechar</Button>
          <Button onClick={() => onAddToPortfolio(carteira)} className="bg-blue-600 hover:bg-blue-700">
            <Check className="w-4 h-4 mr-2" /> Seguir Esta Carteira
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default CarteiraDetalhes;