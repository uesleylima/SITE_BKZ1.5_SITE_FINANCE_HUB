import React, { useState, useEffect, useCallback } from 'react';
import { 
  ClipboardList, 
  ChevronRight, 
  User, 
  TrendingUp, 
  Sparkles, 
  PlayCircle,
  Clock,
  CheckCircle2,
  Loader2
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { useJornadaNavigation } from '@/hooks/useJornadaNavigation';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { supabase } from '@/lib/customSupabaseClient';
import { cn } from '@/lib/utils';
import JornadaR1Modal from '@/components/JornadaR1/JornadaR1Modal';

export default function DiagnosticBlock() {
  const { startJornada } = useJornadaNavigation();
  const { user } = useAuth();
  const [modalOpen, setModalOpen] = useState(false);
  const [activeJornada, setActiveJornada] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // State to hold progress for each journey type
  const [progressData, setProgressData] = useState({
    'R1_ENTENDENDO_VOCE': { status: 'nao_iniciado', fase: 1, total: 4, percentual: 0 },
    'R1_INVESTIMENTOS': { status: 'nao_iniciado', fase: 1, total: 4, percentual: 0 }
  });

  const fetchProgress = useCallback(async () => {
    if (!user) return;
    
    try {
      // Fetch all diagnostics for this user that match our types
      const { data, error } = await supabase
        .from('diagnosticos_financeiros')
        .select('jornada_tipo, fase_atual, status, percentual_conclusao')
        .eq('cliente_id', user.id)
        .in('jornada_tipo', ['R1_ENTENDENDO_VOCE', 'R1_INVESTIMENTOS']);

      if (error) throw error;

      const newProgress = { ...progressData };

      data?.forEach(diag => {
        if (newProgress[diag.jornada_tipo]) {
          // Calculate generic percentage if not provided (assuming 4 phases)
          const totalFases = 4;
          const currentPhase = diag.fase_atual || 1;
          
          let status = 'nao_iniciado';
          if (diag.status === 'completo') status = 'completo';
          else if (currentPhase > 1 || (diag.status === 'em_progresso')) status = 'em_progresso';
          
          // If complete, 100%. If in progress, calculate based on phase.
          let percent = 0;
          if (status === 'completo') percent = 100;
          else percent = Math.round(((currentPhase - 1) / totalFases) * 100);

          newProgress[diag.jornada_tipo] = {
            status,
            fase: currentPhase,
            total: totalFases,
            percentual: percent
          };
        }
      });

      setProgressData(newProgress);
    } catch (err) {
      console.error("Error fetching journey progress:", err);
    } finally {
      setLoading(false);
    }
  }, [user]);

  // Fetch on mount and when modal closes (to update progress)
  useEffect(() => {
    fetchProgress();
  }, [fetchProgress, modalOpen]);

  const handleAction = (tipo) => {
    setActiveJornada(tipo);
    // Use full page navigation for better experience, or toggle modal if preferred
    // For now using full page as it's more robust for complex forms
    startJornada(tipo);
  };

  const JourneyCard = ({ tipo, title, subtitle, icon: Icon, colorClass, bgClass }) => {
    const data = progressData[tipo] || { status: 'nao_iniciado', percentual: 0 };
    
    let StatusIcon = PlayCircle;
    let statusText = "Iniciar";
    let buttonVariant = "outline";
    
    if (data.status === 'completo') {
      StatusIcon = CheckCircle2;
      statusText = "Visualizar";
      buttonVariant = "ghost"; // More subtle for completed
    } else if (data.status === 'em_progresso') {
      StatusIcon = Clock;
      statusText = "Continuar";
      buttonVariant = "default"; // Prominent for continuing
    }

    return (
      <div className="group relative border rounded-lg p-3 hover:bg-slate-50 transition-all cursor-pointer" onClick={() => handleAction(tipo)}>
        <div className="flex justify-between items-start mb-2">
          <div className="flex items-center gap-3">
            <div className={cn("p-2 rounded-full transition-colors", bgClass)}>
              <Icon className={cn("w-4 h-4", colorClass)} />
            </div>
            <div>
              <div className="font-semibold text-slate-700 text-sm group-hover:text-blue-700 transition-colors">
                {title}
              </div>
              <div className="text-[10px] text-slate-500">
                {subtitle}
              </div>
            </div>
          </div>
          {data.status === 'completo' && (
             <CheckCircle2 className="w-4 h-4 text-green-500" />
          )}
        </div>

        {/* Progress Bar for In Progress items */}
        {data.status === 'em_progresso' && (
          <div className="mb-2 space-y-1">
             <div className="flex justify-between text-[10px] text-slate-500">
                <span>Fase {data.fase} de {data.total}</span>
                <span>{data.percentual}%</span>
             </div>
             <Progress value={data.percentual} className="h-1" />
          </div>
        )}

        {/* Status Badge / Action Text */}
        <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-100">
            <span className={cn(
              "text-[10px] font-medium px-2 py-0.5 rounded-full flex items-center gap-1",
              data.status === 'completo' ? "bg-green-100 text-green-700" :
              data.status === 'em_progresso' ? "bg-amber-100 text-amber-700" :
              "bg-slate-100 text-slate-600"
            )}>
              {data.status === 'completo' ? 'Concluído' : 
               data.status === 'em_progresso' ? 'Em andamento' : 'Não iniciado'}
            </span>
            
            <div className="flex items-center text-[10px] font-bold text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity">
               {statusText} <ChevronRight className="w-3 h-3 ml-1" />
            </div>
        </div>
      </div>
    );
  };

  return (
    <>
      <Card className="border border-slate-200 shadow-sm overflow-hidden bg-white">
        <div className="bg-[#ECF0F7] px-4 py-3 border-b border-slate-200 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-white rounded-md shadow-sm">
              <ClipboardList className="w-4 h-4 text-blue-600" />
            </div>
            <h3 className="font-bold text-slate-800 text-sm">Diagnóstico Financeiro</h3>
          </div>
          <span className="text-[10px] uppercase font-bold bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">
            Jornada R1
          </span>
        </div>

        <CardContent className="p-4 space-y-3">
           <div className="text-xs text-slate-500 mb-2">
             Complete suas jornadas para desbloquear recomendações exclusivas.
           </div>

           {loading ? (
             <div className="flex justify-center py-4">
               <Loader2 className="w-6 h-6 animate-spin text-blue-500" />
             </div>
           ) : (
             <div className="space-y-3">
               <JourneyCard 
                 tipo="R1_ENTENDENDO_VOCE"
                 title="Entendendo Você"
                 subtitle="Perfil e Situação Financeira"
                 icon={User}
                 colorClass="text-blue-600"
                 bgClass="bg-blue-100 group-hover:bg-blue-200"
               />

               <JourneyCard 
                 tipo="R1_INVESTIMENTOS"
                 title="Seus Investimentos"
                 subtitle="Patrimônio e Ativos"
                 icon={TrendingUp}
                 colorClass="text-green-600"
                 bgClass="bg-green-100 group-hover:bg-green-200"
               />
             </div>
           )}

           <div className="mt-2 p-3 bg-amber-50 border border-amber-100 rounded-lg flex gap-2">
              <Sparkles className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
              <div className="text-xs text-amber-800">
                <span className="font-bold">Dica:</span> Seus dados são salvos automaticamente a cada etapa.
              </div>
           </div>
        </CardContent>
      </Card>

      <JornadaR1Modal 
        isOpen={modalOpen} 
        onClose={() => setModalOpen(false)} 
        tipo={activeJornada} 
      />
    </>
  );
}