
import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { receitasComplementaresService } from '@/services/receitas_complementares_service';
import { useToast } from '@/components/ui/use-toast';
import { useReceitasComplementaresRealtime } from './useReceitasComplementaresRealtime';

export const useReceitasComplementares = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  
  const [receitas, setReceitas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [total, setTotal] = useState(0);

  // Initial load
  const loadReceitas = useCallback(async () => {
    if (!user) return;
    
    setLoading(true);
    try {
      const data = await receitasComplementaresService.loadReceitasComplementares(user.id);
      setReceitas(data);
      setTotal(receitasComplementaresService.calculateTotal(data));
      setError(null);
    } catch (err) {
      console.error(err);
      setError(err);
      toast({
        variant: "destructive",
        title: "Erro ao carregar receitas",
        description: "Não foi possível carregar as receitas complementares."
      });
    } finally {
      setLoading(false);
    }
  }, [user, toast]);

  useEffect(() => {
    loadReceitas();
  }, [loadReceitas]);

  // Real-time handler
  const handleRealtimeUpdate = useCallback((payload) => {
    setReceitas((currentReceitas) => {
      let newReceitas = [...currentReceitas];
      const { eventType, new: newItem, old: oldItem } = payload;

      switch (eventType) {
        case 'INSERT':
           // Add if active (postgres triggers/defaults might not send 'ativo' if default, but check it)
           if (newItem.ativo !== false) {
             const exists = newReceitas.find(r => r.id === newItem.id);
             if (!exists) newReceitas = [newItem, ...newReceitas];
           }
           break;
        case 'UPDATE':
           if (newItem.ativo === false) {
             // Treat as delete
             newReceitas = newReceitas.filter(r => r.id !== newItem.id);
           } else {
             newReceitas = newReceitas.map(r => r.id === newItem.id ? newItem : r);
           }
           break;
        case 'DELETE':
           newReceitas = newReceitas.filter(r => r.id !== oldItem.id);
           break;
        default: break;
      }
      
      // Update total whenever list changes
      setTotal(receitasComplementaresService.calculateTotal(newReceitas));
      return newReceitas;
    });
  }, []);

  // Hook up real-time
  useReceitasComplementaresRealtime(handleRealtimeUpdate);

  const addReceita = async (receitaData) => {
    try {
      // Optimistic update could be done here, but real-time will handle sync.
      // However, for immediate feedback on own actions, we can wait for promise.
      const novaReceita = await receitasComplementaresService.createReceitaComplementar(user.id, receitaData);
      
      // We manually update local state to ensure responsiveness, 
      // although Realtime would likely catch it milliseconds later.
      // Checking for duplicates prevents double-add if realtime fires fast.
      setReceitas(prev => {
        if (prev.find(r => r.id === novaReceita.id)) return prev;
        const newList = [novaReceita, ...prev];
        setTotal(receitasComplementaresService.calculateTotal(newList));
        return newList;
      });

      toast({
        title: "Sucesso",
        description: "Receita complementar adicionada.",
        className: "bg-green-50 border-green-200 text-green-800"
      });
      return novaReceita;
    } catch (err) {
      toast({
        variant: "destructive",
        title: "Erro",
        description: "Erro ao adicionar receita."
      });
      throw err;
    }
  };

  const updateReceita = async (id, updates) => {
    try {
      const updated = await receitasComplementaresService.updateReceitaComplementar(id, updates);
      
      setReceitas(prev => {
        const newList = prev.map(r => r.id === id ? updated : r);
        setTotal(receitasComplementaresService.calculateTotal(newList));
        return newList;
      });
      
      toast({
        title: "Atualizado",
        description: "Receita atualizada com sucesso."
      });
      return updated;
    } catch (err) {
      toast({
        variant: "destructive",
        title: "Erro",
        description: "Erro ao atualizar receita."
      });
      throw err;
    }
  };

  const deleteReceita = async (id) => {
    try {
      await receitasComplementaresService.deleteReceitaComplementar(id);
      
      setReceitas(prev => {
        const newList = prev.filter(r => r.id !== id);
        setTotal(receitasComplementaresService.calculateTotal(newList));
        return newList;
      });
      
      toast({
        title: "Removido",
        description: "Receita removida com sucesso."
      });
    } catch (err) {
      toast({
        variant: "destructive",
        title: "Erro",
        description: "Erro ao remover receita."
      });
      throw err;
    }
  };

  return {
    receitas,
    loading,
    error,
    total,
    addReceita,
    updateReceita,
    deleteReceita,
    refetch: loadReceitas
  };
};
