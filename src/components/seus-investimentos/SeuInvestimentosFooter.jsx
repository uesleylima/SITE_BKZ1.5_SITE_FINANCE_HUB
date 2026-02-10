import React from 'react';
import { Button } from '@/components/ui/button';
import { ArrowLeft, ArrowRight, Save, Loader2, Check } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function SeuInvestimentosFooter({ 
    currentPhaseIndex, 
    totalPhases, 
    onNext, 
    onPrevious, 
    onSave,
    isSaving 
}) {
  const [showSaved, setShowSaved] = React.useState(false);

  const handleSave = async () => {
    if (onSave) {
        await onSave();
        setShowSaved(true);
        setTimeout(() => setShowSaved(false), 2000);
    }
  };

  const isFirstPhase = currentPhaseIndex === 0;
  // Note: We might want to show the footer on the last phase for "Finalizar" but the component for Phase 6 has its own button.
  // Standardizing to hide "Next" on last phase, but keep "Previous".
  const isLastPhase = currentPhaseIndex === totalPhases - 1;

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-slate-800/30 backdrop-blur-sm border-t border-slate-700/50 py-6 px-8 z-40">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
            
            {/* Left: Previous */}
            <div className="w-1/3">
                <Button
                    variant="ghost"
                    onClick={onPrevious}
                    disabled={isFirstPhase}
                    className={cn(
                        "bg-slate-900/60 border border-slate-700 text-slate-300 hover:text-white hover:border-cyan-500/60 hover:bg-slate-800 transition-all rounded-xl px-6",
                        isFirstPhase && "opacity-0 pointer-events-none"
                    )}
                >
                    <ArrowLeft className="w-4 h-4 mr-2" /> Anterior
                </Button>
            </div>

            {/* Center: Save */}
            <div className="w-1/3 flex justify-center">
                 <Button
                    variant="outline"
                    onClick={handleSave}
                    disabled={isSaving}
                    className={cn(
                        "bg-slate-900/60 border border-slate-700 text-slate-300 hover:text-white hover:border-cyan-500/60 hover:bg-slate-800 transition-all rounded-xl px-8 min-w-[160px]",
                        showSaved && "border-green-500/50 text-green-400 bg-green-500/10"
                    )}
                >
                    {isSaving ? (
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    ) : showSaved ? (
                        <Check className="w-4 h-4 mr-2" />
                    ) : (
                        <Save className="w-4 h-4 mr-2" />
                    )}
                    {showSaved ? 'Salvo!' : 'Salvar Rascunho'}
                </Button>
            </div>

            {/* Right: Next */}
            <div className="w-1/3 flex justify-end">
                {!isLastPhase ? (
                    <Button
                        onClick={onNext}
                        disabled={isSaving}
                        className="bg-blue-600 hover:bg-blue-500 border border-blue-500/50 text-white shadow-lg shadow-blue-900/20 font-semibold rounded-xl px-8 transition-all"
                    >
                        Próximo
                        <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                ) : (
                    <div className="w-[110px]" /> /* Spacer */
                )}
            </div>
        </div>
    </div>
  );
}