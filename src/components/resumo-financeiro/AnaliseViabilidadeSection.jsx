import React from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle2, XCircle, Clock, Plus, ArrowRight, AlertTriangle, TrendingUp, Target } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { useNavigate } from 'react-router-dom';
import { cn } from '@/lib/utils';

export default function AnaliseViabilidadeSection({ goalsAnalysis, metrics, rates }) {
  const navigate = useNavigate();
  const { patrimonioInvestido, monthlyContribution } = metrics || {};
  const currentRate = (rates?.atual || 0.8) / 100;
  const optimizedRate = (rates?.otimizada || 1.3) / 100;
  const acceleratedRate = (rates?.acelerada || 1.4) / 100;

  // Calculate months to reach goal iteratively
  const calcularMesesAteMeta = (patrimonioInicial, taxa, aporte, metaValor) => {
    let patrimonio = patrimonioInicial;
    let meses = 0;
    const maxMeses = 600; // 50 years cap

    if (patrimonio >= metaValor) return 0;
    if (taxa <= 0 && aporte <= 0) return 9999; 

    while (patrimonio < metaValor && meses < maxMeses) {
        patrimonio = patrimonio * (1 + taxa) + aporte;
        meses++;
    }
    
    return meses;
  };

  const formatYears = (months) => {
      if (months >= 600) return "> 50 anos";
      if (months === 0) return "Atingido";
      const years = (months / 12).toFixed(1);
      return `${years} anos`;
  };

  // Summary Metrics Calculation
  const goalsAnalyzed = goalsAnalysis.length;
  
  let maxDistance = 0;
  let unfeasibleCount = 0;

  goalsAnalysis.forEach(goal => {
      const mesesOtimizado = calcularMesesAteMeta(patrimonioInvestido, optimizedRate, monthlyContribution * 1.3, goal.targetValue);
      if (mesesOtimizado > goal.monthsToDeadline) unfeasibleCount++;
      if (mesesOtimizado > maxDistance && mesesOtimizado < 600) maxDistance = mesesOtimizado;
  });

  const formattedMaxDistance = formatYears(maxDistance);
  const mainBottleneck = unfeasibleCount > 0 ? "Prazo Curto" : "Rentabilidade";

  return (
    <Card className="border-t-4 border-t-indigo-500 shadow-md h-auto flex flex-col">
      <CardHeader className="pb-2">
        <CardTitle className="text-xl text-slate-900 flex items-center gap-2">
            <Clock className="text-indigo-500" />
            Análise de Viabilidade Temporal
        </CardTitle>
      </CardHeader>
      
      <CardContent className="p-0 flex-1">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead className="font-bold text-slate-700 min-w-[120px]">Meta</TableHead>
                <TableHead className="font-bold text-slate-700">Valor</TableHead>
                <TableHead className="font-bold text-slate-700">Prazo</TableHead>
                <TableHead className="font-bold text-blue-700 border-l-4 border-blue-500 bg-blue-50/50">Atual</TableHead>
                <TableHead className="font-bold text-emerald-700 border-l-4 border-emerald-500 bg-emerald-50/50">Otimizado</TableHead>
                <TableHead className="font-bold text-amber-700 border-l-4 border-amber-500 bg-amber-50/50">Acelerado</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {goalsAnalysis.map((goal, index) => {
                const mesesAtual = calcularMesesAteMeta(patrimonioInvestido, currentRate, monthlyContribution, goal.targetValue);
                const mesesOtimizado = calcularMesesAteMeta(patrimonioInvestido, optimizedRate, monthlyContribution * 1.3, goal.targetValue);
                const mesesAcelerado = calcularMesesAteMeta(patrimonioInvestido, acceleratedRate, monthlyContribution * 1.5, goal.targetValue);

                const renderCell = (months, targetMonths) => (
                    <div className="flex flex-col gap-1">
                        <span className="text-sm font-bold whitespace-nowrap">{formatYears(months)}</span>
                        {months <= targetMonths ? (
                            <Badge className="bg-emerald-100 text-emerald-800 hover:bg-emerald-200 border-0 flex w-fit gap-1 text-[10px] px-1.5 py-0 h-4 items-center">
                                <CheckCircle2 size={10}/> Viável
                            </Badge>
                        ) : (
                            <Badge className="bg-red-100 text-red-800 hover:bg-red-200 border-0 flex w-fit gap-1 text-[10px] px-1.5 py-0 h-4 items-center">
                                <XCircle size={10}/> Risco
                            </Badge>
                        )}
                    </div>
                );

                return (
                    <TableRow key={index} className="hover:bg-slate-50/50">
                        <TableCell className="font-medium text-slate-900 text-sm">{goal.titulo || goal.goal_name}</TableCell>
                        <TableCell className="text-sm">
                            {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 }).format(goal.targetValue)}
                        </TableCell>
                        <TableCell className="font-medium text-slate-600 text-sm">
                             {formatYears(goal.monthsToDeadline)}
                        </TableCell>
                        
                        <TableCell className="border-l-4 border-blue-100 bg-blue-50/10">
                            {renderCell(mesesAtual, goal.monthsToDeadline)}
                        </TableCell>
                        
                        <TableCell className="border-l-4 border-emerald-100 bg-emerald-50/10">
                            {renderCell(mesesOtimizado, goal.monthsToDeadline)}
                        </TableCell>

                        <TableCell className="border-l-4 border-amber-100 bg-amber-50/10">
                            {renderCell(mesesAcelerado, goal.monthsToDeadline)}
                        </TableCell>
                    </TableRow>
                );
              })}
              {goalsAnalysis.length === 0 && (
                  <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-slate-500">
                          Nenhuma meta cadastrada para análise.
                      </TableCell>
                  </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>

      <div className="bg-slate-50 border-t border-slate-200 p-4 space-y-4 rounded-b-lg">
          
          {/* Row 1: Summary Metrics */}
          <div className="grid grid-cols-3 gap-2">
              <div className="bg-white p-2 rounded border border-slate-200 text-center">
                  <p className="text-[10px] uppercase text-slate-500 font-bold">Analisadas</p>
                  <p className="text-lg font-bold text-slate-900">{goalsAnalyzed}</p>
              </div>
              <div className="bg-white p-2 rounded border border-slate-200 text-center">
                  <p className="text-[10px] uppercase text-slate-500 font-bold">Mais Distante</p>
                  <p className="text-lg font-bold text-indigo-600">{formattedMaxDistance}</p>
              </div>
              <div className="bg-white p-2 rounded border border-slate-200 text-center">
                  <p className="text-[10px] uppercase text-slate-500 font-bold">Gargalo</p>
                  <p className="text-sm font-bold text-amber-600 mt-1">{mainBottleneck}</p>
              </div>
          </div>

          {/* Row 2: Recommendation Box */}
          <div className="bg-blue-50 border border-blue-100 p-3 rounded-lg flex gap-3 items-start">
              <div className="bg-blue-100 p-1.5 rounded-full text-blue-600 mt-0.5">
                  <TrendingUp size={16} />
              </div>
              <div>
                  <p className="text-xs font-bold text-blue-800 uppercase mb-1">Recomendação do Sistema</p>
                  <p className="text-xs text-blue-700 leading-relaxed">
                      {unfeasibleCount > 0 
                        ? "Para viabilizar todas as metas, sugerimos aumentar o aporte mensal em 20% ou revisar prazos."
                        : "Seu plano está sólido! Considere adicionar uma nova meta de longo prazo."
                      }
                  </p>
              </div>
          </div>

          {/* Row 3: CTAs */}
          <div className="grid grid-cols-2 gap-3">
              <Button 
                variant="default" 
                className="w-full bg-blue-600 hover:bg-blue-700 text-xs h-9"
                onClick={() => navigate('/planejamento')}
              >
                  Análise Completa <ArrowRight size={14} className="ml-1" />
              </Button>
              <Button 
                variant="outline" 
                className="w-full text-xs h-9 text-slate-600"
                onClick={() => navigate('/planejamento/metas')}
              >
                  <Plus size={14} className="mr-1" /> Adicionar Meta
              </Button>
          </div>
      </div>

    </Card>
  );
}