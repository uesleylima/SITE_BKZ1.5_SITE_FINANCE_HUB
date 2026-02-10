
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Database, FileText, Calculator, Lightbulb, PackageCheck, ArrowRight, ArrowLeft } from 'lucide-react';
import IrImportationStep from '@/components/ir/IrImportationStep';
import IrDocumentationStep from '@/components/ir/IrDocumentationStep';
import IrSimulatorStep from '@/components/ir/IrSimulatorStep';
import IrOpportunitiesStep from '@/components/ir/IrOpportunitiesStep';
import IrDeliveryStep from '@/components/ir/IrDeliveryStep';

export default function IrWizard() {
  const [step, setStep] = useState(1);
  
  const steps = [
    { id: 1, label: "Importação", icon: Database },
    { id: 2, label: "Documentação", icon: FileText },
    { id: 3, label: "Simulador", icon: Calculator },
    { id: 4, label: "Oportunidades", icon: Lightbulb },
    { id: 5, label: "Entrega", icon: PackageCheck },
  ];

  const nextStep = () => setStep(s => Math.min(s + 1, 5));
  const prevStep = () => setStep(s => Math.max(s - 1, 1));

  return (
    <div className="space-y-8">
       {/* Steps Indicator */}
       <div className="flex justify-between items-center mb-8 relative px-4 md:px-12">
          <div className="absolute left-4 right-4 md:left-12 md:right-12 top-1/2 h-0.5 bg-slate-800 -z-10 rounded-full transform -translate-y-1/2"></div>
          {steps.map((s) => (
             <button 
                key={s.id}
                onClick={() => setStep(s.id)}
                className={`flex flex-col items-center gap-2 group ${step === s.id ? 'opacity-100' : 'opacity-60 hover:opacity-100'}`}
             >
                <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-300 bg-[#050815] z-10 ${step === s.id ? 'border-blue-500 text-blue-400 scale-110 shadow-lg shadow-blue-500/20' : step > s.id ? 'border-green-500 text-green-500' : 'border-slate-700 text-slate-500'}`}>
                    <s.icon size={18} />
                </div>
                <span className={`hidden md:block text-xs font-medium ${step === s.id ? 'text-blue-400' : 'text-slate-500'}`}>{s.label}</span>
             </button>
          ))}
       </div>

       {/* Step Content */}
       <div className="min-h-[400px]">
         {step === 1 && <IrImportationStep />}
         {step === 2 && <IrDocumentationStep />}
         {step === 3 && <IrSimulatorStep />}
         {step === 4 && <IrOpportunitiesStep />}
         {step === 5 && <IrDeliveryStep />}
       </div>

       {/* Navigation */}
       <div className="flex justify-between pt-6 border-t border-slate-800">
          <Button 
            variant="ghost" 
            onClick={prevStep} 
            disabled={step === 1}
            className="text-slate-400 hover:text-white"
          >
             <ArrowLeft className="mr-2 w-4 h-4" /> Voltar
          </Button>
          
          {step < 5 && (
              <Button 
                onClick={nextStep} 
                className="bg-blue-600 hover:bg-blue-500 text-white px-8"
              >
                 Próximo <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
          )}
       </div>
    </div>
  );
}
