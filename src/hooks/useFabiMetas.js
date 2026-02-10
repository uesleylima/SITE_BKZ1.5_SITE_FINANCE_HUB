
import { useState, useCallback } from 'react';
import { useToast } from '@/components/ui/use-toast';

export function useFabiMetas() {
  const { toast } = useToast();
  const [isThinking, setIsThinking] = useState(false);

  const sendMessage = useCallback(async (message) => {
    setIsThinking(true);
    // Simulation of AI response delay
    await new Promise(resolve => setTimeout(resolve, 1500));
    setIsThinking(false);
    
    // Fallback response for now
    return {
      text: "Entendi seu objetivo! Estou analisando as melhores estratégias para você alcançar essa meta mais rápido. Em breve trarei recomendações personalizadas.",
      actions: ['ver_simulacao', 'ajustar_aporte']
    };
  }, []);

  const suggestContributionPlan = useCallback((meta) => {
    const valorRestante = meta.valor_meta - meta.valor_atual;
    const mesesRestantes = meta.prazo_meses || 12;
    const aporteSugerido = valorRestante / mesesRestantes;

    return {
      valorMensal: aporteSugerido,
      dicas: [
        "Aumente seus aportes em 10% a cada ano",
        "Invista em ativos de renda fixa atrelados à inflação",
        "Revise esta meta trimestralmente"
      ]
    };
  }, []);

  const celebrateMilestone = useCallback((type, metaName) => {
    const messages = {
      primeira_meta: `Parabéns! Criar a meta "${metaName}" é o primeiro passo para a liberdade financeira! 🚀`,
      primeiro_aporte: `Excelente! O primeiro aporte em "${metaName}" foi registrado. O efeito dos juros compostos começa agora! 🌱`,
      progresso_50: `Uau! Você já completou 50% de "${metaName}". A metade do caminho já foi! Continue assim! ⭐`,
      conclusao: `INCREÍVEL! A meta "${metaName}" foi conquistada! Hora de celebrar essa vitória! 🏆`
    };

    toast({
      title: "Nova Conquista Desbloqueada!",
      description: messages[type] || "Parabéns pelo progresso!",
      className: "bg-emerald-950 border-emerald-500 text-white",
      duration: 5000,
    });
  }, [toast]);

  return {
    isThinking,
    sendMessage,
    suggestContributionPlan,
    celebrateMilestone
  };
}
