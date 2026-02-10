import React from 'react';
import { Progress } from '@/components/ui/progress';
import { CheckCircle2, Circle } from 'lucide-react';

const ProgressSummary = () => {
  const steps = [
    { label: "Preenchimento Diagnóstico", done: true },
    { label: "Conexão Bancária", done: false },
    { label: "Definição de Fluxo de Caixa", done: true },
    { label: "Piloto de Histórico", done: false },
    { label: "Revisão Fiscal", done: false },
  ];
  
  const completed = steps.filter(s => s.done).length;
  const progress = (completed / steps.length) * 100;

  return (
    <div className="mb-8 bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
       <div className="flex flex-col md:flex-row items-center gap-6">
          <div className="w-full md:w-64 shrink-0 space-y-2">
             <div className="flex justify-between text-sm font-bold">
                <span>Seu Progresso</span>
                <span className="text-blue-600">{progress}%</span>
             </div>
             <Progress value={progress} className="h-3" />
          </div>
          
          <div className="hidden md:block w-px h-10 bg-slate-200 dark:bg-slate-700 mx-2"></div>
          
          <div className="flex-1 flex items-center gap-2 overflow-x-auto whitespace-nowrap pb-2 md:pb-0 scrollbar-hide text-sm">
             {steps.map((step, idx) => (
                <React.Fragment key={idx}>
                  <div className={`flex items-center gap-1.5 ${step.done ? 'text-green-600 font-bold' : 'text-slate-500'}`}>
                      {step.done ? <CheckCircle2 className="w-4 h-4" /> : <Circle className="w-4 h-4" />}
                      {step.label}
                  </div>
                  {idx < steps.length - 1 && (
                    <span className="text-slate-300 mx-2">|</span>
                  )}
                </React.Fragment>
             ))}
          </div>
       </div>
    </div>
  );
};

export default ProgressSummary;