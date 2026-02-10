
import { useState, useEffect, useCallback, useRef } from 'react';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { jornadaR1Service } from '@/services/jornadaR1Service';
import { useToast } from '@/components/ui/use-toast';
import { useEffectLog } from '@/hooks/useEffectLog';

export function useJornadaR1(tipoJornada = 'R1_ENTENDENDO_VOCE') {
  const { user } = useAuth();
  const { toast } = useToast();
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [diagnosticoId, setDiagnosticoId] = useState(null);
  const [faseAtual, setFaseAtual] = useState(1);
  const isMounted = useRef(true);
  
  // Estrutura de dados inicial
  const [dados, setDados] = useState({
    dados_pessoais: {},
    vida_profissional: {},
    investimentos: {},
    financas_pessoais: {},
    estrutura_familiar: {},
    metas_financeiras: {}
  });

  // Task 4: Cleanup
  useEffect(() => {
    isMounted.current = true;
    return () => { isMounted.current = false; };
  }, []);

  // Função para carregar dados iniciais
  // Task 3: Memoization fixed to rely on user.id primitive instead of user object
  const carregarDados = useCallback(async () => {
    if (!user?.id) {
      if (isMounted.current) setLoading(false);
      return;
    }

    if (isMounted.current) setLoading(true);
    try {
      const diag = await jornadaR1Service.carregarOuCriarDiagnostico(user.id, tipoJornada);
      
      if (diag && isMounted.current) {
        setDiagnosticoId(diag.id);
        setFaseAtual(diag.fase_atual || 1);
        
        // Mesclar dados do DB com a estrutura inicial para garantir que chaves existam
        setDados(prev => ({
          ...prev,
          dados_pessoais: diag.dados_pessoais || {},
          vida_profissional: diag.vida_profissional || {},
          investimentos: diag.investimentos || {},
          financas_pessoais: diag.financas_pessoais || {},
          estrutura_familiar: diag.estrutura_familiar || {},
          metas_financeiras: diag.metas_financeiras || {}
        }));
      }
      
    } catch (error) {
      console.error("Erro no hook useJornadaR1:", error);
      if (isMounted.current) {
        toast({
          title: "Erro ao carregar",
          description: "Não foi possível carregar seus dados. Verifique sua conexão.",
          variant: "destructive"
        });
      }
    } finally {
      if (isMounted.current) setLoading(false);
    }
  }, [user?.id, tipoJornada, toast]); // Use primitive user.id

  // Task 10: Log effect execution
  useEffectLog('useJornadaR1', [user?.id, tipoJornada], 'Carregar Dados');

  // Carregar dados ao montar
  useEffect(() => {
    carregarDados();
  }, [carregarDados]);

  // Atualizar estado local
  const atualizarDados = useCallback((secao, novosDados) => {
    setDados(prev => ({
      ...prev,
      [secao]: { ...prev[secao], ...novosDados }
    }));
  }, []);

  // Salvar no banco
  const salvarProgresso = async (silencioso = false) => {
    if (!diagnosticoId) {
      console.warn("Tentativa de salvar sem ID de diagnóstico");
      return;
    }

    if (isMounted.current) setSaving(true);
    try {
      await jornadaR1Service.atualizarDiagnostico(diagnosticoId, dados, faseAtual);
      if (!silencioso && isMounted.current) {
        toast({ title: "Progresso salvo", description: "Seus dados foram salvos com sucesso." });
      }
    } catch (error) {
      console.error(error);
      if (isMounted.current) {
        toast({ title: "Erro ao salvar", description: "Tente novamente.", variant: "destructive" });
      }
    } finally {
      if (isMounted.current) setSaving(false);
    }
  };

  // Navegação
  const irParaProximaFase = async () => {
    const proxima = faseAtual + 1;
    setFaseAtual(proxima);
    // Salva automaticamente ao mudar de fase
    if (diagnosticoId) {
      try {
        await jornadaR1Service.atualizarDiagnostico(diagnosticoId, dados, proxima);
      } catch (e) {
        console.error("Erro ao salvar na troca de fase:", e);
      }
    }
  };

  const irParaFaseAnterior = async () => {
    const anterior = Math.max(1, faseAtual - 1);
    setFaseAtual(anterior);
    if (diagnosticoId) {
      try {
        await jornadaR1Service.atualizarDiagnostico(diagnosticoId, dados, anterior);
      } catch (e) {
        console.error("Erro ao salvar na troca de fase:", e);
      }
    }
  };

  const finalizarJornada = async () => {
    if (!diagnosticoId) return;
    if (isMounted.current) setSaving(true);
    try {
      // Salva estado atual antes de finalizar
      await jornadaR1Service.atualizarDiagnostico(diagnosticoId, dados, faseAtual);
      // Finaliza
      await jornadaR1Service.finalizarJornada(diagnosticoId);
      
      if (isMounted.current) {
        toast({ 
          title: "Jornada Concluída!", 
          description: "Seus dados foram enviados para análise com sucesso.",
          className: "bg-green-600 text-white"
        });
      }
      return true;
    } catch (error) {
      console.error(error);
      if (isMounted.current) {
        toast({ title: "Erro ao finalizar", description: "Ocorreu um erro ao enviar seus dados.", variant: "destructive" });
      }
      return false;
    } finally {
      if (isMounted.current) setSaving(false);
    }
  };

  return {
    loading,
    saving,
    faseAtual,
    dados,
    atualizarDados,
    salvarProgresso,
    irParaProximaFase,
    irParaFaseAnterior,
    finalizarJornada
  };
}
