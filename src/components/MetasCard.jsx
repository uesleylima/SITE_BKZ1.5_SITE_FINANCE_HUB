import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Target, ChevronRight, Trophy } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { metasUtils } from '@/utils/metasUtils';

const MetasCard = ({ metasData, isLoading, onViewDetails }) => {
  const activeMetas = metasData?.filter(m => m.status === 'active') || [];
  const topMetas = activeMetas.slice(0, 3);
  const completedCount = metasData?.filter(m => m.status === 'completed').length || 0;

  if (isLoading) {
    return (
      <Card className="h-full">
        <CardContent className="p-6 space-y-4">
          <div className="h-6 w-1/3 bg-slate-100 rounded animate-pulse" />
          <div className="space-y-2">
            {[1, 2, 3].map(i => <div key={i} className="h-12 w-full bg-slate-100 rounded animate-pulse" />)}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="hover:shadow-md transition-all duration-300 border-none shadow-sm bg-white dark:bg-slate-900">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-rose-100 text-rose-600 rounded-lg dark:bg-rose-900/20 dark:text-rose-400">
            <Target className="h-5 w-5" />
          </div>
          <CardTitle className="text-base font-bold">Metas & Objetivos</CardTitle>
        </div>
        {completedCount > 0 && (
          <div className="flex items-center gap-1 text-xs font-medium text-amber-600 bg-amber-50 px-2 py-1 rounded-full dark:bg-amber-900/20 dark:text-amber-400">
            <Trophy className="w-3 h-3" />
            {completedCount} Conquistas
          </div>
        )}
      </CardHeader>
      
      <CardContent className="space-y-6">
        <div className="flex justify-between items-baseline">
          <span className="text-3xl font-bold text-slate-900 dark:text-white">
            {activeMetas.length}
          </span>
          <span className="text-sm text-slate-500 dark:text-slate-400 font-medium">
            metas em andamento
          </span>
        </div>

        <div className="space-y-4">
          {topMetas.length > 0 ? (
            topMetas.map((meta) => {
              const progress = metasUtils.calculateProgress(meta.valor_atual, meta.valor_meta);
              return (
                <div key={meta.id} className="space-y-1.5">
                  <div className="flex justify-between text-sm">
                    <span className="font-medium text-slate-700 dark:text-slate-300 truncate max-w-[180px]">
                      {meta.titulo}
                    </span>
                    <span className="text-xs font-bold text-slate-500">
                      {Math.round(progress)}%
                    </span>
                  </div>
                  <Progress value={progress} className="h-2" />
                </div>
              );
            })
          ) : (
            <div className="text-center py-4 text-slate-400 text-sm">
              Nenhuma meta ativa no momento.
            </div>
          )}
        </div>

        <Button 
          variant="outline" 
          className="w-full justify-between group hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 dark:hover:bg-rose-900/20"
          onClick={onViewDetails}
        >
          <span className="text-xs font-bold">GERENCIAR METAS</span>
          <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
        </Button>
      </CardContent>
    </Card>
  );
};

export default MetasCard;