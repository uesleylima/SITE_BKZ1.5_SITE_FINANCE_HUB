
import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { 
  Plus, 
  Trash2, 
  ChevronDown, 
  Building2, 
  DollarSign, 
  Loader2,
  ArrowRight,
  ArrowLeft,
  AlertCircle
} from 'lucide-react';
import { 
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { useToast } from '@/components/ui/use-toast';
import { useDebounce } from '@/hooks/useDebounce';
import { seuInvestimentosService } from '@/services/seuInvestimentosService';

const SUGGESTIONS = [
  "Banco Safra", "Itaú", "Bradesco", "Santander", "Nubank", "Banco Inter", "BTG Pactual", 
  "XP Investimentos", "Rico", "C6 Bank", "Caixa Econômica", "Banco do Brasil", 
  "Genial", "Órama", "Binance", "Avenue", "Nomad", "Wise", "Clear", "Toro", "ModalMais"
];

export default function SeuInvestimentosFase2Instituicoes({ onNext, onBack }) {
  const { user } = useAuth();
  const { toast } = useToast();

  const [instituicoes, setInstituicoes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false); // For manual save button
  const [isAutoSaving, setIsAutoSaving] = useState(false); // For background save
  
  const [newInstName, setNewInstName] = useState('');
  const [expandedId, setExpandedId] = useState(null);
  const [itemToDelete, setItemToDelete] = useState(null);
  const [lastSavedData, setLastSavedData] = useState(null);

  // Debounced value for auto-save
  const debouncedInstituicoes = useDebounce(instituicoes, 500);

  // 1. Load Data on Mount
  useEffect(() => {
    let mounted = true;

    const loadData = async () => {
      if (!user) return;
      
      try {
        const data = await seuInvestimentosService.loadSeuInvestimentos(user.id);
        
        if (mounted && data?.fase_2_instituicoes) {
          const loadedInstituicoes = Array.isArray(data.fase_2_instituicoes) 
            ? data.fase_2_instituicoes 
            : [];
          setInstituicoes(loadedInstituicoes);
          setLastSavedData(loadedInstituicoes);
        }
      } catch (error) {
        console.error("Error loading instituicoes:", error);
        toast({
          title: "Erro ao carregar",
          description: "Não foi possível carregar suas instituições.",
          variant: "destructive"
        });
      } finally {
        if (mounted) setLoading(false);
      }
    };

    loadData();
    return () => { mounted = false; };
  }, [user, toast]);

  // 2. Auto-save Effect
  useEffect(() => {
    if (loading || !user || JSON.stringify(debouncedInstituicoes) === JSON.stringify(lastSavedData)) {
      return;
    }

    const autoSave = async () => {
      setIsAutoSaving(true);
      try {
        await seuInvestimentosService.saveFase2(user.id, debouncedInstituicoes, false);
        setLastSavedData(debouncedInstituicoes);
      } catch (error) {
        console.error('Auto-save error:', error);
      } finally {
        setIsAutoSaving(false);
      }
    };

    autoSave();
  }, [debouncedInstituicoes, user, loading, lastSavedData]);

  // 3. Logic Handlers
  const handleAddInstituicao = () => {
    if (!newInstName.trim()) {
      toast({
        title: "Nome obrigatório",
        description: "Digite o nome da instituição para adicionar.",
        variant: "destructive"
      });
      return;
    }

    const newInst = {
      id: crypto.randomUUID(),
      nome: newInstName.trim(),
      valor_total: 0,
      saldo_conta: 0,
      titularidade: 'Titular',
      pais: 'Brasil',
      tipo_relacao: 'Correntista',
      cnpj: '',
      divida_vinculada: false,
      saldo_devedor: 0,
      tipo_divida: '',
      created_at: new Date().toISOString()
    };

    setInstituicoes(prev => [newInst, ...prev]);
    setNewInstName('');
    setExpandedId(newInst.id); // Auto expand new item
    
    toast({
      title: "Instituição adicionada",
      description: `${newInstName} foi adicionada à sua lista.`,
      variant: "success",
      duration: 2000
    });
  };

  const handleUpdateInstituicao = (id, field, value) => {
    setInstituicoes(prev => prev.map(inst => {
      if (inst.id === id) {
        return { ...inst, [field]: value };
      }
      return inst;
    }));
  };

  const confirmDelete = () => {
    if (!itemToDelete) return;
    setInstituicoes(prev => prev.filter(i => i.id !== itemToDelete));
    setItemToDelete(null);
    toast({
      title: "Removido",
      description: "A instituição foi removida da lista.",
    });
  };

  const validateForm = () => {
    if (instituicoes.length === 0) {
      toast({
        title: "Lista vazia",
        description: "Adicione pelo menos uma instituição financeira.",
        variant: "destructive"
      });
      return false;
    }

    // Check for critical missing data
    for (const inst of instituicoes) {
      if (inst.divida_vinculada && (!inst.saldo_devedor || !inst.tipo_divida)) {
        toast({
          title: "Dados incompletos",
          description: `Preencha os dados da dívida em ${inst.nome}.`,
          variant: "destructive"
        });
        setExpandedId(inst.id);
        return false;
      }
    }

    return true;
  };

  const handleSave = async () => {
    if (!validateForm()) return;

    setSaving(true);
    try {
      await seuInvestimentosService.saveFase2(user.id, instituicoes, true);
      
      toast({
        title: "Fase Concluída!",
        description: "Instituições salvas com sucesso.",
        variant: "success",
        className: "bg-emerald-500 text-white border-none"
      });

      if (onNext) onNext();
    } catch (error) {
      console.error("Error finalizing phase 2:", error);
      toast({
        title: "Erro ao salvar",
        description: "Ocorreu um erro ao finalizar esta etapa.",
        variant: "destructive"
      });
    } finally {
      setSaving(false);
    }
  };

  const totalCustodiado = instituicoes.reduce((acc, curr) => acc + Number(curr.valor_total || 0), 0);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-slate-400">
        <Loader2 className="w-10 h-10 animate-spin mb-4 text-cyan-500" />
        <p>Carregando instituições...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20">
      
      {/* Header Info */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-white mb-2">Instituições Financeiras</h2>
        <p className="text-slate-400">Liste todas as instituições onde você possui recursos, investimentos ou dívidas.</p>
      </div>

      {/* Total Card */}
      <Card className="rounded-2xl border border-cyan-500/30 bg-gradient-to-br from-slate-800/50 to-slate-900/60 p-0 overflow-hidden shadow-lg shadow-cyan-900/10">
        <CardContent className="p-6 flex items-center justify-between relative">
          <div className="relative z-10">
            <p className="text-xs font-bold text-cyan-200/70 uppercase tracking-wide mb-1">Total Custodiado Informado</p>
            <h2 className="text-4xl font-bold text-white tracking-tight">
              {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(totalCustodiado)}
            </h2>
            {isAutoSaving && (
              <span className="text-xs text-cyan-500/70 flex items-center gap-1 mt-2 animate-pulse">
                <Loader2 className="w-3 h-3 animate-spin" /> Salvando alterações...
              </span>
            )}
          </div>
          <div className="w-16 h-16 rounded-2xl bg-cyan-500/10 flex items-center justify-center border border-cyan-500/20">
            <Building2 className="w-8 h-8 text-cyan-400" />
          </div>
          {/* Decorative blur */}
          <div className="absolute -right-10 -top-10 w-40 h-40 bg-cyan-500/10 blur-[50px] rounded-full pointer-events-none" />
        </CardContent>
      </Card>

      {/* Add Section */}
      <div className="rounded-2xl border border-slate-700/50 bg-slate-800/30 p-6 space-y-4">
        <Label className="text-base font-medium text-slate-200">Adicionar Nova Instituição</Label>
        <div className="flex gap-3">
          <div className="relative flex-1 group">
            <Input 
              value={newInstName}
              onChange={(e) => setNewInstName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAddInstituicao()}
              placeholder="Digite o nome do banco ou corretora..."
              className="w-full px-4 py-6 bg-slate-900/50 border border-slate-700/50 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/50 transition-all"
              list="bank-suggestions"
            />
            <datalist id="bank-suggestions">
              {SUGGESTIONS.map(s => <option key={s} value={s} />)}
            </datalist>
          </div>
          <Button 
            onClick={handleAddInstituicao} 
            className="bg-cyan-600 hover:bg-cyan-500 text-white h-auto px-6 rounded-xl font-semibold border border-cyan-500/20 shadow-lg shadow-cyan-900/20 transition-all active:scale-95"
          >
            <Plus className="w-5 h-5 md:mr-2" /> <span className="hidden md:inline">Adicionar</span>
          </Button>
        </div>
      </div>

      {/* List */}
      <div className="space-y-4">
        <AnimatePresence mode="popLayout">
          {instituicoes.map((inst) => (
            <motion.div
              key={inst.id}
              layout
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.2 } }}
              className={cn(
                "rounded-2xl border bg-slate-800/30 overflow-hidden transition-all duration-300",
                expandedId === inst.id ? "border-cyan-500/30 ring-1 ring-cyan-500/10 shadow-lg" : "border-slate-700/50 hover:border-slate-600"
              )}
            >
              {/* Header */}
              <div 
                className="p-5 flex items-center justify-between cursor-pointer hover:bg-slate-800/50 transition-colors select-none"
                onClick={() => setExpandedId(expandedId === inst.id ? null : inst.id)}
              >
                <div className="flex items-center gap-5">
                  <div className={cn(
                    "w-12 h-12 rounded-xl flex items-center justify-center border transition-colors",
                    expandedId === inst.id ? "bg-cyan-500/10 border-cyan-500/30 text-cyan-400" : "bg-slate-900 border-slate-700/50 text-slate-500"
                  )}>
                    <Building2 className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-white">{inst.nome}</h3>
                    <div className="flex items-center gap-2 mt-0.5">
                         <DollarSign className="w-3.5 h-3.5 text-emerald-400" />
                         <p className="text-sm text-emerald-400 font-mono font-medium">
                           {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(inst.valor_total || 0)}
                         </p>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="text-slate-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg h-9 w-9" 
                    onClick={(e) => { e.stopPropagation(); setItemToDelete(inst.id); }}
                  >
                    <Trash2 className="w-4.5 h-4.5" />
                  </Button>
                  <div className={cn("transition-transform duration-300 p-2", expandedId === inst.id ? 'rotate-180 text-cyan-400' : 'text-slate-500')}>
                    <ChevronDown className="w-5 h-5" />
                  </div>
                </div>
              </div>

              {/* Expanded Details */}
              {expandedId === inst.id && (
                <div className="p-6 pt-2 border-t border-slate-700/50 bg-slate-900/30">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in slide-in-from-top-2 duration-300">
                    <div className="space-y-2">
                      <Label className="text-xs font-bold uppercase tracking-wider text-slate-400 pl-1">Valor Total Custodiado</Label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">R$</span>
                        <Input 
                          type="number"
                          min="0"
                          step="0.01"
                          value={inst.valor_total} 
                          onChange={(e) => handleUpdateInstituicao(inst.id, 'valor_total', parseFloat(e.target.value) || 0)}
                          className="pl-9 h-11 bg-slate-950/50 border-slate-800 rounded-xl text-white focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 font-mono text-lg"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs font-bold uppercase tracking-wider text-slate-400 pl-1">Saldo em Conta Corrente</Label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">R$</span>
                        <Input 
                          type="number" 
                          min="0"
                          step="0.01"
                          value={inst.saldo_conta} 
                          onChange={(e) => handleUpdateInstituicao(inst.id, 'saldo_conta', parseFloat(e.target.value) || 0)}
                          className="pl-9 h-11 bg-slate-950/50 border-slate-800 rounded-xl text-white focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 font-mono text-lg"
                        />
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <Label className="text-xs font-bold uppercase tracking-wider text-slate-400 pl-1">Titularidade</Label>
                      <Input 
                        value={inst.titularidade} 
                        onChange={(e) => handleUpdateInstituicao(inst.id, 'titularidade', e.target.value)}
                        className="h-11 bg-slate-950/50 border-slate-800 rounded-xl text-white focus:border-cyan-500"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs font-bold uppercase tracking-wider text-slate-400 pl-1">CNPJ (Opcional)</Label>
                      <Input 
                        value={inst.cnpj} 
                        onChange={(e) => handleUpdateInstituicao(inst.id, 'cnpj', e.target.value)}
                        placeholder="00.000.000/0001-00"
                        className="h-11 bg-slate-950/50 border-slate-800 rounded-xl text-white focus:border-cyan-500 font-mono"
                      />
                    </div>
                    
                    <div className="col-span-1 md:col-span-2 space-y-4 pt-4 border-t border-slate-700/50 mt-2">
                      <div className="flex items-center space-x-3 bg-slate-800/40 p-4 rounded-xl border border-slate-700/30 transition-colors hover:bg-slate-800/60">
                        <Checkbox 
                          id={`divida-${inst.id}`} 
                          checked={inst.divida_vinculada}
                          onCheckedChange={(checked) => handleUpdateInstituicao(inst.id, 'divida_vinculada', checked)}
                          className="border-slate-500 data-[state=checked]:bg-cyan-600 data-[state=checked]:border-cyan-600 w-5 h-5 rounded-md"
                        />
                        <label htmlFor={`divida-${inst.id}`} className="text-sm font-medium leading-none cursor-pointer text-slate-200 select-none flex-1">
                          Possui dívida vinculada nesta instituição?
                        </label>
                      </div>
                      
                      {inst.divida_vinculada && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pl-2 animate-in fade-in slide-in-from-top-1 bg-red-950/10 p-4 rounded-xl border border-red-500/10">
                          <div className="space-y-2">
                             <Label className="text-xs font-bold uppercase tracking-wider text-red-400 pl-1">Saldo Devedor</Label>
                             <div className="relative">
                               <span className="absolute left-3 top-1/2 -translate-y-1/2 text-red-500/70">R$</span>
                               <Input 
                                 type="number"
                                 value={inst.saldo_devedor}
                                 onChange={(e) => handleUpdateInstituicao(inst.id, 'saldo_devedor', parseFloat(e.target.value) || 0)}
                                 className="pl-9 h-11 bg-slate-950/50 border-red-900/30 rounded-xl text-white focus:border-red-500 focus:ring-1 focus:ring-red-500 font-mono"
                               />
                             </div>
                          </div>
                          <div className="space-y-2">
                             <Label className="text-xs font-bold uppercase tracking-wider text-red-400 pl-1">Tipo da Dívida</Label>
                             <Input 
                               value={inst.tipo_divida}
                               onChange={(e) => handleUpdateInstituicao(inst.id, 'tipo_divida', e.target.value)}
                               placeholder="Ex: Financiamento, Empréstimo..."
                               className="h-11 bg-slate-950/50 border-red-900/30 rounded-xl text-white focus:border-red-500 focus:ring-1 focus:ring-red-500"
                             />
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
        
        {instituicoes.length === 0 && (
          <div className="text-center py-16 border border-dashed border-slate-700/50 rounded-2xl bg-slate-900/20">
            <Building2 className="w-16 h-16 text-slate-700 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-slate-300">Nenhuma instituição adicionada</h3>
            <p className="text-slate-500 max-w-sm mx-auto mt-2">
              Adicione os bancos e corretoras onde você possui recursos para começar o mapeamento da sua carteira.
            </p>
          </div>
        )}
      </div>

      {/* Actions Footer */}
      <div className="flex items-center justify-between pt-6 border-t border-slate-800 mt-8">
        <Button
          variant="ghost"
          onClick={onBack}
          disabled={saving}
          className="text-slate-400 hover:text-white hover:bg-slate-800 gap-2"
        >
          <ArrowLeft className="w-4 h-4" /> Voltar
        </Button>

        <Button
          onClick={handleSave}
          disabled={saving || instituicoes.length === 0}
          className="bg-cyan-600 hover:bg-cyan-500 text-white min-w-[180px] gap-2 shadow-lg shadow-cyan-900/20 rounded-xl h-11"
        >
          {saving ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" /> Salvando...
            </>
          ) : (
            <>
              Salvar e Continuar <ArrowRight className="w-4 h-4" />
            </>
          )}
        </Button>
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!itemToDelete} onOpenChange={() => setItemToDelete(null)}>
        <AlertDialogContent className="bg-slate-900 border-slate-700 text-white">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-white">
              <AlertCircle className="w-5 h-5 text-red-500" />
              Remover Instituição
            </AlertDialogTitle>
            <AlertDialogDescription className="text-slate-400">
              Tem certeza que deseja remover esta instituição? Todos os dados preenchidos serão perdidos.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="bg-slate-800 border-slate-700 text-white hover:bg-slate-700">Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-red-600 hover:bg-red-700 text-white border-none">
              Sim, remover
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

    </div>
  );
}
