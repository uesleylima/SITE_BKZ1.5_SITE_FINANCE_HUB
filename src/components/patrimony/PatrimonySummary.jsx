import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Wallet, Car, TrendingUp, Building2 } from 'lucide-react';

const PatrimonySummary = ({ data }) => {
  const formatCurrency = (val) => 
    new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val || 0);

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-in fade-in duration-500">
      
      {/* Financial Assets */}
      <Card className="bg-blue-50 border-blue-200 dark:bg-blue-900/20 dark:border-blue-800">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-blue-700 dark:text-blue-300">
            Investimentos Financeiros
          </CardTitle>
          <TrendingUp className="h-4 w-4 text-blue-600" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-blue-900 dark:text-blue-100">
            {formatCurrency(data.financial)}
          </div>
          <p className="text-xs text-blue-600/80 mt-1">Portfólio Automático</p>
        </CardContent>
      </Card>

      {/* Manual Assets */}
      <Card className="bg-emerald-50 border-emerald-200 dark:bg-emerald-900/20 dark:border-emerald-800">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-emerald-700 dark:text-emerald-300">
            Ativos Físicos (Manuais)
          </CardTitle>
          <Building2 className="h-4 w-4 text-emerald-600" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-emerald-900 dark:text-emerald-100">
            {formatCurrency(data.manual)}
          </div>
          <p className="text-xs text-emerald-600/80 mt-1">Imóveis, Veículos, etc.</p>
        </CardContent>
      </Card>

      {/* Total Patrimony */}
      <Card className="bg-indigo-50 border-indigo-200 dark:bg-indigo-900/20 dark:border-indigo-800 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-3 opacity-10">
            <Wallet className="w-24 h-24" />
        </div>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-indigo-700 dark:text-indigo-300">
            Patrimônio Total
          </CardTitle>
          <Wallet className="h-4 w-4 text-indigo-600" />
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-extrabold text-indigo-900 dark:text-indigo-100">
            {formatCurrency(data.total)}
          </div>
          <p className="text-xs text-indigo-600/80 mt-1">Soma de todos os ativos</p>
        </CardContent>
      </Card>
    </div>
  );
};

export default PatrimonySummary;