import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { 
  ArrowRight, CheckCircle2, Circle, CreditCard, Scale, RefreshCw, TrendingUp, ShieldAlert, ChevronDown, ChevronUp 
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const StepCard = ({ step, title, icon: Icon, color, isActive, isCompleted, onClick, children }) => {
  return (
    <motion.div 
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`border rounded-xl overflow-hidden transition-all duration-300 ${isActive ? 'shadow-lg ring-2 ring-offset-2 ring-blue-500 border-blue-200' : 'border-slate-200 dark:border-slate-800'}`}
    >
      <div 
        className={`p-4 flex items-center justify-between cursor-pointer ${isActive ? 'bg-slate-50 dark:bg-slate-900' : 'bg-white dark:bg-slate-950 hover:bg-slate-50'}`}
        onClick={onClick}
      >
        <div className="flex items-center gap-4">
           <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${isCompleted ? 'bg-green-500 text-white' : (isActive ? 'bg-blue-600 text-white' : 'bg-slate-200 text-slate-500')}`}>
              {isCompleted ? <CheckCircle2 className="w-5 h-5" /> : step}
           </div>
           <div>
              <h3 className={`font-bold text-lg ${isActive ? 'text-slate-900 dark:text-white' : 'text-slate-600'}`}>{title}</h3>
              {isActive && <p className="text-xs text-blue-600 font-medium animate-pulse">Em progresso...</p>}
           </div>
        </div>
        <div className={`p-2 rounded-full ${color}`}>
           <Icon className="w-5 h-5" />
        </div>
      </div>
      
      <AnimatePresence>
        {isActive && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }} 
            animate={{ height: 'auto', opacity: 1 }} 
            exit={{ height: 0, opacity: 0 }}
            className="border-t border-slate-100 dark:border-slate-800"
          >
             <div className="p-6 bg-white dark:bg-slate-950">
                {children}
             </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

const FinancialTrail = () => {
  const [activeStep, setActiveStep] = useState(1);
  const [mode, setMode] = useState('quick'); // 'quick' or 'detailed'

  const steps = [
    { id: 1, title: "Controle de Fluxo de Caixa", icon: TrendingUp, color: "bg-blue-100 text-blue-600" },
    { id: 2, title: "Otimização Fiscal", icon: Scale, color: "bg-amber-100 text-amber-600" },
    { id: 3, title: "Gestão de Dívidas", icon: ShieldAlert, color: "bg-red-100 text-red-600" },
    { id: 4, title: "Planejamento de Crédito", icon: CreditCard, color: "bg-purple-100 text-purple-600" },
    { id: 5, title: "Rebalanceamento Mensal", icon: RefreshCw, color: "bg-green-100 text-green-600" },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
       <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold">Trilha Financeira</h2>
          <div className="bg-slate-100 p-1 rounded-lg flex dark:bg-slate-800">
             <button 
                onClick={() => setMode('quick')}
                className={`px-4 py-1.5 text-xs font-bold rounded-md transition-all ${mode === 'quick' ? 'bg-white shadow text-blue-600' : 'text-slate-500'}`}
             >
                ⚡ Rápido (5 min)
             </button>
             <button 
                onClick={() => setMode('detailed')}
                className={`px-4 py-1.5 text-xs font-bold rounded-md transition-all ${mode === 'detailed' ? 'bg-white shadow text-blue-600' : 'text-slate-500'}`}
             >
                💼 Profissional
             </button>
          </div>
       </div>

       <div className="space-y-4">
          {steps.map((step) => (
             <StepCard 
                key={step.id}
                step={step.id}
                title={step.title}
                icon={step.icon}
                color={step.color}
                isActive={activeStep === step.id}
                isCompleted={activeStep > step.id}
                onClick={() => setActiveStep(step.id)}
             >
                {/* Content Logic based on Step and Mode */}
                <div className="space-y-4">
                   <p className="text-sm text-slate-600 dark:text-slate-300 mb-4">
                      {mode === 'quick' 
                         ? "Preencha os dados essenciais para uma análise rápida." 
                         : "Formulário detalhado para máxima precisão no planejamento."}
                   </p>
                   
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <Input placeholder={step.id === 1 ? "Entradas do Mês" : "Valor Total"} />
                      <Input placeholder={step.id === 1 ? "Saídas do Mês" : "Meta / Limite"} />
                      {mode === 'detailed' && (
                         <>
                           <Input placeholder="Observações" className="md:col-span-2" />
                           <Textarea placeholder="Detalhes adicionais..." className="md:col-span-2" />
                         </>
                      )}
                   </div>

                   <div className="flex justify-end gap-3 mt-4 pt-4 border-t border-slate-50 dark:border-slate-900">
                      <Button variant="ghost" size="sm">Pular</Button>
                      <Button variant="outline" size="sm" onClick={() => setMode('detailed')} className={mode === 'detailed' ? 'hidden' : ''}>
                         Ver Detalhado
                      </Button>
                      <Button size="sm" onClick={() => setActiveStep(prev => Math.min(prev + 1, 5))}>
                         Próximo Passo <ArrowRight className="w-4 h-4 ml-2" />
                      </Button>
                   </div>
                </div>
             </StepCard>
          ))}
       </div>
    </div>
  );
};

export default FinancialTrail;