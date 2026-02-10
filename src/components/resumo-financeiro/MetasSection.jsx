import React from 'react';
import { Target, AlertCircle, CheckCircle2, Clock, Plus, TrendingUp } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { useNavigate } from 'react-router-dom';

export default function MetasSection({ goals, metrics }) {
  const navigate = useNavigate();

  // Task 5: Classification Logic
  const classificarMeta = (metaValor, patrimonioInicial, taxa, aporte) => {
    let patrimonio = patrimonioInicial;
    let meses = 0;
    const maxMeses = 600;

    if (patrimonio >= metaValor) return { nivel: 'Concluída', anos: 0 };
    if (taxa <= 0 && aporte <= 0) return { nivel: 'Difícil', anos: 99 };

    while (patrimonio < metaValor && meses < maxMeses) {
      patrimonio = patrimonio * (1 + taxa) + aporte;
      meses++;
    }

    const anos = parseFloat((meses / 12).toFixed(1));

    if (anos < 3) return { nivel: 'Fácil', anos, badge: 'bg-emerald-100 text-emerald-800' };
    if (anos <= 7) return { nivel: 'Moderada', anos, badge: 'bg-amber-100 text-amber-800' };
    return { nivel: 'Difícil', anos, badge: 'bg-red-100 text-red-800' };
  };

  const calculateProgress = (current, target) => {
      if(!target) return 0;
      return Math.min(100, Math.round(((current || 0) / target) * 100));
  };

  if (!goals || goals.length === 0) {
      return (
        <Card className="bg-slate-50 border-dashed border-slate-300">
            <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                <Target className="w-12 h-12 text-slate-300 mb-4" />
                <h3 className="text-lg font-semibold text-slate-600">Nenhuma meta definida</h3>
                <p className="text-sm text-slate-500 mb-6 max-w-sm">
                    Defina seus objetivos financeiros para visualizar projeções e acompanhar seu progresso.
                </p>
                <Button onClick={() => navigate('/planejamento/metas')} variant="outline">
                    Criar Minha Primeira Meta
                </Button>
            </CardContent>
        </Card>
      );
  }

  // Use optimized rate (1.3%) for default classification
  const defaultRate = 0.013;
  const { patrimonioInvestido, monthlyContribution } = metrics || { patrimonioInvestido: 0, monthlyContribution: 0 };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-900">Suas Metas</h2>
        <Button variant="outline" size="sm" onClick={() => navigate('/planejamento/metas')} className="gap-2">
            <Plus size={16} /> Nova Meta
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {goals.map((goal, index) => {
          const progress = calculateProgress(goal.valor_atual, goal.targetValue);
          const formattedTarget = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 }).format(goal.targetValue);
          
          // Calculate classification
          const classificacao = classificarMeta(goal.targetValue, patrimonioInvestido, defaultRate, monthlyContribution * 1.3);

          return (
            <Card key={index} className="overflow-hidden hover:shadow-md transition-shadow border-l-4" style={{ borderLeftColor: classificacao.nivel === 'Fácil' || classificacao.nivel === 'Concluída' ? '#10B981' : classificacao.nivel === 'Moderada' ? '#F59E0B' : '#EF4444' }}>
              <CardHeader className="pb-3">
                <div className="flex justify-between items-start gap-2">
                  <div className="space-y-1">
                    <CardTitle className="text-lg font-bold text-slate-900 line-clamp-1">
                        {goal.titulo || goal.goal_name || "Meta sem nome"}
                    </CardTitle>
                    <CardDescription className="flex items-center gap-2 text-xs">
                        <Clock className="w-3 h-3" /> Prazo Desejado: {Math.round((goal.prazo_meses || 0) / 12)} anos
                    </CardDescription>
                  </div>
                  <Badge variant="outline" className={`whitespace-nowrap flex items-center gap-1.5 border-0 ${classificacao.badge}`}>
                    {classificacao.nivel === 'Fácil' ? <CheckCircle2 className="w-3 h-3"/> : classificacao.nivel === 'Moderada' ? <Clock className="w-3 h-3"/> : <TrendingUp className="w-3 h-3"/>}
                    {classificacao.nivel} ({classificacao.anos}a)
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                        <span className="text-slate-500">Valor Alvo</span>
                        <span className="font-bold text-slate-900">{formattedTarget}</span>
                    </div>
                    <Progress value={progress} className="h-2" />
                    <div className="flex justify-between text-xs text-slate-400">
                        <span>0%</span>
                        <span>{progress}% Concluído</span>
                    </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}