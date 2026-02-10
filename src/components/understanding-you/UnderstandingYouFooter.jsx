
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight, Save, Check, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function UnderstandingYouFooter({ 
  currentPhaseIndex = 0, 
  totalPhases = 1, 
  onNext, 
  onPrevious, 
  canGoNext = false, 
  canGoPrevious = false, 
  onSave 
}) {
  const [saveStatus, setSaveStatus] = useState('idle'); // idle, saving, saved
  const isLastPhase = currentPhaseIndex === totalPhases - 1;

  const handleSave = async () => {
    if (!onSave) return;
    
    setSaveStatus('saving');
    // Simulate network delay if strictly local, or actual await if async
    await new Promise(resolve => setTimeout(resolve, 800));
    const success = onSave();
    
    if (success) {
      setSaveStatus('saved');
      setTimeout(() => setSaveStatus('idle'), 2000);
    } else {
      setSaveStatus('idle');
    }
  };

  return (
    <footer className="bg-slate-900 border-t border-slate-800 p-4 sticky bottom-0 z-10">
        <div className="container mx-auto max-w-5xl flex items-center justify-between">
            <Button
                variant="outline"
                onClick={onPrevious}
                disabled={!canGoPrevious}
                className={cn(
                  "bg-slate-900/60 text-slate-100 border-slate-700 hover:bg-slate-800 hover:border-cyan-500/60 gap-2 transition-all",
                  !canGoPrevious && "opacity-60 cursor-not-allowed hover:border-slate-700"
                )}
            >
                <ChevronLeft className="w-4 h-4" /> Anterior
            </Button>

            <div className="flex items-center gap-4">
                <span className="text-xs font-mono text-slate-500 hidden sm:inline-block">
                    Passo {currentPhaseIndex + 1} de {totalPhases}
                </span>

                <Button 
                    variant="outline" 
                    onClick={handleSave}
                    disabled={saveStatus !== 'idle'}
                    className={cn(
                      "hidden sm:flex bg-slate-900/60 text-slate-100 border-slate-700 hover:bg-slate-800 hover:border-cyan-500/60 gap-2 min-w-[140px] transition-all",
                      saveStatus === 'saving' && "opacity-80 cursor-wait",
                      saveStatus === 'saved' && "border-green-500/50 bg-green-600/20 text-green-300 hover:bg-green-600/30 hover:border-green-500/60"
                    )}
                >
                    {saveStatus === 'saving' ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" /> Salvando...
                      </>
                    ) : saveStatus === 'saved' ? (
                      <>
                         <Check className="w-4 h-4" /> Salvo!
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4" /> Salvar Rascunho
                      </>
                    )}
                </Button>

                {!isLastPhase ? (
                    <Button 
                        onClick={onNext}
                        disabled={!canGoNext}
                        className={cn(
                           "bg-blue-600 hover:bg-blue-500 text-white border border-blue-500/50 gap-2 px-6 shadow-lg shadow-blue-900/20 transition-all",
                           !canGoNext && "opacity-60 cursor-not-allowed hover:bg-blue-600"
                        )}
                    >
                        Próximo <ChevronRight className="w-4 h-4" />
                    </Button>
                ) : (
                   <div className="w-[100px]" /> /* Spacer to balance layout on last step since button is inside content */
                )}
            </div>
        </div>
    </footer>
  );
}
