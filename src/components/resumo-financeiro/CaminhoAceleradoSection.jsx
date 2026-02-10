import React from 'react';
import { Home, TrendingUp, DollarSign, ArrowRight } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

export default function CaminhoAceleradoSection() {
  
  const strategies = [
    {
      title: "Vender Imóvel Imobilizado",
      icon: Home,
      color: "text-orange-600",
      bgColor: "bg-orange-50",
      borderColor: "border-orange-200",
      badgeColor: "bg-orange-100 text-orange-700",
      description: "Transformar patrimônio físico estagnado em capital líquido investido.",
      impact: "Alto aumento de liquidez imediata",
      risk: "Médio (Perda de lastro físico)"
    },
    {
      title: "Alavancagem Inteligente",
      icon: TrendingUp,
      color: "text-red-600",
      bgColor: "bg-red-50",
      borderColor: "border-red-200",
      badgeColor: "bg-red-100 text-red-700",
      description: "Utilizar crédito estruturado para multiplicar exposição a ativos rentáveis.",
      impact: "Potencialização exponencial de retornos",
      risk: "Alto (Risco de execução)"
    },
    {
      title: "Aumentar Aporte Mensal",
      icon: DollarSign,
      color: "text-emerald-600",
      bgColor: "bg-emerald-50",
      borderColor: "border-emerald-200",
      badgeColor: "bg-emerald-100 text-emerald-700",
      description: "Revisão agressiva de custos ou novas fontes de renda para investir mais.",
      impact: "Crescimento consistente e seguro",
      risk: "Baixo (Depende de fluxo de caixa)"
    }
  ];

  return (
    <div className="space-y-6">
      <div className="text-center md:text-left">
        <h2 className="text-2xl font-bold text-slate-900">Caminho Acelerado - Opções de Estratégia</h2>
        <p className="text-slate-600 mt-2 max-w-3xl">
          Para atingir seus objetivos mais rapidamente, é necessário ir além do convencional. 
          Abaixo estão estratégias que podem destravar valor no seu patrimônio atual.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {strategies.map((strategy, index) => (
          <Card key={index} className={`flex flex-col border-2 transition-all hover:shadow-lg ${strategy.borderColor}`}>
            <CardHeader className={`${strategy.bgColor} pb-4 border-b ${strategy.borderColor}`}>
              <div className="flex justify-between items-start">
                <div className={`p-3 rounded-xl bg-white shadow-sm ${strategy.color}`}>
                  <strategy.icon className="w-6 h-6" />
                </div>
                <Badge className={`${strategy.badgeColor} border-0`}>Estratégia {index + 1}</Badge>
              </div>
              <CardTitle className="mt-4 text-lg font-bold text-slate-900">{strategy.title}</CardTitle>
            </CardHeader>
            <CardContent className="flex-1 pt-6 space-y-4">
              <p className="text-sm text-slate-700 leading-relaxed">
                {strategy.description}
              </p>
              
              <div className="space-y-3 pt-2">
                <div>
                   <span className="text-xs font-bold uppercase text-slate-400 tracking-wider">Impacto Financeiro</span>
                   <p className="text-sm font-medium text-slate-900">{strategy.impact}</p>
                </div>
                <div>
                   <span className="text-xs font-bold uppercase text-slate-400 tracking-wider">Nível de Risco</span>
                   <p className="text-sm font-medium text-slate-900">{strategy.risk}</p>
                </div>
              </div>
            </CardContent>
            <CardFooter className="pt-2">
              <Button variant="outline" className="w-full group hover:bg-slate-50">
                Simular Estratégia <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}