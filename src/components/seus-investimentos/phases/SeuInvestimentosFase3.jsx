
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  Building2, 
  Wallet, 
  PieChart, 
  UploadCloud, 
  FileText, 
  Trash2, 
  CheckCircle2,
  ChevronRight,
  AlertTriangle,
  Loader2,
  ArrowRight,
  ArrowLeft
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { useToast } from '@/components/ui/use-toast';
import { seuInvestimentosService } from '@/services/seuInvestimentosService';
import { useDebounce } from '@/hooks/useDebounce';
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

export default function SeuInvestimentosFase3({ onNext, onBack }) {
  const { user } = useAuth();
  const { toast } = useToast();
  const fileInputRef = useRef(null);

  // State
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isAutoSaving, setIsAutoSaving] = useState(false);
  
  const [instituicoes, setInstituicoes] = useState([]);
  const [carteiras, setCarteiras] = useState({ por_instituicao: {} });
  const [selectedInstId, setSelectedInstId] = useState(null);
  const [fileToDelete, setFileToDelete] = useState(null);
  const [lastSavedData, setLastSavedData] = useState(null);

  // Debounced value for auto-save
  const debouncedCarteiras = useDebounce(carteiras, 1000);

  // 1. Load Data
  useEffect(() => {
    let mounted = true;

    const loadData = async () => {
      if (!user) return;
      
      try {
        const data = await seuInvestimentosService.loadSeuInvestimentos(user.id);
        
        if (mounted && data) {
          // Load institutions list from Phase 2
          const loadedInstituicoes = Array.isArray(data.fase_2_instituicoes) 
            ? data.fase_2_instituicoes 
            : [];
          setInstituicoes(loadedInstituicoes);

          // Select first institution by default
          if (loadedInstituicoes.length > 0 && !selectedInstId) {
            setSelectedInstId(loadedInstituicoes[0].id);
          }

          // Load existing Phase 3 data
          if (data.fase_3_carteiras) {
            setCarteiras(data.fase_3_carteiras);
            setLastSavedData(data.fase_3_carteiras);
          }
        }
      } catch (error) {
        console.error("Error loading Phase 3 data:", error);
        toast({
          title: "Erro ao carregar",
          description: "Não foi possível carregar os dados.",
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
    if (loading || !user || JSON.stringify(debouncedCarteiras) === JSON.stringify(lastSavedData)) {
      return;
    }

    const autoSave = async () => {
      setIsAutoSaving(true);
      try {
        await seuInvestimentosService.saveFase3(user.id, debouncedCarteiras, false);
        setLastSavedData(debouncedCarteiras);
      } catch (error) {
        console.error('Auto-save error:', error);
      } finally {
        setIsAutoSaving(false);
      }
    };

    autoSave();
  }, [debouncedCarteiras, user, loading, lastSavedData]);


  // 3. Computed Current Data
  const currentInst = useMemo(() => 
    instituicoes.find(i => i.id === selectedInstId), 
  [selectedInstId, instituicoes]);

  const currentData = useMemo(() => {
    if (!selectedInstId) return null;
    
    const stored = carteiras.por_instituicao?.[selectedInstId] || {};
    
    return {
      instituicao_nome: currentInst?.nome || '',
      valor_total: currentInst?.valor_total || 0,
      modo: stored.modo || 'manual',
      manual: {
        renda_fixa: Number(stored.manual?.renda_fixa) || 0,
        fundos: Number(stored.manual?.fundos) || 0,
        renda_variavel: Number(stored.manual?.renda_variavel) || 0,
        estruturadas: Number(stored.manual?.estruturadas) || 0,
      },
      uploads: stored.uploads || []
    };
  }, [selectedInstId, carteiras, currentInst]);


  // 4. Update Handlers
  const updateInstData = (field, value) => {
    if (!selectedInstId) return;

    setCarteiras(prev => {
      const existingInstData = prev.por_instituicao?.[selectedInstId] || {};
      
      const newInstData = {
        ...existingInstData,
        instituicao_nome: currentInst?.nome, // Ensure name is synced
        valor_total: currentInst?.valor_total, // Ensure total is synced
        [field]: value
      };

      return {
        ...prev,
        por_instituicao: {
          ...prev.por_instituicao,
          [selectedInstId]: newInstData
        }
      };
    });
  };

  const updateManualValue = (key, rawValue) => {
    let numValue = 0;
    
    if (typeof rawValue === 'string') {
        const sanitized = rawValue.replace(',', '.');
        numValue = parseFloat(sanitized);
    } else if (typeof rawValue === 'number') {
        numValue = rawValue;
    }

    if (isNaN(numValue)) numValue = 0;

    const newManualData = {
      ...currentData.manual,
      [key]: numValue
    };

    updateInstData('manual', newManualData);
  };

  // 5. File Upload Handlers
  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file || !selectedInstId) return;

    // Validate type
    const validTypes = [
      'application/pdf', 
      'application/vnd.ms-excel', 
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'text/csv'
    ];
    if (!validTypes.includes(file.type)) {
      toast({
        title: "Arquivo inválido",
        description: "Por favor, envie apenas arquivos PDF, Excel ou CSV.",
        variant: "destructive"
      });
      return;
    }

    setSaving(true); // Reuse saving state for upload spinner
    try {
      const result = await seuInvestimentosService.uploadRelatorio(user.id, selectedInstId, file);
      
      const newFile = {
        id: crypto.randomUUID(),
        ...result
      };
      
      updateInstData('uploads', [...currentData.uploads, newFile]);
      
      toast({ 
        title: "Upload concluído", 
        description: "Arquivo anexado com sucesso.",
        variant: "success",
        className: "bg-emerald-500 text-white border-none"
      });

      if (fileInputRef.current) fileInputRef.current.value = '';

    } catch (err) {
      console.error(err);
      toast({ 
        title: "Erro no envio", 
        description: "Não foi possível enviar o arquivo.", 
        variant: "destructive" 
      });
    } finally {
      setSaving(false);
    }
  };

  const confirmRemoveFile = () => {
    if (!fileToDelete) return;
    const newUploads = currentData.uploads.filter(f => f.id !== fileToDelete);
    updateInstData('uploads', newUploads);
    setFileToDelete(null);
    toast({ title: "Arquivo removido" });
  };


  // 6. Save & Validation
  const validateStep = () => {
    // Must have at least one institution with data
    const institutionsWithData = Object.keys(carteiras.por_instituicao || {}).length;
    
    // Also check if CURRENT institution has data if it's the only one being edited
    const currentHasData = currentData.modo === 'manual' 
      ? Object.values(currentData.manual).some(v => v > 0)
      : currentData.uploads.length > 0;

    if (institutionsWithData === 0 && !currentHasData) {
      toast({
        title: "Dados incompletos",
        description: "Preencha os dados de pelo menos uma instituição.",
        variant: "destructive"
      });
      return false;
    }

    return true;
  };

  const handleSave = async () => {
    if (!validateStep()) return;

    setSaving(true);
    try {
      await seuInvestimentosService.saveFase3(user.id, carteiras, true);
      
      toast({
        title: "Carteiras Salvas!",
        description: "Dados atualizados com sucesso.",
        variant: "success",
        className: "bg-emerald-500 text-white border-none"
      });

      if (onNext) onNext();
      
    } catch (error) {
      console.error("Error saving phase 3:", error);
      toast({
        title: "Erro ao salvar",
        description: "Ocorreu um erro ao salvar seus dados.",
        variant: "destructive"
      });
    } finally {
      setSaving(false);
    }
  };

  // 7. Render Calculations
  const totalInformado = currentData ? (
    currentData.manual.renda_fixa + 
    currentData.manual.fundos + 
    currentData.manual.renda_variavel + 
    currentData.manual.estruturadas
  ) : 0;
  
  const totalEsperado = currentInst ? Number(currentInst.valor_total || 0) : 0;
  const delta = totalEsperado - totalInformado;
  const isBalanced = Math.abs(delta) < 1;
  const totalInvested = instituicoes.reduce((acc, i) => acc + Number(i.valor_total || 0), 0);
  const formatBRL = (val) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-slate-400">
        <Loader2 className="w-10 h-10 animate-spin mb-4 text-cyan-500" />
        <p>Carregando carteiras...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20">
      
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-white mb-2">Composição das Carteiras</h2>
        <p className="text-slate-400">Detalhamento dos ativos por instituição financeira.</p>
      </div>

      {/* Top Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="rounded-2xl border border-cyan-500/20 bg-cyan-900/10 shadow-sm">
          <CardContent className="p-6">
            <p className="text-xs font-bold text-cyan-400 uppercase tracking-wider">Patrimônio Mapeado</p>
            <h3 className="text-2xl font-bold text-white mt-1 tracking-tight">
              {formatBRL(totalInvested)}
            </h3>
          </CardContent>
        </Card>
        <Card className="rounded-2xl border border-slate-700/50 bg-slate-800/30 shadow-sm">
          <CardContent className="p-6">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Instituições</p>
            <h3 className="text-2xl font-bold text-white mt-1 tracking-tight">{instituicoes.length}</h3>
          </CardContent>
        </Card>
        <Card className="rounded-2xl border border-slate-700/50 bg-slate-800/30 shadow-sm">
          <CardContent className="p-6">
             <div className="flex items-center justify-between">
                <div>
                   <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Status</p>
                   <h3 className="text-2xl font-bold text-white mt-1 tracking-tight">
                     {Object.keys(carteiras.por_instituicao || {}).length}/{instituicoes.length}
                   </h3>
                </div>
                {isAutoSaving && (
                  <div className="flex items-center gap-2 text-cyan-400 text-xs animate-pulse">
                    <Loader2 className="w-3 h-3 animate-spin" /> Salvando...
                  </div>
                )}
             </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Sidebar: Institution List */}
        <div className="lg:col-span-4 space-y-4">
          <Label className="text-base font-medium text-slate-200 pl-1">Selecione a Instituição</Label>
          <div className="space-y-3">
            {instituicoes.length === 0 && (
                <div className="p-6 text-center border border-dashed border-slate-700 rounded-xl bg-slate-800/20">
                    <p className="text-sm text-slate-400">Nenhuma instituição encontrada.</p>
                </div>
            )}
            
            {instituicoes.map(inst => {
               const hasData = carteiras.por_instituicao?.[inst.id];
               const isActive = inst.id === selectedInstId;
               
               return (
                 <motion.div
                   key={inst.id}
                   whileHover={{ scale: 1.02 }}
                   whileTap={{ scale: 0.98 }}
                   onClick={() => setSelectedInstId(inst.id)}
                   className={cn(
                     "p-4 rounded-xl border cursor-pointer transition-all duration-200 relative overflow-hidden",
                     isActive 
                       ? "bg-cyan-600/10 border-cyan-500/50 shadow-[0_0_20px_rgba(6,182,212,0.15)]" 
                       : "bg-slate-800/40 border-slate-700/50 hover:bg-slate-800/70 hover:border-slate-600"
                   )}
                 >
                   {isActive && <div className="absolute left-0 top-0 bottom-0 w-1 bg-cyan-500" />}
                   <div className="flex items-center justify-between">
                     <div className="flex items-center gap-3">
                       <div className={cn(
                         "w-10 h-10 rounded-lg flex items-center justify-center border transition-colors",
                         isActive ? "bg-cyan-500/20 border-cyan-500/30 text-cyan-400" : "bg-slate-900 border-slate-700 text-slate-500"
                       )}>
                         <Building2 className="w-5 h-5" />
                       </div>
                       <div>
                         <h4 className={cn("font-semibold text-sm transition-colors", isActive ? "text-white" : "text-slate-300")}>
                            {inst.nome}
                         </h4>
                         <p className="text-xs text-slate-500 font-mono">
                           {formatBRL(inst.valor_total)}
                         </p>
                       </div>
                     </div>
                     {hasData && !isActive && <CheckCircle2 className="w-4 h-4 text-emerald-500/70" />}
                     {isActive && <ChevronRight className="w-4 h-4 text-cyan-500" />}
                   </div>
                 </motion.div>
               );
            })}
          </div>
        </div>

        {/* Main Content: Details */}
        <div className="lg:col-span-8 space-y-6">
          <AnimatePresence mode="wait">
            {selectedInstId && currentData ? (
              <motion.div 
                key={selectedInstId}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
                className="rounded-2xl border border-slate-700/50 bg-slate-800/30 p-6 md:p-8 shadow-xl"
              >
                 <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 pb-6 border-b border-slate-700/50">
                   <div>
                     <h3 className="text-xl font-bold text-white flex items-center gap-2">
                         <Wallet className="w-5 h-5 text-cyan-400" />
                         Carteira {currentData.instituicao_nome}
                     </h3>
                     <p className="text-sm text-slate-400 mt-1">
                       Valor total esperado: <span className="text-white font-medium">{formatBRL(totalEsperado)}</span>
                     </p>
                   </div>
                   
                   {/* Toggle Mode */}
                   <div className="bg-slate-900/80 p-1.5 rounded-lg border border-slate-700/50 flex shadow-inner">
                     <button
                       type="button"
                       onClick={() => updateInstData('modo', 'manual')}
                       className={cn(
                         "px-5 py-2 text-sm font-semibold rounded-md transition-all duration-200",
                         currentData.modo === 'manual' ? "bg-cyan-600 text-white shadow-lg" : "text-slate-400 hover:text-white hover:bg-slate-800"
                       )}
                     >
                       Manual
                     </button>
                     <button
                       type="button"
                       onClick={() => updateInstData('modo', 'upload')}
                       className={cn(
                         "px-5 py-2 text-sm font-semibold rounded-md transition-all duration-200",
                         currentData.modo === 'upload' ? "bg-cyan-600 text-white shadow-lg" : "text-slate-400 hover:text-white hover:bg-slate-800"
                       )}
                     >
                       Upload
                     </button>
                   </div>
                 </div>

                 {/* Mode: Manual */}
                 {currentData.modo === 'manual' ? (
                   <div className="space-y-8">
                     <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        {[
                          { key: 'renda_fixa', label: 'Renda Fixa', icon: PieChart, color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20' },
                          { key: 'fundos', label: 'Fundos', icon: PieChart, color: 'text-blue-400', bg: 'bg-blue-500/10', border: 'border-blue-500/20' },
                          { key: 'renda_variavel', label: 'Renda Variável', icon: PieChart, color: 'text-purple-400', bg: 'bg-purple-500/10', border: 'border-purple-500/20' },
                          { key: 'estruturadas', label: 'Estruturadas / COE', icon: PieChart, color: 'text-orange-400', bg: 'bg-orange-500/10', border: 'border-orange-500/20' },
                        ].map(item => (
                          <div key={item.key} className={cn("p-4 rounded-xl border bg-slate-900/40 transition-all hover:bg-slate-900/60", item.border)}>
                             <div className="flex items-center gap-3 mb-3">
                               <div className={`p-2 rounded-lg ${item.bg} ${item.color}`}>
                                 <item.icon className="w-4 h-4" />
                               </div>
                               <Label className="text-sm font-bold text-slate-200">{item.label}</Label>
                             </div>
                             
                             <div className="relative">
                               <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 font-mono">R$</span>
                               <Input 
                                 type="number"
                                 inputMode="decimal"
                                 value={currentData.manual[item.key] || ''}
                                 onChange={(e) => updateManualValue(item.key, e.target.value)}
                                 className="pl-9 bg-slate-950/50 border-slate-800 text-white placeholder:text-slate-600 h-11 text-lg font-mono tracking-tight focus:border-cyan-500 transition-all"
                                 placeholder="0,00"
                                 min="0"
                               />
                             </div>
                          </div>
                        ))}
                     </div>

                     {/* Balance Check */}
                     <motion.div 
                       layout
                       className={cn(
                       "p-5 rounded-xl border flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all duration-500",
                       isBalanced 
                          ? "bg-emerald-950/20 border-emerald-500/30" 
                          : "bg-amber-950/20 border-amber-500/30"
                     )}>
                       <div className="flex items-start gap-4">
                          <div className={cn("p-2 rounded-full shrink-0 mt-0.5", isBalanced ? "bg-emerald-500/10 text-emerald-500" : "bg-amber-500/10 text-amber-500")}>
                              {isBalanced ? <CheckCircle2 className="w-5 h-5" /> : <AlertTriangle className="w-5 h-5" />}
                          </div>
                          <div>
                             <p className={cn("text-xs font-bold uppercase tracking-wider mb-1", isBalanced ? "text-emerald-400" : "text-amber-400")}>
                                 {isBalanced ? "Valores Balanceados" : "Divergência Encontrada"}
                             </p>
                             <div className="space-y-1">
                                 <p className="text-sm text-slate-400">
                                     Informado: <span className="font-mono text-white font-medium">{formatBRL(totalInformado)}</span>
                                 </p>
                             </div>
                          </div>
                       </div>
                       
                       <div className="pl-11 md:pl-0 md:text-right">
                         <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">Diferença</p>
                         <p className={cn("text-2xl font-mono font-bold tracking-tighter", isBalanced ? "text-emerald-400" : "text-amber-400")}>
                           {formatBRL(delta)}
                         </p>
                       </div>
                     </motion.div>
                   </div>
                 ) : (
                   /* Mode: Upload */
                   <div className="space-y-6">
                      <div 
                        className={cn(
                          "border-2 border-dashed border-slate-700 rounded-2xl p-10 flex flex-col items-center justify-center cursor-pointer transition-all bg-slate-900/20 group min-h-[250px]",
                          saving ? "opacity-50 pointer-events-none" : "hover:bg-slate-800/30 hover:border-cyan-500/50"
                        )}
                        onClick={() => fileInputRef.current?.click()}
                      >
                        {saving ? (
                           <Loader2 className="w-12 h-12 text-cyan-500 animate-spin mb-4" />
                        ) : (
                          <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center mb-4 text-cyan-500 group-hover:scale-110 group-hover:bg-cyan-500/20 transition-all shadow-lg">
                            <UploadCloud className="w-8 h-8" />
                          </div>
                        )}
                        <h3 className="text-lg font-semibold text-white mb-2 group-hover:text-cyan-200 transition-colors">
                          {saving ? "Enviando arquivo..." : "Clique para fazer upload"}
                        </h3>
                        <p className="text-slate-500 text-center max-w-sm text-sm leading-relaxed">
                          PDF, Excel ou CSV. Máximo 10MB.
                        </p>
                        <input 
                          type="file" 
                          ref={fileInputRef}
                          className="hidden"
                          onChange={handleFileUpload}
                          accept=".pdf,.xls,.xlsx,.csv"
                          disabled={saving}
                        />
                      </div>

                      <div className="space-y-3">
                        {currentData.uploads.length > 0 && (
                          <Label className="text-slate-400 text-xs font-bold uppercase tracking-wider pl-1">Arquivos Anexados</Label>
                        )}
                        <AnimatePresence>
                          {currentData.uploads.map((file) => (
                            <motion.div 
                              key={file.id}
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              exit={{ opacity: 0, height: 0 }}
                              className="flex items-center justify-between p-4 bg-slate-900/60 rounded-xl border border-slate-700/50 group hover:border-slate-600 transition-all"
                            >
                              <div className="flex items-center gap-4">
                                <div className="p-2.5 bg-cyan-500/10 rounded-lg text-cyan-400 border border-cyan-500/10">
                                  <FileText className="w-5 h-5" />
                                </div>
                                <div>
                                  <p className="text-sm font-medium text-white group-hover:text-cyan-200 transition-colors">{file.name}</p>
                                  <p className="text-xs text-slate-500 font-mono mt-0.5">
                                    {(file.size / 1024 / 1024).toFixed(2)} MB • {new Date(file.uploaded_at).toLocaleDateString()}
                                  </p>
                                </div>
                              </div>
                              <Button 
                                variant="ghost" 
                                size="icon" 
                                className="text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                                onClick={() => setFileToDelete(file.id)}
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </motion.div>
                          ))}
                        </AnimatePresence>
                      </div>
                   </div>
                 )}
              </motion.div>
            ) : (
              <div className="h-full min-h-[400px] flex flex-col items-center justify-center text-center p-12 border-2 border-dashed border-slate-800 rounded-2xl bg-slate-900/20">
                 <div className="w-20 h-20 bg-slate-800/50 rounded-full flex items-center justify-center mb-6">
                     <Wallet className="w-10 h-10 text-slate-700" />
                 </div>
                 <h3 className="text-xl font-bold text-slate-300">Nenhuma instituição selecionada</h3>
                 <p className="text-slate-500 max-w-xs mx-auto mt-2 text-lg">Selecione uma instituição na lista para detalhar os ativos.</p>
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Actions */}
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
          disabled={saving}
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

      {/* Delete Confirmation */}
      <AlertDialog open={!!fileToDelete} onOpenChange={() => setFileToDelete(null)}>
        <AlertDialogContent className="bg-slate-900 border-slate-700 text-white">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-white">Remover arquivo?</AlertDialogTitle>
            <AlertDialogDescription className="text-slate-400">
              Esta ação não pode ser desfeita. O arquivo será removido da lista.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="bg-slate-800 border-slate-700 text-white hover:bg-slate-700">Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={confirmRemoveFile} className="bg-red-600 hover:bg-red-700 border-none">
              Remover
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

    </div>
  );
}
