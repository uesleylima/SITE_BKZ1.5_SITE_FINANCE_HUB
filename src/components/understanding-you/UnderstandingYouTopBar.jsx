
import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import { Progress } from '@/components/ui/progress';

export default function UnderstandingYouTopBar({ currentPhase, phases }) {
  const navigate = useNavigate();

  // Calculate overall progress based on phase index
  const currentIndex = phases.findIndex(p => p.id === currentPhase?.id);
  const progressValue = ((currentIndex + 1) / phases.length) * 100;

  return (
    <header className="bg-slate-900 border-b border-slate-800 sticky top-0 z-20 h-16 w-full">
      <div className="h-full px-6 flex items-center justify-between">
         <div className="flex items-center gap-4">
             <Button 
                variant="ghost" 
                size="icon" 
                onClick={() => navigate('/dashboard')}
                className="text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
             >
                 <ArrowLeft className="w-5 h-5" />
             </Button>
             <div>
                 <h1 className="text-base font-bold text-white leading-none">Entendendo Você</h1>
                 <p className="text-[11px] text-slate-500 mt-1 uppercase tracking-wider">Jornada R1 &bull; Etapa Inicial</p>
             </div>
         </div>

         <div className="flex items-center gap-6 w-full max-w-sm md:max-w-md ml-auto">
             <div className="flex-1 text-right hidden sm:block">
                 <div className="flex items-center justify-end gap-2 mb-1">
                    <span className="text-[10px] font-bold text-cyan-400 uppercase tracking-wider">
                        PASSO {currentIndex + 1} DE {phases.length}
                    </span>
                    <span className="text-[10px] font-mono text-slate-500">
                        {Math.round(progressValue)}%
                    </span>
                 </div>
                 <p className="text-xs font-medium text-slate-300 truncate">
                     {currentPhase?.title}
                 </p>
             </div>
             <div className="w-24 sm:w-32">
                 <Progress 
                    value={progressValue} 
                    className="h-1.5 bg-slate-800" 
                    indicatorClassName="bg-gradient-to-r from-cyan-600 to-blue-500 shadow-[0_0_10px_rgba(6,182,212,0.5)]" 
                 />
             </div>
         </div>
      </div>
      
      {/* Decorative gradient line */}
      <div className="absolute bottom-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-cyan-500/20 to-transparent w-full" />
    </header>
  );
}
