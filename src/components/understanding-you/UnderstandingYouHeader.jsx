
import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import { Progress } from '@/components/ui/progress';

export default function UnderstandingYouHeader({ currentPhase }) {
  const navigate = useNavigate();

  // Defensive check
  if (!currentPhase) {
    return (
      <header className="bg-slate-900 border-b border-slate-800 sticky top-0 z-10 h-16 flex items-center justify-between px-4">
         <div className="flex items-center gap-4">
             <Button 
                variant="ghost" 
                size="icon" 
                onClick={() => navigate('/jornada-r1/investimentos')}
                className="text-slate-400 hover:text-white hover:bg-slate-800"
             >
                 <ArrowLeft className="w-5 h-5" />
             </Button>
             <div className="h-4 w-32 bg-slate-800 rounded animate-pulse"></div>
         </div>
      </header>
    );
  }

  return (
    <header className="bg-slate-900 border-b border-slate-800 sticky top-0 z-10">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
         <div className="flex items-center gap-4">
             <Button 
                variant="ghost" 
                size="icon" 
                onClick={() => navigate('/jornada-r1/investimentos')}
                className="text-slate-400 hover:text-white hover:bg-slate-800"
             >
                 <ArrowLeft className="w-5 h-5" />
             </Button>
             <div>
                 <h1 className="text-lg font-bold text-white leading-none">Entendendo Você</h1>
                 <p className="text-xs text-slate-500 mt-1">Jornada R1 &bull; Etapa Inicial</p>
             </div>
         </div>

         <div className="flex items-center gap-4 w-full max-w-xs md:max-w-md">
             <div className="flex-1 text-right hidden sm:block">
                 <p className="text-xs font-bold text-cyan-400 uppercase tracking-wider mb-1">
                     {currentPhase.label || 'Fase'}
                 </p>
                 <p className="text-xs text-slate-400">
                     {currentPhase.title || 'Carregando...'}
                 </p>
             </div>
             <div className="w-24 sm:w-32">
                 <Progress value={currentPhase.progress || 0} className="h-2 bg-slate-800" indicatorClassName="bg-gradient-to-r from-cyan-600 to-blue-500" />
                 <p className="text-[10px] text-right text-slate-500 mt-1 font-mono">{currentPhase.progress || 0}%</p>
             </div>
         </div>
      </div>
      
      {/* Decorative gradient line */}
      <div className="h-[1px] bg-gradient-to-r from-transparent via-cyan-500/50 to-transparent w-full" />
    </header>
  );
}
