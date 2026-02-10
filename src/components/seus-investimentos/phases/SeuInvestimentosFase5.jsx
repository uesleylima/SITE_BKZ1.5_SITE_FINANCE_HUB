
import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Trash2, ChevronDown, ChevronUp, Home, ArrowLeft, ArrowRight, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Checkbox } from '@/components/ui/checkbox';

export default function SeuInvestimentosFase5({ formData, addListItem, removeListItem, updateListItem, onNext, onBack }) {
  const imoveis = formData?.imoveis || [];
  const [newPropDesc, setNewPropDesc] = useState('');
  const [newPropType, setNewPropType] = useState('Residencial');
  const [expandedId, setExpandedId] = useState(null);
  const [saving, setSaving] = useState(false);

  const handleAdd = () => {
    if (!newPropDesc.trim()) return;
    addListItem('imoveis', {
      descricao: newPropDesc,
      tipo: newPropType,
      endereco: '',
      valor_estimado: 0,
      renda_aluguel: 0,
      finalidade: 'Moradia',
      financiamento: false,
      saldo_devedor: 0
    });
    setNewPropDesc('');
  };

  const handleSaveAndNext = async () => {
    setSaving(true);
    try {
        // The actual saving logic is handled in the container's handleNext
        // We just trigger it here
        if (onNext) await onNext();
    } catch (error) {
        console.error("Error saving phase 5", error);
    } finally {
        setSaving(false);
    }
  };

  return (
    <div className="space-y-8 pb-20">
      {/* Add Section */}
      <div className="rounded-2xl border border-slate-700/50 bg-slate-800/30 p-6 space-y-4">
        <Label className="text-base font-medium text-slate-200">Adicionar Imóvel</Label>
        <div className="flex gap-3 flex-col md:flex-row">
          <div className="w-full md:w-1/3">
             <Select value={newPropType} onValueChange={setNewPropType}>
                <SelectTrigger className="w-full px-4 py-3 bg-slate-800/50 border border-slate-700/50 rounded-lg text-white focus:border-blue-500 h-auto">
                    <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-slate-900 border-slate-700 text-slate-200">
                    <SelectItem value="Residencial">Residencial</SelectItem>
                    <SelectItem value="Comercial">Comercial</SelectItem>
                    <SelectItem value="Terreno">Terreno</SelectItem>
                    <SelectItem value="Rural">Rural</SelectItem>
                </SelectContent>
             </Select>
          </div>
          <div className="flex-1">
            <Input 
              value={newPropDesc}
              onChange={(e) => setNewPropDesc(e.target.value)}
              placeholder="Descrição (ex: Apto na Praia)..."
              className="w-full px-4 py-3 bg-slate-800/50 border border-slate-700/50 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            />
          </div>
          <Button onClick={handleAdd} className="bg-blue-600 hover:bg-blue-500 text-white h-auto px-6 rounded-lg font-semibold border border-blue-500/50 shadow-lg shadow-blue-900/20">
            <Plus className="w-5 h-5 mr-2" /> Adicionar
          </Button>
        </div>
      </div>

      {/* List */}
      <div className="space-y-4">
        <AnimatePresence>
          {imoveis.map((prop) => (
            <motion.div
              key={prop.id}
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="rounded-2xl border border-slate-700/50 bg-slate-800/30 overflow-hidden transition-all duration-300 hover:border-slate-600"
            >
              <div 
                className="p-5 flex items-center justify-between cursor-pointer hover:bg-slate-800/50 transition-colors"
                onClick={() => setExpandedId(expandedId === prop.id ? null : prop.id)}
              >
                <div className="flex items-center gap-5">
                  <div className="w-12 h-12 rounded-xl bg-slate-900 border border-slate-700/50 flex items-center justify-center text-orange-400">
                    <Home className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-white">{prop.descricao}</h3>
                    <p className="text-sm text-orange-400 font-medium">{prop.tipo}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                   <Button variant="ghost" size="icon" className="text-slate-500 hover:text-red-400 hover:bg-red-900/20 rounded-lg" onClick={(e) => { e.stopPropagation(); removeListItem('imoveis', prop.id); }}>
                    <Trash2 className="w-5 h-5" />
                  </Button>
                  <div className={`transition-transform duration-300 ${expandedId === prop.id ? 'rotate-180' : ''}`}>
                    <ChevronDown className="w-5 h-5 text-slate-500" />
                  </div>
                </div>
              </div>

              {expandedId === prop.id && (
                <div className="p-6 border-t border-slate-700/50 bg-slate-900/20 grid grid-cols-1 md:grid-cols-2 gap-6 animate-in slide-in-from-top-2 duration-300">
                   <div className="space-y-2">
                      <Label className="text-xs font-semibold uppercase tracking-wider text-slate-400">Valor de Mercado Estimado (R$)</Label>
                      <Input 
                        type="number"
                        value={prop.valor_estimado}
                        onChange={(e) => updateListItem('imoveis', prop.id, 'valor_estimado', parseFloat(e.target.value))}
                        className="w-full px-4 py-2.5 bg-slate-800/50 border border-slate-700/50 rounded-lg text-white focus:border-blue-500"
                      />
                   </div>
                   <div className="space-y-2">
                      <Label className="text-xs font-semibold uppercase tracking-wider text-slate-400">Renda Mensal (Aluguel)</Label>
                      <Input 
                        type="number"
                        value={prop.renda_aluguel}
                        onChange={(e) => updateListItem('imoveis', prop.id, 'renda_aluguel', parseFloat(e.target.value))}
                        className="w-full px-4 py-2.5 bg-slate-800/50 border border-slate-700/50 rounded-lg text-white focus:border-blue-500"
                      />
                   </div>
                   <div className="space-y-2">
                      <Label className="text-xs font-semibold uppercase tracking-wider text-slate-400">Finalidade</Label>
                      <Select value={prop.finalidade} onValueChange={(v) => updateListItem('imoveis', prop.id, 'finalidade', v)}>
                        <SelectTrigger className="w-full px-4 py-2.5 bg-slate-800/50 border border-slate-700/50 rounded-lg text-white focus:border-blue-500 h-auto">
                             <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-slate-900 border-slate-700 text-slate-200">
                             <SelectItem value="Moradia">Moradia Própria</SelectItem>
                             <SelectItem value="Investimento">Investimento / Renda</SelectItem>
                             <SelectItem value="Veraneio">Veraneio</SelectItem>
                        </SelectContent>
                      </Select>
                   </div>
                   
                   <div className="col-span-1 md:col-span-2 space-y-4 pt-4 border-t border-slate-700/50">
                      <div className="flex items-center space-x-3 bg-slate-800/40 p-3 rounded-lg border border-slate-700/30">
                        <Checkbox 
                          id={`financ-${prop.id}`} 
                          checked={prop.financiamento}
                          onCheckedChange={(checked) => updateListItem('imoveis', prop.id, 'financiamento', checked)}
                          className="border-slate-500 data-[state=checked]:bg-blue-600 data-[state=checked]:border-blue-600 w-5 h-5 rounded"
                        />
                        <label htmlFor={`financ-${prop.id}`} className="text-sm font-medium leading-none cursor-pointer text-slate-300">
                          Imóvel financiado?
                        </label>
                      </div>
                      
                      {prop.financiamento && (
                        <div className="grid grid-cols-2 gap-6 pl-4 animate-in fade-in slide-in-from-top-1">
                           <div className="space-y-2">
                              <Label className="text-xs font-semibold uppercase tracking-wider text-slate-400">Saldo Devedor</Label>
                              <Input 
                                type="number"
                                value={prop.saldo_devedor}
                                onChange={(e) => updateListItem('imoveis', prop.id, 'saldo_devedor', parseFloat(e.target.value))}
                                className="w-full px-4 py-2.5 bg-slate-800/50 border border-slate-700/50 rounded-lg text-white focus:border-blue-500"
                              />
                           </div>
                           <div className="space-y-2">
                              <Label className="text-xs font-semibold uppercase tracking-wider text-slate-400">Instituição Financeira</Label>
                              <Input 
                                value={prop.banco}
                                onChange={(e) => updateListItem('imoveis', prop.id, 'banco', e.target.value)}
                                className="w-full px-4 py-2.5 bg-slate-800/50 border border-slate-700/50 rounded-lg text-white focus:border-blue-500"
                              />
                           </div>
                        </div>
                      )}
                   </div>
                </div>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
        
        {imoveis.length === 0 && (
          <div className="text-center py-16 border border-dashed border-slate-800 rounded-2xl bg-slate-900/20">
            <Home className="w-12 h-12 text-slate-600 mx-auto mb-3" />
            <p className="text-slate-400 font-medium">Nenhum imóvel cadastrado.</p>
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
          onClick={handleSaveAndNext}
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
    </div>
  );
}
