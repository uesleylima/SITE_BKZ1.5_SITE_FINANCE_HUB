
import React from 'react';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight, Save, Phone } from 'lucide-react';

export default function CreditFooter({ activeStep, totalSteps, onPrev, onNext }) {
  return (
    <div className="sticky bottom-0 z-10 bg-slate-950/80 backdrop-blur-md border-t border-slate-800 p-4">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        
        {/* Left: Nav */}
        <Button 
            variant="ghost" 
            onClick={onPrev} 
            disabled={activeStep === 1}
            className="text-slate-400 hover:text-white hover:bg-slate-800 gap-2 pl-2"
        >
            <ChevronLeft className="w-5 h-5" /> Anterior
        </Button>

        {/* Center: Progress */}
        <div className="hidden sm:flex flex-col items-center gap-1">
            <span className="text-sm font-medium text-slate-300">Etapa {activeStep} de {totalSteps}</span>
            <div className="w-32 h-1 bg-slate-800 rounded-full overflow-hidden">
                <div 
                    className="h-full bg-blue-500 transition-all duration-500 ease-out"
                    style={{ width: `${(activeStep / totalSteps) * 100}%` }}
                />
            </div>
        </div>

        {/* Right: Actions & Nav */}
        <div className="flex items-center gap-3">
             <Button variant="outline" size="sm" className="hidden sm:flex bg-transparent border-slate-700 text-slate-400 hover:text-white hover:border-slate-500 gap-2">
                <Save className="w-4 h-4" /> Salvar
             </Button>
             
             <Button size="sm" className="hidden md:flex bg-blue-600/20 hover:bg-blue-600/30 text-blue-400 border border-blue-500/30 gap-2">
                <Phone className="w-4 h-4" /> Falar com Assessor
             </Button>

            <Button 
                onClick={onNext} 
                disabled={activeStep === totalSteps}
                className="bg-white text-slate-900 hover:bg-slate-200 font-bold gap-2 pr-2 ml-2"
            >
                Próximo <ChevronRight className="w-5 h-5" />
            </Button>
        </div>
      </div>
    </div>
  );
}
