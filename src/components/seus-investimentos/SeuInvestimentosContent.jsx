import React from 'react';
import { Loader2 } from 'lucide-react';
import SeuInvestimentosFase1 from './phases/SeuInvestimentosFase1';
import SeuInvestimentosFase2 from './phases/SeuInvestimentosFase2';
import SeuInvestimentosFase3 from './phases/SeuInvestimentosFase3';
import SeuInvestimentosFase4 from './phases/SeuInvestimentosFase4';
import SeuInvestimentosFase5 from './phases/SeuInvestimentosFase5';
import SeuInvestimentosFase6 from './phases/SeuInvestimentosFase6';

export default function SeuInvestimentosContent({ 
    currentPhase, 
    isLoading,
    // Props passed down to phases
    formData,
    updateFormData,
    addListItem,
    removeListItem,
    updateListItem,
    finalizeJornada,
    isSaving,
    goToPhase // Ensure this is received from parent hook/state
}) {
  if (!currentPhase) return null;

  // Defensive check for formData
  if (!formData && !isLoading) {
      return (
        <div className="flex flex-col items-center justify-center min-h-[400px] text-center p-8">
            <p className="text-slate-400 text-lg">Erro: Dados do formulário não encontrados.</p>
            <p className="text-slate-500 text-sm mt-2">Por favor, recarregue a página ou tente novamente mais tarde.</p>
        </div>
      );
  }

  const Icon = currentPhase.icon;

  const renderContent = () => {
    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[400px]">
                <Loader2 className="w-12 h-12 text-cyan-500 animate-spin mb-4" />
                <p className="text-slate-400">Carregando seus dados...</p>
            </div>
        );
    }

    switch(currentPhase.id) {
        case 1:
             return <SeuInvestimentosFase1 formData={formData} updateFormData={updateFormData} />;
        case 2:
             return <SeuInvestimentosFase2 formData={formData} addListItem={addListItem} removeListItem={removeListItem} updateListItem={updateListItem} />;
        case 3:
             return <SeuInvestimentosFase3 formData={formData} updateFormData={updateFormData} addListItem={addListItem} removeListItem={removeListItem} updateListItem={updateListItem} />;
        case 4:
             return <SeuInvestimentosFase4 formData={formData} addListItem={addListItem} removeListItem={removeListItem} updateListItem={updateListItem} />;
        case 5:
             return <SeuInvestimentosFase5 formData={formData} addListItem={addListItem} removeListItem={removeListItem} updateListItem={updateListItem} />;
        case 6:
             return <SeuInvestimentosFase6 formData={formData} finalizeJornada={finalizeJornada} isSaving={isSaving} goToPhase={goToPhase} />;
        default:
             return <div>Fase não encontrada</div>;
    }
  };

  return (
    <div className="flex-1 bg-slate-950 min-h-screen">
      <div className="max-w-4xl mx-auto px-6 md:px-8 py-8 pb-32">
        
        {/* Header Block */}
        <div className="flex items-start gap-5 mb-10 animate-in fade-in slide-in-from-top-4 duration-500">
            <div className="p-4 bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl border border-slate-700/50 shadow-xl shrink-0">
                <Icon className="w-8 h-8 text-cyan-400" />
            </div>
            <div className="pt-1">
                <h2 className="text-3xl font-bold text-white tracking-tight mb-2">
                    {currentPhase.title}
                </h2>
                <p className="text-slate-400 text-lg leading-relaxed max-w-2xl">
                    {currentPhase.description}
                </p>
            </div>
        </div>

        {/* Content Area */}
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 delay-150">
            {renderContent()}
        </div>

      </div>
    </div>
  );
}