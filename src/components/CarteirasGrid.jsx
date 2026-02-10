import React from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, Activity, DollarSign, ArrowRight, BarChart2, Check } from 'lucide-react';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { 
  formatRetorno, 
  getRetornoColor, 
  getVolatilidadeColor, 
  getProvedoraBadge 
} from '@/utils/carteirasUtils';

const CarteirasGrid = ({ carteiras, isLoading, onViewDetails, onCompare, onAdd, comparingIds = [] }) => {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <Card key={i} className="h-[300px] border-slate-200 dark:border-slate-800">
            <CardHeader><Skeleton className="h-6 w-3/4" /></CardHeader>
            <CardContent><Skeleton className="h-32 w-full" /></CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (carteiras.length === 0) {
    return (
      <div className="text-center py-20 bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-dashed border-slate-200 dark:border-slate-800">
        <div className="mx-auto w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-4">
          <BarChart2 className="w-6 h-6 text-slate-400" />
        </div>
        <h3 className="text-lg font-medium text-slate-900 dark:text-white">Nenhuma carteira encontrada</h3>
        <p className="text-slate-500 dark:text-slate-400">Tente ajustar os filtros da sua busca.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {carteiras.map((carteira, index) => {
        const isSelectedForCompare = comparingIds.includes(carteira.id);
        
        return (
          <motion.div
            key={carteira.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: index * 0.05 }}
          >
            <Card className="h-full flex flex-col hover:shadow-lg transition-shadow duration-300 border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
              <CardHeader className="pb-3 space-y-1">
                <div className="flex justify-between items-start">
                  <Badge className={getProvedoraBadge(carteira.provedora)}>
                    {carteira.provedora}
                  </Badge>
                  <span className="text-xs text-slate-400 font-medium px-2 py-1 bg-slate-100 dark:bg-slate-800 rounded-md">
                    {carteira.tipo}
                  </span>
                </div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white pt-2 leading-tight">
                  {carteira.nome}
                </h3>
              </CardHeader>
              
              <CardContent className="flex-1 space-y-4">
                <div className="grid grid-cols-2 gap-3 py-2">
                  <div className="space-y-1">
                    <p className="text-xs text-slate-500 uppercase tracking-wider">Retorno 12m</p>
                    <div className={`flex items-center text-lg font-bold ${getRetornoColor(carteira.retorno_12m)}`}>
                      <TrendingUp className="w-4 h-4 mr-1" />
                      {formatRetorno(carteira.retorno_12m)}
                    </div>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs text-slate-500 uppercase tracking-wider">Dividend Yield</p>
                    <div className="flex items-center text-lg font-bold text-slate-700 dark:text-slate-200">
                      <DollarSign className="w-4 h-4 mr-1 text-slate-400" />
                      {carteira.dividend_yield ? `${carteira.dividend_yield}%` : '-'}
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-500">Volatilidade</span>
                    <span className={`px-2 py-0.5 rounded text-xs font-semibold ${getVolatilidadeColor(carteira.volatilidade)}`}>
                      {carteira.volatilidade}
                    </span>
                  </div>
                  {carteira.carteira_ativos && carteira.carteira_ativos.length > 0 && (
                    <div className="pt-2">
                       <p className="text-xs text-slate-500 mb-1">Principais Ativos:</p>
                       <div className="flex flex-wrap gap-1">
                         {carteira.carteira_ativos.slice(0, 4).map(ativo => (
                           <Badge key={ativo.id} variant="outline" className="text-xs font-normal border-slate-200 dark:border-slate-700">
                             {ativo.ativo_ticker}
                           </Badge>
                         ))}
                         {carteira.carteira_ativos.length > 4 && (
                           <span className="text-xs text-slate-400 flex items-center">+{carteira.carteira_ativos.length - 4}</span>
                         )}
                       </div>
                    </div>
                  )}
                </div>
              </CardContent>

              <CardFooter className="pt-2 gap-2 grid grid-cols-2">
                <Button 
                  variant="outline" 
                  size="sm"
                  className={isSelectedForCompare ? "bg-blue-50 border-blue-200 text-blue-700 hover:bg-blue-100" : ""}
                  onClick={() => onCompare(carteira)}
                >
                  {isSelectedForCompare ? (
                    <><Check className="w-3 h-3 mr-1" /> Comparando</>
                  ) : (
                    "Comparar"
                  )}
                </Button>
                <Button 
                  size="sm" 
                  className="bg-blue-600 hover:bg-blue-700 text-white"
                  onClick={() => onViewDetails(carteira)}
                >
                  Ver Detalhes <ArrowRight className="w-3 h-3 ml-1" />
                </Button>
              </CardFooter>
            </Card>
          </motion.div>
        );
      })}
    </div>
  );
};

export default CarteirasGrid;