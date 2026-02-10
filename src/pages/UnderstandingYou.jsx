import React from 'react';
import { useEntendendoVoce } from '@/hooks/useEntendendoVoce';
import { useUnderstandingYouPhases } from '@/hooks/useUnderstandingYouPhases';
import { useValidacaoEntendendoVoce } from '@/hooks/useValidacaoEntendendoVoce';
import UnderstandingYouTopBar from '@/components/understanding-you/UnderstandingYouTopBar';
import UnderstandingYouStepper from '@/components/understanding-you/UnderstandingYouStepper';
import UnderstandingYouContent from '@/components/understanding-you/UnderstandingYouContent';
import UnderstandingYouFooter from '@/components/understanding-you/UnderstandingYouFooter';
import { useToast } from '@/components/ui/use-toast';
import { Loader2 } from 'lucide-react';

export default function UnderstandingYou() {
  const { 
    data, 
    loading, 
    updateField, 
    updateNestedField, 
    addArrayItem, 
    removeArrayItem, 
    saveData,
    confirmarEFinalizarJornada,
    documents,
    uploadDocumento,
    deleteDocumento
  } = useEntendendoVoce();
  
  const { phases, currentPhaseIndex, nextPhase, prevPhase, goToPhase, currentPhase } = useUnderstandingYouPhases(data?.fase_atual || 1);
  const { validarFase1, validarFase2, validarFase3 } = useValidacaoEntendendoVoce();
  const { toast } = useToast();

  const handleNext = () => {
    // Validation Logic
    let errors = [];
    if (currentPhaseIndex === 0) errors = validarFase1(data);
    if (currentPhaseIndex === 1) errors = validarFase2(data);
    if (currentPhaseIndex === 2) errors = validarFase3(data, documents);
    
    if (errors.length > 0) {
      toast({
        title: "Atenção",
        description: errors[0], 
        variant: "destructive"
      });
      return;
    }

    // Save current progress before moving
    saveData({ ...data, fase_atual: currentPhaseIndex + 2 }); // +2 because index is 0-based, fase is 1-based, and we want NEXT phase
    nextPhase();
  };

  const handlePrevious = () => {
    saveData({ ...data, fase_atual: currentPhaseIndex }); 
    prevPhase();
  };
  
  const handleJumpToPhase = (phaseId) => {
      // Find the index of the phase we want to jump to
      const targetIndex = phases.findIndex(p => p.id === phaseId);
      
      // Allow jumping backwards or to the immediate next step if current is valid
      // For simplicity, we allow jumping to any previous phase
      if (targetIndex <= currentPhaseIndex) {
        goToPhase(phaseId);
      } else {
        // If jumping forward, validation logic should ideally apply, but for UI fluidity we might allow preview
        // if user has reached that stage before.
        // Here we stick to simple linear restriction for forward movement unless data is complete
        if (data.status === 'completed' || targetIndex === currentPhaseIndex + 1) {
             goToPhase(phaseId);
        }
      }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
         <Loader2 className="w-10 h-10 text-cyan-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-slate-950 text-white selection:bg-cyan-500/30">
        <UnderstandingYouTopBar currentPhase={currentPhase} phases={phases} />
        
        <div className="flex-1 container mx-auto max-w-7xl px-0 lg:px-6 py-0 lg:py-6">
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-0 lg:gap-8 h-full">
                {/* Left Sidebar - Stepper */}
                <div className="hidden lg:block lg:col-span-1 h-full">
                    <UnderstandingYouStepper 
                        phases={phases} 
                        currentPhaseIndex={currentPhaseIndex} 
                        onPhaseClick={handleJumpToPhase}
                    />
                </div>
                
                {/* Main Content Area */}
                <div className="lg:col-span-3 flex flex-col min-h-[calc(100vh-80px)] lg:min-h-0 bg-slate-950 lg:bg-transparent border-t lg:border-none border-slate-800">
                    <UnderstandingYouContent 
                        currentPhase={currentPhase}
                        formData={data}
                        onUpdate={updateField}
                        onAddListItem={addArrayItem}
                        onRemoveListItem={removeArrayItem}
                        onFinalize={confirmarEFinalizarJornada}
                        documents={documents}
                        onUploadDocument={uploadDocumento}
                        onDeleteDocument={deleteDocumento}
                    />
                    
                    <UnderstandingYouFooter 
                        currentPhaseIndex={currentPhaseIndex}
                        totalPhases={phases.length}
                        onNext={handleNext}
                        onPrevious={handlePrevious}
                        canGoNext={currentPhaseIndex < phases.length - 1}
                        canGoPrevious={currentPhaseIndex > 0}
                        onSave={() => saveData(data)}
                    />
                </div>
            </div>
        </div>
    </div>
  );
}