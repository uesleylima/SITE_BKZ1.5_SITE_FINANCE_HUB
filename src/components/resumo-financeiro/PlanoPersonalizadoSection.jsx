import React from 'react';
import { Lightbulb, CheckCircle, TrendingUp, DollarSign } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';

export default function PlanoPersonalizadoSection({ goalsAnalysis, metrics, financas }) {
  const navigate = useNavigate();

  const handleReverMetas = () => navigate('/planejamento/metas');
  const handleRevisarGastos = () => navigate('/financas/dashboard');

  const custoMensal = financas?.custo_vida_mensal 
    ? new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(financas.custo_vida_mensal)
    : 'R$ 0,00';

  return (
    <div className="space-y-6">
        <div className="flex items-center gap-3">
            <div className="p-2 bg-yellow-100 rounded-lg text-yellow-600">
                <Lightbulb size={24} />
            </div>
            <h2 className="text-2xl font-bold text-slate-900">Seu Plano Personalizado</h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* Card 1: Metas Concluídas */}
            <Card className="border-l-4 border-green-600 bg-green-50 shadow-sm hover:shadow-md transition-shadow">
                <CardContent className="p-6 flex flex-col items-start gap-4 h-full justify-between">
                    <div className="flex items-start gap-4">
                        <div className="p-3 rounded-full flex-shrink-0 bg-green-100">
                            <CheckCircle className="w-6 h-6 text-green-600" />
                        </div>
                        <div>
                            <h3 className="text-lg font-bold text-slate-900 mb-1">Metas Concluídas ✓</h3>
                            <p className="text-slate-700 text-sm leading-relaxed">
                                Parabéns! Sua saúde financeira está evoluindo. Continue monitorando seus objetivos ou defina novos sonhos para acelerar sua independência.
                            </p>
                        </div>
                    </div>
                    <Button 
                        className="w-full bg-green-600 hover:bg-green-700 text-white font-bold"
                        onClick={handleReverMetas}
                    >
                        Rever Metas
                    </Button>
                </CardContent>
            </Card>

            {/* Card 2: Revisão de Gastos */}
            <Card className="border-l-4 border-blue-600 bg-blue-50 shadow-sm hover:shadow-md transition-shadow">
                 <CardContent className="p-6 flex flex-col items-start gap-4 h-full justify-between">
                    <div className="flex items-start gap-4">
                        <div className="p-3 rounded-full flex-shrink-0 bg-blue-100">
                            <DollarSign className="w-6 h-6 text-blue-600" />
                        </div>
                        <div>
                            <h3 className="text-lg font-bold text-slate-900 mb-1">Revisão de Gastos Fixos</h3>
                            <p className="text-slate-700 text-sm leading-relaxed mb-2">
                                Uma gestão eficiente começa pelo controle. Seu custo de vida médio atual é de:
                            </p>
                            <p className="text-2xl font-extrabold text-slate-900">
                                {custoMensal}
                            </p>
                        </div>
                    </div>
                    <Button 
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold"
                        onClick={handleRevisarGastos}
                    >
                        Revisar Gastos
                    </Button>
                </CardContent>
            </Card>

        </div>
    </div>
  );
}