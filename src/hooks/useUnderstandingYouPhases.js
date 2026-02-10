
import { useState, useMemo } from 'react';
import { User, Briefcase, Calculator, CheckCircle2 } from 'lucide-react';

export function useUnderstandingYouPhases(initialPhase = 1) {
  const [currentPhaseIndex, setCurrentPhaseIndex] = useState(initialPhase - 1);

  const phases = useMemo(() => [
    {
      id: 'phase1',
      title: 'Dados Pessoais & Família',
      description: 'Começamos pelos dados básicos para entender sua estrutura familiar.',
      icon: User,
      label: 'Fase 1 de 4',
      progress: 25
    },
    {
      id: 'phase2',
      title: 'Vida Profissional & Renda',
      description: 'Conte-nos sobre sua carreira e como você gera sua renda.',
      icon: Briefcase,
      label: 'Fase 2 de 4',
      progress: 50
    },
    {
      id: 'phase3',
      title: 'Situação Financeira',
      description: 'Um panorama rápido do seu momento financeiro atual.',
      icon: Calculator,
      label: 'Fase 3 de 4',
      progress: 75
    },
    {
      id: 'phase4',
      title: 'Confirmação',
      description: 'Revise seus dados para garantir a melhor estratégia.',
      icon: CheckCircle2,
      label: 'Fase 4 de 4',
      progress: 100
    }
  ], []);

  const currentPhase = phases[currentPhaseIndex];

  const nextPhase = () => {
    if (currentPhaseIndex < phases.length - 1) {
      setCurrentPhaseIndex(prev => prev + 1);
    }
  };

  const prevPhase = () => {
    if (currentPhaseIndex > 0) {
      setCurrentPhaseIndex(prev => prev - 1);
    }
  };

  const goToPhase = (phaseId) => {
    const index = phases.findIndex(p => p.id === phaseId);
    if (index !== -1) {
      setCurrentPhaseIndex(index);
    }
  };

  return {
    phases,
    currentPhase,
    currentPhaseIndex,
    nextPhase,
    prevPhase,
    goToPhase
  };
}
