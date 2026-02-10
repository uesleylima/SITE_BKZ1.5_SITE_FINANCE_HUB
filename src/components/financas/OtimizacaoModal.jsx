import React, { useMemo } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from '@/components/ui/button';
import { Lightbulb, TrendingDown, TrendingUp, ArrowRight, CheckCircle2, AlertTriangle, Target } from 'lucide-react';
import { formatBRL } from '@/utils/currency';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  calcularBreakdownReceitas, 
  calcularBreakdownGastos,
  calcularIndiceGastosFinanceiros,
  calcularIndiceUrgencia
} from '@/utils/financasUtils';

export default function OtimizacaoModal({ isOpen, onClose, dados }) {
  const breakdownReceitas = calcularBreakdownReceitas(dados?.receitas);
  const breakdownGastos = calcularBreakdownGastos(dados?.gastos);
  
  const totalReceitas = breakdownReceitas.total || 0;
  const totalGastos = breakdownGastos.total || 0;

  const sugestoes = useMemo(() => {
    const list = [];
    
    // Análise Receitas Fixas
    if (breakdownReceitas.fixas < totalReceitas * 0.5) {
      list.push({
        type: 'gain',
        category: 'Receitas Fixas',
        icon: Target,
        title: 'Aumentar Receitas Fixas',
        desc: `Suas receitas fixas representam apenas ${((breakdownReceitas.fixas/totalReceitas)*100).toFixed(0)}% do total. Busque fontes de renda mais estáveis (CLT, aluguéis) para maior segurança financeira.`,
        saving: 0,
        priority: 'alta'
      });
    }

    // Análise Receitas Futuras
    if (breakdownReceitas.futuras === 0 && totalReceitas > 0) {
      list.push({
        type: 'gain',
        category: 'Receitas Futuras',
        icon: TrendingUp,
        title: 'Planejar Receitas Futuras',
        desc: 'Você não tem receitas futuras planejadas. Considere investimentos que gerem renda passiva ou projetos paralelos.',
        saving: totalReceitas * 0.1,
        priority: 'media'
      });
    }

    // Análise Gastos Variáveis
    if (breakdownGastos.variaveis > totalReceitas * 0.25) {
      const reducao = breakdownGastos.variaveis - (totalReceitas * 0.20);
      list.push({
        type: 'cut',
        category: 'Gastos Variáveis',
        icon: TrendingDown,
        title: 'Reduzir Gastos Variáveis',
        current: breakdownGastos.variaveis,
        suggested: totalReceitas * 0.20,
        saving: reducao,
        desc: `Seus gastos variáveis (${((breakdownGastos.variaveis/totalReceitas)*100).toFixed(0)}%) estão acima do ideal (20%). Foque em alimentação, lazer e assinaturas.`,
        priority: 'alta'
      });
    }

    // Análise Gastos Financeiros
    const indiceFinanceiro = calcularIndiceGastosFinanceiros(breakdownGastos.financeiros, totalReceitas);
    if (indiceFinanceiro > 15) {
      list.push({
        type: 'cut',
        category: 'Gastos Financeiros',
        icon: AlertTriangle,
        title: '🚨 ATENÇÃO: Dívidas Comprometendo Renda',
        current: breakdownGastos.financeiros,
        suggested: totalReceitas * 0.10,
        saving: breakdownGastos.financeiros - (totalReceitas * 0.10),
        desc: `Seus gastos financeiros consomem ${indiceFinanceiro.toFixed(0)}% da renda! Priorize quitar dívidas de juros altos (cartão, cheque especial). Considere renegociação.`,
        priority: 'critica'
      });
    }

    // Análise Gastos de Urgência
    if (breakdownGastos.urgencia > totalReceitas * 0.05) {
      list.push({
        type: 'cut',
        category: 'Gastos de Urgência',
        icon: AlertTriangle,
        title: 'Criar Reserva de Emergência',
        desc: `Você tem gastos de urgência recorrentes (${formatBRL(breakdownGastos.urgencia)}/mês). Isso indica falta de planejamento. Monte uma reserva de 6 meses de despesas.`,
        saving: 0,
        priority: 'alta'
      });
    }

    // Análise Gastos Fixos
    if (breakdownGastos.fixos > totalReceitas * 0.50) {
      list.push({
        type: 'cut',
        category: 'Gastos Fixos',
        icon: TrendingDown,
        title: 'Gastos Fixos Muito Altos',
        current: breakdownGastos.fixos,
        suggested: totalReceitas * 0.45,
        saving: breakdownGastos.fixos - (totalReceitas * 0.45),
        desc: `Gastos fixos em ${((breakdownGastos.fixos/totalReceitas)*100).toFixed(0)}% da renda. Reavalie moradia, planos e serviços. Meta: 45%.`,
        priority: 'media'
      });
    }

    // Sucesso
    if (list.length === 0) {
      list.push({
        type: 'success',
        icon: CheckCircle2,
        title: 'Parabéns! Finanças Bem Estruturadas',
        desc: 'Suas categorias estão equilibradas. Foco agora: aumentar aportes em investimentos e construir patrimônio.',
        saving: 0,
        priority: 'baixa'
      });
    }

    return list.sort((a, b) => {
      const prioOrder = { critica: 0, alta: 1, media: 2, baixa: 3 };
      return prioOrder[a.priority] - prioOrder[b.priority];
    });
  }, [breakdownReceitas, breakdownGastos, totalReceitas, totalGastos]);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] flex flex-col p-0 gap-0 bg-slate-50">
        <div className="p-6 border-b border-slate-200 bg-white rounded-t-lg">
            <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-2xl font-black text-slate-800">
                <Lightbulb className="w-6 h-6 text-yellow-500 fill-yellow-500" /> Otimização por Categoria
            </DialogTitle>
            <DialogDescription className="text-base text-slate-500">
                Análise detalhada das 4 categorias de receitas e 4 de gastos com recomendações específicas.
            </DialogDescription>
            </DialogHeader>
        </div>

        <ScrollArea className="flex-1 p-6">
            <div className="grid gap-4">
                {sugestoes.map((sug, idx) => {
                  const IconComponent = sug.icon;
                  return (
                    <div key={idx} className={`relative overflow-hidden rounded-xl border p-5 shadow-sm transition-all hover:shadow-md ${
                        sug.priority === 'critica' ? 'bg-rose-50 border-rose-300 ring-2 ring-rose-400' :
                        sug.type === 'cut' ? 'bg-white border-rose-100 hover:border-rose-300' :
                        sug.type === 'gain' ? 'bg-white border-emerald-100 hover:border-emerald-300' :
                        'bg-blue-50 border-blue-200'
                    }`}>
                        <div className={`absolute left-0 top-0 bottom-0 w-1 ${
                            sug.priority === 'critica' ? 'bg-rose-600' :
                            sug.type === 'cut' ? 'bg-rose-500' :
                            sug.type === 'gain' ? 'bg-emerald-500' : 'bg-blue-500'
                        }`} />

                        <div className="flex items-start gap-4">
                            <div className={`p-3 rounded-full shrink-0 ${
                                sug.priority === 'critica' ? 'bg-rose-200 text-rose-700 animate-pulse' :
                                sug.type === 'cut' ? 'bg-rose-100 text-rose-600' : 
                                sug.type === 'gain' ? 'bg-emerald-100 text-emerald-600' : 'bg-blue-100 text-blue-600'
                            }`}>
                                <IconComponent className="w-6 h-6" />
                            </div>
                            
                            <div className="flex-1">
                                <div className="flex justify-between items-start gap-2 flex-wrap">
                                    <div>
                                        <h4 className="text-lg font-bold text-slate-800">{sug.title}</h4>
                                        <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                                          sug.priority === 'critica' ? 'bg-rose-200 text-rose-800' :
                                          sug.priority === 'alta' ? 'bg-orange-100 text-orange-700' :
                                          sug.priority === 'media' ? 'bg-yellow-100 text-yellow-700' :
                                          'bg-slate-100 text-slate-600'
                                        }`}>
                                          {sug.category}
                                        </span>
                                    </div>
                                    {sug.saving > 0 && (
                                        <span className={`text-sm font-black px-3 py-1 rounded-full whitespace-nowrap ${
                                            sug.type === 'cut' ? 'bg-rose-50 text-rose-700' : 'bg-emerald-50 text-emerald-700'
                                        }`}>
                                            +{formatBRL(sug.saving)}/mês
                                        </span>
                                    )}
                                </div>
                                <p className="text-slate-600 mt-2 leading-relaxed">{sug.desc}</p>
                                
                                {sug.saving > 0 && (
                                    <div className="mt-4 flex flex-wrap gap-3">
                                        <div className="bg-slate-50 border border-slate-200 px-3 py-2 rounded-lg">
                                            <span className="text-[10px] font-bold text-slate-400 uppercase block">Em 1 Ano</span>
                                            <span className="font-bold text-slate-700">{formatBRL(sug.saving * 12)}</span>
                                        </div>
                                        <div className="bg-slate-50 border border-slate-200 px-3 py-2 rounded-lg">
                                            <span className="text-[10px] font-bold text-slate-400 uppercase block">Em 5 Anos</span>
                                            <span className="font-bold text-emerald-600">{formatBRL(sug.saving * 60)}</span>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                  );
                })}
            </div>
        </ScrollArea>

        <div className="p-6 border-t border-slate-200 bg-white rounded-b-lg">
            <DialogFooter>
            <Button onClick={onClose} size="lg" className="w-full md:w-auto bg-slate-900 hover:bg-slate-800">
                Entendi, vou aplicar <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
            </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  );
}