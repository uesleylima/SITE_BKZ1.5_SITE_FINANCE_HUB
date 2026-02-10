import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { TrendingUp, TrendingDown, Minus, Target, ShieldAlert } from 'lucide-react';

const ExtractionCard = ({ data }) => {
  if (!data) return null;

  const getRecommendationIcon = (rec) => {
    const r = rec?.toLowerCase() || '';
    if (r.includes('compra')) return <TrendingUp className="w-4 h-4 text-green-600" />;
    if (r.includes('venda')) return <TrendingDown className="w-4 h-4 text-red-600" />;
    return <Minus className="w-4 h-4 text-yellow-600" />;
  };

  return (
    <Card className="bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 mt-4">
      <CardContent className="p-4 space-y-4">
        <div className="flex items-center justify-between">
          <h4 className="font-semibold text-sm uppercase text-slate-500">Dados Extraídos (Fase 2)</h4>
          <Badge variant="outline" className="bg-blue-100 text-blue-800 border-blue-200">
            {Math.round((data.confidence || 0) * 100)}% Confiança Ext.
          </Badge>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white dark:bg-slate-900 p-3 rounded border border-slate-100 dark:border-slate-800">
            <span className="text-xs text-slate-400 uppercase font-bold">Ticker</span>
            <div className="font-mono text-lg font-bold">{data.ticker || 'N/A'}</div>
          </div>
          
          <div className="bg-white dark:bg-slate-900 p-3 rounded border border-slate-100 dark:border-slate-800">
            <span className="text-xs text-slate-400 uppercase font-bold">Recomendação</span>
            <div className="flex items-center gap-2 font-bold">
              {getRecommendationIcon(data.recommendation)}
              {data.recommendation || 'N/A'}
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 p-3 rounded border border-slate-100 dark:border-slate-800">
            <span className="text-xs text-slate-400 uppercase font-bold">Preço Alvo</span>
            <div className="flex items-center gap-1 font-bold text-green-600">
              <Target className="w-3 h-3" />
              R$ {data.target_price ? Number(data.target_price).toFixed(2) : 'N/A'}
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 p-3 rounded border border-slate-100 dark:border-slate-800">
            <span className="text-xs text-slate-400 uppercase font-bold">Risco</span>
            <div className="flex items-center gap-1 font-bold text-orange-600">
              <ShieldAlert className="w-3 h-3" />
              {data.risk_level || 'Médio'}
            </div>
          </div>
        </div>

        {data.thesis_summary && (
          <div className="bg-white dark:bg-slate-900 p-3 rounded border border-slate-100 dark:border-slate-800">
            <span className="text-xs text-slate-400 uppercase font-bold mb-1 block">Resumo da Tese</span>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {data.thesis_summary}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default ExtractionCard;