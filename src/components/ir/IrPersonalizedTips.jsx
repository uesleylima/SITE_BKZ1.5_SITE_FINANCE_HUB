
import React, { useState, useMemo } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Lightbulb, BookOpen, Heart, GraduationCap, Briefcase, TrendingUp } from 'lucide-react';
import IrTipsDrawer from './IrTipsDrawer';

const IrPersonalizedTips = React.memo(({ data }) => {
  const [drawerOpen, setDrawerOpen] = useState(false);

  const prioritizedTips = useMemo(() => {
      const tips = [
          {
            id: 'dependents',
            title: 'Dependentes',
            description: 'Incluir pais, avós ou filhos pode deduzir R$ 2.275,08 por pessoa, mas some a renda deles.',
            category: 'Estratégia',
            icon: Heart,
            priority: (data.dependents?.length || 0) > 0 ? 10 : 1
          },
          {
            id: 'education',
            title: 'Educação',
            description: 'Gastos com instrução no exterior também são dedutíveis. Guarde todos os recibos.',
            category: 'Deduções',
            icon: GraduationCap,
            priority: data.deductions?.some(d => d.category === 'education') ? 8 : 2
          },
          {
            id: 'pgbl',
            title: 'Previdência PGBL',
            description: 'Abata até 12% da renda bruta tributável investindo em um plano PGBL antes de 31/12.',
            category: 'Investimentos',
            icon: Briefcase,
            priority: (data.totalIncome || 0) > 100000 ? 9 : 3
          },
          {
            id: 'assets',
            title: 'Isenção de Ações',
            description: 'Vendas de ações até R$ 20 mil/mês são isentas de IR. Planeje suas vendas mensalmente.',
            category: 'Renda Variável',
            icon: TrendingUp,
            priority: (data.assets?.length || 0) > 0 ? 7 : 4
          },
          {
            id: 'health',
            title: 'Saúde Ilimitada',
            description: 'Despesas médicas não possuem teto. Inclua planos, médicos e terapeutas de todos os dependentes.',
            category: 'Saúde',
            icon: Heart,
            priority: 5
          },
          {
            id: 'book',
            title: 'Livro Caixa',
            description: 'Autônomos podem deduzir despesas essenciais do trabalho (aluguel, luz, cursos) via Livro Caixa.',
            category: 'Autônomos',
            icon: BookOpen,
            priority: 2
          }
      ];

      return tips.sort((a, b) => b.priority - a.priority).slice(0, 6);
  }, [data.dependents, data.deductions, data.assets, data.totalIncome]);

  return (
    <>
      <Card className="bg-slate-800/30 border-slate-700/50 p-6 rounded-xl">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <Lightbulb className="w-5 h-5 text-yellow-400" />
            <h3 className="text-lg font-bold text-white">Dicas Inteligentes</h3>
          </div>
          <Button 
            variant="ghost" 
            className="text-blue-400 hover:text-blue-300 hover:bg-blue-500/10"
            onClick={() => setDrawerOpen(true)}
          >
            Ver todas
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {prioritizedTips.map((tip) => (
            <div key={tip.id} className="bg-slate-900/40 border border-slate-800 p-4 rounded-lg flex gap-4 hover:border-slate-700 transition-colors group">
              <div className="p-2 h-fit rounded-lg bg-blue-500/10 text-blue-400 group-hover:bg-blue-500/20 group-hover:text-blue-300 transition-colors">
                <tip.icon className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <div className="flex justify-between items-start mb-1">
                  <h4 className="font-bold text-white text-sm">{tip.title}</h4>
                  <span className="text-[10px] uppercase font-bold text-slate-500 bg-slate-800 px-1.5 py-0.5 rounded border border-slate-700">
                    {tip.category}
                  </span>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed mb-3">
                  {tip.description}
                </p>
                <Button 
                    variant="link" 
                    className="h-auto p-0 text-xs text-blue-400 hover:text-blue-300"
                    onClick={() => setDrawerOpen(true)}
                >
                  Saber mais
                </Button>
              </div>
            </div>
          ))}
        </div>
      </Card>
      
      <IrTipsDrawer open={drawerOpen} onOpenChange={setDrawerOpen} />
    </>
  );
});

IrPersonalizedTips.displayName = 'IrPersonalizedTips';
export default IrPersonalizedTips;
