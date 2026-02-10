import React from 'react';
import UnderstandingYouPhase1 from './phases/UnderstandingYouPhase1';
import UnderstandingYouPhase2 from './phases/UnderstandingYouPhase2';
import UnderstandingYouPhase3 from './phases/UnderstandingYouPhase3';
import UnderstandingYouPhase4 from './phases/UnderstandingYouPhase4';

export default function UnderstandingYouContent({ 
  currentPhase, 
  formData, 
  onUpdate, 
  onAddListItem, 
  onRemoveListItem,
  onFinalize,
  documents,
  onUploadDocument,
  onDeleteDocument
}) {
  if (!currentPhase) {
    return <div className="flex-1 bg-slate-950 p-6 flex items-center justify-center text-slate-500">Carregando fase...</div>;
  }

  const Icon = currentPhase.icon;
  const safeFormData = formData || {};

  const renderPhaseContent = () => {
    switch(currentPhase.id) {
        case 'phase1': 
          return <UnderstandingYouPhase1 
            formData={safeFormData} 
            onUpdate={onUpdate}
            onAddListItem={onAddListItem}
            onRemoveListItem={onRemoveListItem}
          />;
        case 'phase2': 
          return <UnderstandingYouPhase2 
            formData={safeFormData} 
            onUpdate={onUpdate}
            onAddListItem={onAddListItem}
            onRemoveListItem={onRemoveListItem}
          />;
        case 'phase3': 
          return <UnderstandingYouPhase3 
            formData={safeFormData}
            onUpdate={onUpdate}
            documents={documents}
            onUploadDocument={onUploadDocument}
            onDeleteDocument={onDeleteDocument}
          />; 
        case 'phase4': 
          return <UnderstandingYouPhase4 
            formData={safeFormData} 
            onFinalize={(finalData) => {
                // We wrap the onFinalize logic to update local state first then call the hook method
                onUpdate('confirmacao_dados', true); 
                return onFinalize();
            }}
          />;
        default: return <div className="text-slate-400">Fase não encontrada.</div>;
    }
  };

  return (
    <div className="flex-1 bg-slate-950 p-6 md:p-8 overflow-y-auto custom-scrollbar">
        <div className="max-w-4xl mx-auto space-y-6">
            <div className="flex items-start gap-4 mb-6 animate-in fade-in slide-in-from-top-4 duration-500">
                <div className="p-3 bg-cyan-500/10 rounded-xl border border-cyan-500/20">
                    {Icon && <Icon className="w-6 h-6 text-cyan-400" />}
                </div>
                <div>
                    <h2 className="text-2xl font-bold text-white tracking-tight">{currentPhase.title}</h2>
                    <p className="text-slate-400">{currentPhase.description}</p>
                </div>
            </div>

            {renderPhaseContent()}
        </div>
    </div>
  );
}