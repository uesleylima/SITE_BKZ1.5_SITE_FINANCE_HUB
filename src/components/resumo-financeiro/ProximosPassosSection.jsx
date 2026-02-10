import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { CheckCircle2, Circle, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';

export default function ProximosPassosSection() {
  const navigate = useNavigate();

  const steps = [
    {
        title: "Complete seu Perfil de Investidor",
        description: "Fundamental para calibrarmos as recomendações de risco.",
        time: "5 min",
        link: "/jornada-r1/investimentos",
        done: true
    },
    {
        title: "Cadastre todas as suas Metas",
        description: "Quanto mais detalhado, melhor será a projeção.",
        time: "10 min",
        link: "/planejamento/metas",
        done: false
    },
    {
        title: "Revise seus Gastos Mensais",
        description: "Atualize sua planilha de orçamento para ver a real capacidade de aporte.",
        time: "15 min",
        link: "/financas/dashboard",
        done: false
    }
  ];

  return (
    <Card className="bg-slate-900 text-white border-0 overflow-hidden relative">
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600 rounded-full blur-[100px] opacity-20 pointer-events-none" />
        
        <CardContent className="p-8 relative z-10">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-center">
                <div className="lg:col-span-1 space-y-4">
                    <h2 className="text-2xl font-bold">Próximos Passos</h2>
                    <p className="text-slate-400">
                        Pequenas ações hoje geram grandes resultados no futuro. Siga este checklist para organizar sua vida financeira.
                    </p>
                    <div className="flex items-center gap-2">
                        <span className="text-3xl font-bold text-blue-400">33%</span>
                        <span className="text-sm text-slate-500">Concluído</span>
                    </div>
                    {/* Simple Progress Bar */}
                    <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                        <div className="h-full bg-blue-500 w-1/3" />
                    </div>
                </div>

                <div className="lg:col-span-2 space-y-3">
                    {steps.map((step, index) => (
                        <div key={index} className="flex items-center justify-between p-4 bg-slate-800/50 rounded-xl border border-slate-700 hover:border-slate-600 transition-colors group cursor-pointer" onClick={() => navigate(step.link)}>
                            <div className="flex items-center gap-4">
                                {step.done ? 
                                    <CheckCircle2 className="w-6 h-6 text-green-500" /> : 
                                    <Circle className="w-6 h-6 text-slate-500" />
                                }
                                <div>
                                    <h4 className={`font-medium ${step.done ? 'text-slate-400 line-through' : 'text-white'}`}>{step.title}</h4>
                                    <p className="text-sm text-slate-400">{step.description}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-4">
                                <span className="text-xs text-slate-500 font-mono bg-slate-900 px-2 py-1 rounded border border-slate-800">{step.time}</span>
                                <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-white transition-colors" />
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </CardContent>
    </Card>
  );
}