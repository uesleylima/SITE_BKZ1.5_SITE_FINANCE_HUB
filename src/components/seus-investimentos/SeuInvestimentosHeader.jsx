import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ChevronLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';

export default function SeuInvestimentosHeader({ currentPhase, phases }) {
  const navigate = useNavigate();
  const currentIdx = phases.findIndex(p => p.id === currentPhase.id);
  const progress = Math.round(((currentIdx + 1) / phases.length) * 100);

  return (
    <div className="fixed top-0 left-0 right-0 z-50 bg-slate-800/30 backdrop-blur-sm border-b border-slate-700/50 h-24 flex items-center">
      <div className="w-full max-w-7xl mx-auto px-6 py-6 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => navigate('/dashboard')}
            className="text-slate-400 hover:text-white hover:bg-slate-700/50 rounded-full"
          >
            <ChevronLeft className="w-6 h-6" />
          </Button>
          <div className="flex flex-col">
            <h1 className="text-2xl font-bold text-white tracking-tight leading-none">
              Seus Investimentos
            </h1>
            <p className="text-sm text-slate-400 font-medium mt-1">
              Jornada R1 &bull; Etapa 2
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-6">
          <div className="text-right hidden md:block">
            <span className="block text-xs font-semibold uppercase tracking-wide text-cyan-400 mb-1">
              FASE {currentIdx + 1} DE {phases.length} ETAPAS
            </span>
            <span className="block text-sm font-medium text-slate-200">
              {currentPhase?.title}
            </span>
          </div>
          <div className="w-32 h-2 bg-slate-700/50 rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 transition-all duration-700 ease-in-out shadow-[0_0_10px_rgba(6,182,212,0.5)]"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}