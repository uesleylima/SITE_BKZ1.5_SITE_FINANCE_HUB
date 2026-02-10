import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { useToast } from '@/components/ui/use-toast';
import { useNavigate } from 'react-router-dom';

export function useEntendendoVoce() {
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [documents, setDocuments] = useState([]);
  const [error, setError] = useState(null);

  // Initial data structure - ensuring no 'vida_financeira' column
  const initialData = {
    fase_atual: 1,
    status: 'em_andamento',
    // Fase 1
    nome_completo: '',
    cpf: '',
    data_nascimento: null,
    estado_civil: 'Solteiro(a)',
    telefone: '',
    email: '',
    conjuge: { nome: '', cpf: '', data_nascimento: null, profissao: '' },
    familia: {
      possui_filhos: false,
      filhos: [],
      mae_viva: true, nome_mae: '',
      pai_vivo: true, nome_pai: '',
      possui_irmaos: false, irmaos: [],
      outros_dependentes: false, dependentes: []
    },
    // Fase 2
    profissao_principal: '',
    tipo_contratacao: '',
    tempo_na_funcao: '',
    estabilidade_percebida: '',
    empresa_atual: '',
    renda_mensal_liquida: 0,
    recebe_13_salario: false,
    bonus_comissoes: false,
    valor_bonus_anual: 0,
    plr_participacao_lucros: false,
    valor_plr_anual: 0,
    outras_fontes_renda: {
      aluguel_imoveis: false,
      valor_aluguel_mensal: 0,
      renda_investimentos: false,
      valor_renda_investimentos_mensal: 0,
      outras: [] 
    },
    renda_mensal_principal_conjuge: 0,
    tipo_renda_conjuge: '',
    outras_rendas_conjuge_mensal: 0,
    // Fase 3 - Using flat columns instead of nested JSON
    dividas_atuais_total: 0,
    patrimonio_estimado_total: 0,
    objetivo_principal: '',
    objetivo_descricao: '',
    documentos: {},
    // Fase 4 - Confirmação
    confirmacao_dados: false,
    data_confirmacao: null,
    status_final: 'em_preenchimento',
    ip_confirmacao: '',
    user_agent_confirmacao: ''
  };

  const loadData = useCallback(async () => {
    if (!user) return;

    try {
      setLoading(true);
      setError(null);

      // Explicitly selecting * to avoid any issues with specific column names
      // Ensure 'vida_financeira' is NOT used here or in the database schema
      let { data: existingData, error: fetchError } = await supabase
        .from('entendendo_voce')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (fetchError && fetchError.code !== 'PGRST116') {
        throw fetchError;
      }

      if (!existingData) {
        const { data: newData, error: createError } = await supabase
          .from('entendendo_voce')
          .insert([{ user_id: user.id, ...initialData }])
          .select()
          .single();

        if (createError) throw createError;
        existingData = newData;
      }

      const mergedData = { ...initialData, ...existingData };
      
      // Ensure nested objects are initialized if null
      if (!mergedData.outras_fontes_renda) mergedData.outras_fontes_renda = initialData.outras_fontes_renda;
      if (!mergedData.conjuge) mergedData.conjuge = initialData.conjuge;
      if (!mergedData.familia) mergedData.familia = initialData.familia;
      
      setData(mergedData);

      const { data: docs, error: docsError } = await supabase
        .from('entendendo_voce_documentos')
        .select('*')
        .eq('user_id', user.id);

      if (docsError) throw docsError;
      setDocuments(docs || []);

    } catch (err) {
      console.error('Error loading Entendendo Você data:', err);
      setError(err.message);
      toast({
        title: "Erro ao carregar dados",
        description: "Não foi possível carregar suas informações.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  }, [user, toast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const saveData = async (newData = data, showToast = true) => {
    if (!user) return;

    try {
      setSaving(true);
      
      const dataToSave = { ...newData };
      // Removing read-only or managed columns
      delete dataToSave.id;
      delete dataToSave.user_id;
      delete dataToSave.created_at;
      delete dataToSave.updated_at;
      delete dataToSave.saldo_patrimonial;
      delete dataToSave.indice_endividamento;
      delete dataToSave.meses_reserva;
      delete dataToSave.confirmed_at;
      
      // Ensure we are not trying to save 'vida_financeira' if it somehow got into the state
      if ('vida_financeira' in dataToSave) {
          delete dataToSave.vida_financeira;
      }

      const { error: updateError } = await supabase
        .from('entendendo_voce')
        .update(dataToSave)
        .eq('user_id', user.id);

      if (updateError) throw updateError;

      if (showToast) {
        toast({
          title: "Alterações salvas",
          description: "Seus dados foram atualizados com sucesso.",
        });
      }
      
      setData(prev => ({ ...prev, ...newData }));

    } catch (err) {
      console.error('Error saving Entendendo Você data:', err);
      toast({
        title: "Erro ao salvar",
        description: "Não foi possível salvar suas alterações.",
        variant: "destructive"
      });
      throw err;
    } finally {
      setSaving(false);
    }
  };

  const updateField = (field, value) => {
    setData(prev => ({ ...prev, [field]: value }));
  };

  const updateNestedField = (parent, field, value) => {
    setData(prev => ({
      ...prev,
      [parent]: {
        ...prev[parent],
        [field]: value
      }
    }));
  };

  const updateArrayItem = (parent, index, field, value) => {
    setData(prev => {
      const newArray = [...prev[parent]];
      if (typeof field === 'object' && field !== null) {
        newArray[index] = field;
      } else {
        newArray[index] = { ...newArray[index], [field]: value };
      }
      return { ...prev, [parent]: newArray };
    });
  };
  
  const updateNestedArrayItem = (parent, arrayName, index, field, value) => {
    setData(prev => {
      const parentObj = { ...prev[parent] };
      const newArray = [...(parentObj[arrayName] || [])];
      
      if (typeof field === 'object' && field !== null) {
        newArray[index] = field;
      } else {
        newArray[index] = { ...newArray[index], [field]: value };
      }
      
      parentObj[arrayName] = newArray;
      return { ...prev, [parent]: parentObj };
    });
  };

  const addArrayItem = (parent, item) => {
    setData(prev => ({
      ...prev,
      [parent]: [...(prev[parent] || []), item]
    }));
  };

  const addNestedArrayItem = (parent, arrayName, item) => {
    setData(prev => {
      const parentObj = { ...prev[parent] };
      parentObj[arrayName] = [...(parentObj[arrayName] || []), item];
      return { ...prev, [parent]: parentObj };
    });
  };

  const removeArrayItem = (parent, index) => {
    setData(prev => ({
      ...prev,
      [parent]: prev[parent].filter((_, i) => i !== index)
    }));
  };

  const removeNestedArrayItem = (parent, arrayName, index) => {
    setData(prev => {
      const parentObj = { ...prev[parent] };
      parentObj[arrayName] = (parentObj[arrayName] || []).filter((_, i) => i !== index);
      return { ...prev, [parent]: parentObj };
    });
  };

  const uploadDocumento = async (file, tipo) => {
    if (!user || !file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: "Arquivo muito grande",
        description: "O tamanho máximo permitido é 5MB.",
        variant: "destructive"
      });
      return;
    }

    const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg'];
    if (!allowedTypes.includes(file.type)) {
      toast({
        title: "Formato inválido",
        description: "Apenas PDF, JPG e PNG são permitidos.",
        variant: "destructive"
      });
      return;
    }

    try {
      setSaving(true);
      const fileExt = file.name.split('.').pop();
      const fileName = `${tipo}_${Date.now()}.${fileExt}`;
      const filePath = `entendendo-voce/${user.id}/${tipo}/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('ir_documentos') 
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data: docData, error: dbError } = await supabase
        .from('entendendo_voce_documentos')
        .insert([{
          user_id: user.id,
          entendendo_voce_id: data.id,
          tipo_documento: tipo,
          nome_arquivo: file.name,
          caminho_arquivo: filePath,
          tamanho_bytes: file.size,
          tipo_mime: file.type,
          status: 'pendente'
        }])
        .select()
        .single();

      if (dbError) throw dbError;

      setDocuments(prev => [...prev, docData]);
      toast({
        title: "Documento enviado",
        description: "Upload realizado com sucesso."
      });

    } catch (err) {
      console.error('Error uploading document:', err);
      toast({
        title: "Erro no upload",
        description: "Falha ao enviar documento. Tente novamente.",
        variant: "destructive"
      });
    } finally {
      setSaving(false);
    }
  };

  const deleteDocumento = async (docId, filePath) => {
    try {
      setSaving(true);
      
      const { error: storageError } = await supabase.storage
        .from('ir_documentos')
        .remove([filePath]);

      if (storageError) {
        console.warn("Could not delete file from storage, but removing from DB", storageError);
      }

      const { error: dbError } = await supabase
        .from('entendendo_voce_documentos')
        .delete()
        .eq('id', docId);

      if (dbError) throw dbError;

      setDocuments(prev => prev.filter(d => d.id !== docId));
      toast({
        title: "Documento removido",
        description: "O documento foi excluído com sucesso."
      });

    } catch (err) {
      console.error('Error deleting document:', err);
      toast({
        title: "Erro ao excluir",
        description: "Não foi possível remover o documento.",
        variant: "destructive"
      });
    } finally {
      setSaving(false);
    }
  };

  const confirmarEFinalizarJornada = async () => {
    if (!data.confirmacao_dados) {
        toast({ title: "Confirmação necessária", description: "Por favor, marque a caixa de confirmação.", variant: "destructive" });
        return false;
    }

    try {
        setSaving(true);
        let ip = 'unknown';
        try {
           const res = await fetch('https://api.ipify.org?format=json');
           const ipData = await res.json();
           ip = ipData.ip;
        } catch (e) {
           console.warn('Could not fetch IP', e);
        }

        const finalData = {
            ...data,
            data_confirmacao: new Date().toISOString(),
            status_final: 'confirmado',
            ip_confirmacao: ip,
            user_agent_confirmacao: navigator.userAgent
        };

        // Persist
        await saveData(finalData, false);
        
        toast({
           title: "Jornada Concluída!",
           description: "Seus dados foram confirmados com sucesso. Redirecionando...",
           className: "bg-green-600 text-white"
        });

        setTimeout(() => navigate('/dashboard'), 2000);
        return true;

    } catch (err) {
        console.error("Erro ao finalizar jornada", err);
        toast({ title: "Erro ao finalizar", description: "Tente novamente mais tarde.", variant: "destructive" });
        return false;
    } finally {
        setSaving(false);
    }
  };

  const cancelarJornada = async () => {
     try {
        setSaving(true);
        const cancelData = { ...data, status_final: 'cancelado' };
        await saveData(cancelData, false);
        toast({ title: "Jornada Cancelada", description: "O status foi atualizado." });
     } catch(err) {
        toast({ title: "Erro", variant: "destructive" });
     } finally {
        setSaving(false);
     }
  };

  const voltarParaEditar = async () => {
    try {
        setSaving(true);
        const editData = { ...data, fase_atual: 1 };
        await saveData(editData, false);
        // Refresh local data done by saveData impl
        // Parent component triggers navigation based on data.fase_atual
    } catch(err) {
        toast({ title: "Erro", variant: "destructive" });
    } finally {
        setSaving(false);
    }
  };

  return {
    data,
    loading,
    saving,
    documents,
    error,
    updateField,
    updateNestedField,
    updateArrayItem,
    updateNestedArrayItem,
    addArrayItem,
    addNestedArrayItem,
    removeArrayItem,
    removeNestedArrayItem,
    saveData,
    uploadDocumento,
    deleteDocumento,
    refresh: loadData,
    confirmarEFinalizarJornada,
    cancelarJornada,
    voltarParaEditar
  };
}