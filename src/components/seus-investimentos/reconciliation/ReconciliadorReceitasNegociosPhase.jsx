
import React, { useState, useEffect, useMemo } from 'react';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { useToast } from '@/components/ui/use-toast';
import { seuInvestimentosService } from '@/services/seuInvestimentosService';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Skeleton } from '@/components/ui/skeleton';
import { useDebounce } from '@/hooks/useDebounce';
import { formatarMoedaBRL } from '@/utils/currency';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { TrendingUp, Calendar, DollarSign, Plus, Trash2, ChevronDown, ChevronUp, Save, ArrowRight, ArrowLeft, Loader2, User, Building2, Wallet, FileVolume as Vault } from 'lucide-react';

export default function ReconciliadorReceitasNegociosPhase({ 
  negocios = [], 
  renda = {}, 
  outrasRendas = [],
  onNext, 
  onBack,
  loading: parentLoading
}) {
  const { user } = useAuth();
  const { toast } = useToast();
  
  // -- Local State --
  const [receitasFuturas, setReceitasFuturas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isAutoSaving, setIsAutoSaving] = useState(false);
  
  // UI State
  const [expandedId, setExpandedId] = useState(null);
  const [newReceita, setNewReceita] = useState({
    tipo: 'venda_imovel',
    descricao: '',
    valor_estimado: '',
    data_inicio: '',
    observacoes: ''
  });

  // Debounced value for auto-save
  const debouncedReceitas = useDebounce(receitasFuturas, 800);

  // -- Load Data --
  useEffect(() => {
    async function loadData() {
      if (!user) return;
      setLoading(true);
      try {
        const data = await seuInvestimentosService.getReceitasFuturas(user.id);
        if (data && Array.isArray(data)) {
          setReceitasFuturas(data);
        }
      } catch (error) {
        console.error("Error loading future revenues:", error);
        toast({
          title: "Erro ao carregar dados",
          description: "Não foi possível carregar as receitas futuras.",
          variant: "destructive"
        });
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [user, toast]);

  // -- Auto Save --
  useEffect(() => {
    if (loading) return;
    
    // Simple deep check to avoid initial empty save if not needed
    // But keeping it simple for now
    async function autoSave() {
      if (!user) return;
      setIsAutoSaving(true);
      try {
        await seuInvestimentosService.saveReceitasFuturas(user.id, debouncedReceitas);
      } catch (error) {
        console.error("Auto-save error:", error);
      } finally {
        setIsAutoSaving(false);
      }
    }

    if (debouncedReceitas.length > 0) {
        autoSave();
    }
  }, [debouncedReceitas, user, loading]);

  // -- Calculations --

  // 1. Receita Mensal Negócios
  const receitaMensalNegocios = useMemo(() => {
    return negocios.reduce((acc, biz) => {
      const proLabore = Number(biz.pro_labore) || 0;
      const dividendosMensal = (Number(biz.lucros_dividendos) || 0) / 12;
      return acc + proLabore + dividendosMensal;
    }, 0);
  }, [negocios]);

  // 2. Receita Mensal Pessoal (Entendendo Voce)
  const receitaMensalPessoal = useMemo(() => {
    let total = 0;
    total += Number(renda.renda_mensal_liquida) || 0;
    total += Number(renda.valor_aluguel_mensal) || 0;
    total += (Number(renda.valor_bonus_anual) || 0) / 12;
    total += (Number(renda.valor_plr_anual) || 0) / 12;
    total += Number(renda.renda_mensal_principal_conjuge) || 0;
    total += Number(renda.outras_rendas_conjuge_mensal) || 0;
    return total;
  }, [renda]);

  // 3. Receita Futura Total
  const receitaFuturaTotal = useMemo(() => {
    return receitasFuturas.reduce((acc, item) => {
      return acc + (Number(item.valor_estimado) || 0);
    }, 0);
  }, [receitasFuturas]);

  // 4. Totais Consolidados
  const totalReceitaMensal = receitaMensalNegocios + receitaMensalPessoal;
  const totalReceitaAnual = (totalReceitaMensal * 12); 
  const totalConsolidado = totalReceitaMensal + (receitaFuturaTotal / 12);

  // -- Handlers --

  const handleAddReceita = () => {
    if (!newReceita.descricao || !newReceita.valor_estimado || !newReceita.tipo) {
      toast({
        title: "Campos obrigatórios",
        description: "Por favor, preencha a descrição, valor e tipo.",
        variant: "destructive"
      });
      return;
    }

    const newItem = {
      id: crypto.randomUUID(),
      ...newReceita,
      valor_estimado: Number(newReceita.valor_estimado)
    };

    setReceitasFuturas(prev => [...prev, newItem]);
    setNewReceita({
      tipo: 'venda_imovel',
      descricao: '',
      valor_estimado: '',
      data_inicio: '',
      observacoes: ''
    });
    
    toast({
      title: "Adicionado",
      description: "Receita futura adicionada com sucesso.",
      className: "bg-emerald-900 border-emerald-800 text-emerald-100"
    });
  };

  const handleRemoveReceita = async (id) => {
    setReceitasFuturas(prev => prev.filter(item => item.id !== id));
    // Optimistic UI, but should delete from DB if it exists
    try {
        await seuInvestimentosService.deleteReceitaFutura(id);
    } catch(e) {
        // Silent fail or toast
    }
  };

  const handleUpdateReceita = (id, field, value) => {
    setReceitasFuturas(prev => prev.map(item => 
      item.id === id ? { ...item, [field]: value } : item
    ));
  };

  const handleSaveAndNext = async () => {
    setSaving(true);
    try {
      await seuInvestimentosService.saveReceitasFuturas(user.id, receitasFuturas);
      
      toast({
        title: "Sucesso!",
        description: "Reconciliação salva com sucesso.",
        className: "bg-cyan-900 border-cyan-800 text-cyan-100"
      });
      
      if (onNext) onNext();
    } catch (error) {
      console.error("Save error:", error);
      toast({
        title: "Erro ao salvar",
        description: "Tente novamente mais tarde.",
        variant: "destructive"
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading || parentLoading) {
    return (
      <div className="space-y-6 p-6">
        <Skeleton className="h-40 w-full bg-slate-800" />
        <Skeleton className="h-64 w-full bg-slate-800" />
        <Skeleton className="h-64 w-full bg-slate-800" />
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-slate-950 text-slate-200">
      
      <div className="w-full space-y-10 pb-24">
        
        {/* Dashboard Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
           {/* Card 1: Mensal Total */}
           <Card className="bg-slate-900/50 border-slate-800 shadow-lg relative overflow-hidden p-5 rounded-xl hover:border-slate-600 transition-all">
              <div className="absolute top-0 right-0 p-3 opacity-10">
                 <DollarSign className="w-24 h-24 text-cyan-400" />
              </div>
              <CardContent className="p-0"> {/* Adjusted padding */}
                 <p className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-1">Total Receita Mensal</p>
                 <p className="text-2xl font-bold text-white">{formatarMoedaBRL(totalReceitaMensal)}</p>
                 <p className="text-xs text-slate-500 mt-2">Negócios + Pessoal</p>
              </CardContent>
           </Card>

           {/* Card 2: Anual Total */}
           <Card className="bg-slate-900/50 border-slate-800 shadow-lg relative overflow-hidden p-5 rounded-xl hover:border-slate-600 transition-all">
              <div className="absolute top-0 right-0 p-3 opacity-10">
                 <Calendar className="w-24 h-24 text-purple-400" />
              </div>
              <CardContent className="p-0"> {/* Adjusted padding */}
                 <p className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-1">Total Receita Anual</p>
                 <p className="text-2xl font-bold text-white">{formatarMoedaBRL(totalReceitaAnual)}</p>
                 <p className="text-xs text-slate-500 mt-2">Projeção 12 meses</p>
              </CardContent>
           </Card>

           {/* Card 3: Receitas Futuras */}
           <Card className="bg-slate-900/50 border-slate-800 shadow-lg relative overflow-hidden border-b-4 border-b-emerald-500 p-5 rounded-xl hover:border-slate-600 transition-all">
              <div className="absolute top-0 right-0 p-3 opacity-10">
                 <TrendingUp className="w-24 h-24 text-emerald-400" />
              </div>
              <CardContent className="p-0"> {/* Adjusted padding */}
                 <p className="text-sm font-semibold text-emerald-400 uppercase tracking-wider mb-1">Receitas Futuras</p>
                 <p className="text-2xl font-bold text-emerald-100">{formatarMoedaBRL(receitaFuturaTotal)}</p>
                 <p className="text-xs text-emerald-500/70 mt-2">Soma de eventos esperados</p>
              </CardContent>
           </Card>

           {/* Card 4: Receita Consolidada */}
           <Card className="bg-slate-800/30 border-slate-700/50 shadow-lg relative overflow-hidden p-5 rounded-xl hover:border-slate-600 transition-all">
              <CardContent className="p-0"> {/* Adjusted padding */}
                 <div className="flex items-center gap-2 mb-2">
                    <div className="p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
                       <Vault className="w-5 h-5" />
                    </div>
                    <p className="text-xs font-bold text-emerald-300 uppercase tracking-wider">RECEITA CONSOLIDADA</p>
                 </div>
                 <p className="text-2xl font-bold text-white">{formatarMoedaBRL(totalConsolidado)}</p>
                 <p className="text-xs text-emerald-600 mt-2">Mensal + (Futuras / 12)</p>
              </CardContent>
           </Card>
        </div>

        {/* Section 1: Negócios */}
        <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500 delay-100">
          <div className="flex items-center gap-3 border-b border-purple-500/20 pb-4">
             <div className="bg-purple-500/10 p-2 rounded-lg text-purple-400">
               <Building2 className="w-5 h-5" />
             </div>
             <h2 className="text-xl font-bold text-white">Receita de Negócios</h2>
          </div>

          <div className="grid gap-4">
             {negocios.length === 0 ? (
                <div className="text-center py-8 bg-slate-900/30 rounded-xl border border-dashed border-slate-800 text-slate-500">
                   Nenhum negócio cadastrado na fase anterior.
                </div>
             ) : (
                negocios.map((biz, idx) => {
                   const mensal = (Number(biz.pro_labore) || 0) + ((Number(biz.lucros_dividendos) || 0) / 12);
                   return (
                     <Card key={idx} className="bg-slate-900/40 border-slate-800">
                        <CardContent className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                           <div className="space-y-1">
                              <p className="font-bold text-slate-200">{biz.nome_empresa || "Empresa sem nome"}</p>
                              <div className="flex gap-3 text-sm text-slate-400">
                                 <span>Pró-labore: <span className="text-slate-300">{formatarMoedaBRL(biz.pro_labore || 0)}</span></span>
                                 <span className="w-px h-4 bg-slate-700"></span>
                                 <span>Div. Anual: <span className="text-slate-300">{formatarMoedaBRL(biz.lucros_dividendos || 0)}</span></span>
                              </div>
                           </div>
                           <div className="text-right">
                              <p className="text-xs font-semibold text-purple-400 uppercase">Média Mensal</p>
                              <p className="text-xl font-bold text-white">{formatarMoedaBRL(mensal)}</p>
                           </div>
                        </CardContent>
                     </Card>
                   );
                })
             )}
          </div>
        </div>

        {/* Section 2: Pessoal */}
        <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500 delay-200">
          <div className="flex items-center gap-3 border-b border-cyan-500/20 pb-4">
             <div className="bg-cyan-500/10 p-2 rounded-lg text-cyan-400">
               <User className="w-5 h-5" />
             </div>
             <div>
                <h2 className="text-xl font-bold text-white">Receita Pessoal e Familiar</h2>
                <p className="text-sm text-slate-500">Dados importados de "Entendendo Você"</p>
             </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
             <ReadonlyField label="Renda Mensal Líquida" value={renda.renda_mensal_liquida} />
             <ReadonlyField label="Aluguel Mensal (Recebido)" value={renda.valor_aluguel_mensal} />
             <ReadonlyField label="Bônus Anual (Média)" value={Number(renda.valor_bonus_anual || 0) / 12} subtitle="Valor mensalizado" />
             <ReadonlyField label="PLR Anual (Média)" value={Number(renda.valor_plr_anual || 0) / 12} subtitle="Valor mensalizado" />
          </div>
        </div>

        {/* Section 3: Futuras */}
        <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500 delay-300">
           <div className="flex items-center gap-3 border-b border-emerald-500/20 pb-4">
             <div className="bg-emerald-500/10 p-2 rounded-lg text-emerald-400">
               <TrendingUp className="w-5 h-5" />
             </div>
             <h2 className="text-xl font-bold text-white">Receitas Futuras Esperadas</h2>
          </div>

          {/* Add Form */}
          <Card className="bg-slate-900/30 border-slate-800">
            <CardContent className="p-6 space-y-4">
               <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="md:col-span-1 space-y-2">
                     <Label className="text-slate-400">Tipo</Label>
                     <Select 
                       value={newReceita.tipo} 
                       onValueChange={(v) => setNewReceita({...newReceita, tipo: v})}
                     >
                       <SelectTrigger className="bg-slate-800 border-slate-700 text-white">
                         <SelectValue />
                       </SelectTrigger>
                       <SelectContent className="bg-slate-900 border-slate-700 text-white">
                         <SelectItem value="venda_imovel">Venda de Imóvel</SelectItem>
                         <SelectItem value="venda_terreno">Venda de Terreno</SelectItem>
                         <SelectItem value="venda_carro">Venda de Veículo</SelectItem>
                         <SelectItem value="precatorio">Precatório</SelectItem>
                         <SelectItem value="heranca">Herança</SelectItem>
                         <SelectItem value="outro">Outro</SelectItem>
                       </SelectContent>
                     </Select>
                  </div>
                  <div className="md:col-span-2 space-y-2">
                     <Label className="text-slate-400">Descrição</Label>
                     <Input 
                       placeholder="Ex: Venda do Apto no Centro"
                       value={newReceita.descricao}
                       onChange={(e) => setNewReceita({...newReceita, descricao: e.target.value})}
                       className="bg-slate-800 border-slate-700 text-white"
                     />
                  </div>
                  <div className="md:col-span-1 space-y-2">
                     <Label className="text-slate-400">Valor Estimado (R$)</Label>
                     <Input 
                       type="number"
                       placeholder="0.00"
                       value={newReceita.valor_estimado}
                       onChange={(e) => setNewReceita({...newReceita, valor_estimado: e.target.value})}
                       className="bg-slate-800 border-slate-700 text-white"
                     />
                  </div>
               </div>
               
               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                     <Label className="text-slate-400">Data Estimada</Label>
                     <Input 
                       type="date"
                       value={newReceita.data_inicio}
                       onChange={(e) => setNewReceita({...newReceita, data_inicio: e.target.value})}
                       className="bg-slate-800 border-slate-700 text-white w-full"
                     />
                  </div>
                  <div className="space-y-2">
                     <Label className="text-slate-400">Observações</Label>
                     <Input 
                        placeholder="Detalhes adicionais..."
                        value={newReceita.observacoes}
                        onChange={(e) => setNewReceita({...newReceita, observacoes: e.target.value})}
                        className="bg-slate-800 border-slate-700 text-white"
                     />
                  </div>
               </div>

               <Button 
                 onClick={handleAddReceita}
                 className="w-full md:w-auto bg-emerald-600 hover:bg-emerald-500 text-white font-medium"
               >
                 <Plus className="w-4 h-4 mr-2" /> Adicionar Receita Futura
               </Button>
            </CardContent>
          </Card>

          {/* List */}
          <div className="space-y-3">
             <AnimatePresence>
                {receitasFuturas.map((item) => (
                   <motion.div
                     key={item.id}
                     initial={{ opacity: 0, height: 0 }}
                     animate={{ opacity: 1, height: 'auto' }}
                     exit={{ opacity: 0, height: 0 }}
                     className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden hover:border-emerald-500/30 transition-colors"
                   >
                      <div 
                        className="p-4 flex items-center justify-between cursor-pointer"
                        onClick={() => setExpandedId(expandedId === item.id ? null : item.id)}
                      >
                         <div className="flex items-center gap-4">
                            <div className="w-10 h-10 rounded-full bg-emerald-900/30 flex items-center justify-center text-emerald-400">
                               <Wallet className="w-5 h-5" />
                            </div>
                            <div>
                               <h3 className="font-semibold text-white">{item.descricao}</h3>
                               <p className="text-xs text-emerald-400 uppercase tracking-wider">{item.tipo.replace('_', ' ')}</p>
                            </div>
                         </div>
                         <div className="flex items-center gap-4">
                            <span className="font-mono font-bold text-white hidden md:block">
                               {formatarMoedaBRL(item.valor_estimado)}
                            </span>
                            <div className="flex items-center gap-2">
                               <Button 
                                 variant="ghost" 
                                 size="icon" 
                                 className="h-8 w-8 text-slate-500 hover:text-red-400 hover:bg-red-950/30"
                                 onClick={(e) => { e.stopPropagation(); handleRemoveReceita(item.id); }}
                               >
                                  <Trash2 className="w-4 h-4" />
                               </Button>
                               {expandedId === item.id ? <ChevronUp className="w-4 h-4 text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
                            </div>
                         </div>
                      </div>
                      
                      {expandedId === item.id && (
                         <div className="p-4 bg-slate-950/30 border-t border-slate-800 grid grid-cols-1 md:grid-cols-2 gap-4 animate-in slide-in-from-top-2">
                             <div className="space-y-2">
                                <Label className="text-xs text-slate-500">Valor Estimado</Label>
                                <Input 
                                  type="number"
                                  value={item.valor_estimado}
                                  onChange={(e) => handleUpdateReceita(item.id, 'valor_estimado', e.target.value)}
                                  className="h-9 bg-slate-900 border-slate-700"
                                />
                             </div>
                             <div className="space-y-2">
                                <Label className="text-xs text-slate-500">Data Prevista</Label>
                                <Input 
                                  type="date"
                                  value={item.data_inicio}
                                  onChange={(e) => handleUpdateReceita(item.id, 'data_inicio', e.target.value)}
                                  className="h-9 bg-slate-900 border-slate-700"
                                />
                             </div>
                             <div className="md:col-span-2 space-y-2">
                                <Label className="text-xs text-slate-500">Observações</Label>
                                <Textarea 
                                  value={item.observacoes}
                                  onChange={(e) => handleUpdateReceita(item.id, 'observacoes', e.target.value)}
                                  className="bg-slate-900 border-slate-700 min-h-[60px]"
                                />
                             </div>
                         </div>
                      )}
                   </motion.div>
                ))}
             </AnimatePresence>

             {receitasFuturas.length === 0 && (
                <div className="text-center py-10 border border-dashed border-slate-800 rounded-xl">
                   <p className="text-slate-500">Nenhuma receita futura cadastrada.</p>
                </div>
             )}

             {/* Totalizer */}
             {receitasFuturas.length > 0 && (
                <div className="flex justify-between items-center bg-emerald-950/20 border border-emerald-900/30 p-4 rounded-xl mt-4">
                  <span className="font-bold text-emerald-300">Total Receitas Futuras</span>
                  <span className="font-mono text-xl font-bold text-emerald-200">{formatarMoedaBRL(receitaFuturaTotal)}</span>
                </div>
             )}
          </div>
        </div>

      </div>

      {/* Footer Actions */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-slate-950 border-t border-slate-800 flex justify-between items-center z-10 md:px-12">
         <div className="flex items-center gap-4">
            <Button variant="ghost" onClick={onBack} className="text-slate-400 hover:text-white">
               <ArrowLeft className="w-4 h-4 mr-2" /> Voltar
            </Button>
            {isAutoSaving && (
               <span className="text-xs text-slate-500 flex items-center animate-pulse">
                  <Save className="w-3 h-3 mr-1" /> Salvando...
               </span>
            )}
         </div>
         <Button 
           onClick={handleSaveAndNext} 
           disabled={saving}
           className="bg-cyan-600 hover:bg-cyan-500 text-white shadow-lg shadow-cyan-900/20"
         >
            {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
            Salvar e Continuar <ArrowRight className="w-4 h-4 ml-2" />
         </Button>
      </div>

    </div>
  );
}

function ReadonlyField({ label, value, subtitle }) {
   return (
      <div className="bg-slate-900/60 p-4 rounded-lg border border-slate-800/50">
         <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">{label}</p>
         <p className="text-lg font-bold text-white">{formatarMoedaBRL(value || 0)}</p>
         {subtitle && <p className="text-[10px] text-slate-500 mt-1">{subtitle}</p>}
      </div>
   );
}
