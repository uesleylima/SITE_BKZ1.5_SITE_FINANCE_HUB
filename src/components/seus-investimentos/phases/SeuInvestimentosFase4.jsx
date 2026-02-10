
import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Trash2, ChevronDown, ChevronUp, Briefcase, DollarSign, ArrowLeft, ArrowRight, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function SeuInvestimentosFase4({ formData, addListItem, removeListItem, updateListItem, onNext, onBack }) {
  const negocios = formData?.negocios || [];
  const [newBizName, setNewBizName] = useState('');
  const [newBizType, setNewBizType] = useState('Socio');
  const [expandedId, setExpandedId] = useState(null);
  const [saving, setSaving] = useState(false);

  const handleAdd = () => {
    if (!newBizName.trim()) return;
    addListItem('negocios', {
      nome_empresa: newBizName,
      tipo_participacao: newBizType,
      percentual: 0,
      valuation: 0,
      valor_estimado: 0,
      pro_labore: 0,
      lucros_dividendos: 0,
      bonus: 0,
      cnpj: '',
      regime: 'Simples',
      divida_garantia: false
    });
    setNewBizName('');
  };

  const handleSaveAndNext = async () => {
    setSaving(true);
    try {
        // Just call onNext, the container handles saving
        if (onNext) await onNext();
    } catch (error) {
        console.error("Error saving phase 4", error);
    } finally {
        setSaving(false);
    }
  };

  return (
    <div className="space-y-8 pb-20">
      {/* Add Section */}
      <div className="rounded-2xl border border-slate-700/50 bg-slate-800/30 p-6 space-y-4">
        <Label className="text-base font-medium text-slate-200">Adicionar Negócio / Participação</Label>
        <div className="flex gap-3 flex-col md:flex-row">
          <div className="w-full md:w-1/3">
             <Select value={newBizType} onValueChange={setNewBizType}>
                <SelectTrigger className="w-full px-4 py-3 bg-slate-800/50 border border-slate-700/50 rounded-lg text-white focus:border-blue-500 h-auto">
                    <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-slate-900 border-slate-700 text-slate-200">
                    <SelectItem value="Socio">Sócio Operacional</SelectItem>
                    <SelectItem value="Investidor">Sócio Investidor</SelectItem>
                    <SelectItem value="Acionista">Acionista Majoritário</SelectItem>
                </SelectContent>
             </Select>
          </div>
          <div className="flex-1">
            <Input 
              value={newBizName}
              onChange={(e) => setNewBizName(e.target.value)}
              placeholder="Nome da Empresa..."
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
          {negocios.map((biz) => (
            <motion.div
              key={biz.id}
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="rounded-2xl border border-slate-700/50 bg-slate-800/30 overflow-hidden transition-all duration-300 hover:border-slate-600"
            >
              <div 
                className="p-5 flex items-center justify-between cursor-pointer hover:bg-slate-800/50 transition-colors"
                onClick={() => setExpandedId(expandedId === biz.id ? null : biz.id)}
              >
                <div className="flex items-center gap-5">
                  <div className="w-12 h-12 rounded-xl bg-slate-900 border border-slate-700/50 flex items-center justify-center text-purple-400">
                    <Briefcase className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-white">{biz.nome_empresa}</h3>
                    <p className="text-sm text-purple-400 font-medium">{biz.tipo_participacao}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                   <Button variant="ghost" size="icon" className="text-slate-500 hover:text-red-400 hover:bg-red-900/20 rounded-lg" onClick={(e) => { e.stopPropagation(); removeListItem('negocios', biz.id); }}>
                    <Trash2 className="w-5 h-5" />
                  </Button>
                  <div className={`transition-transform duration-300 ${expandedId === biz.id ? 'rotate-180' : ''}`}>
                    <ChevronDown className="w-5 h-5 text-slate-500" />
                  </div>
                </div>
              </div>

              {expandedId === biz.id && (
                <div className="p-6 border-t border-slate-700/50 bg-slate-900/20 grid grid-cols-1 md:grid-cols-2 gap-6 animate-in slide-in-from-top-2 duration-300">
                   <div className="space-y-2">
                      <Label className="text-xs font-semibold uppercase tracking-wider text-slate-400">Percentual (%)</Label>
                      <Input 
                        type="number"
                        value={biz.percentual}
                        onChange={(e) => {
                             const pct = parseFloat(e.target.value);
                             updateListItem('negocios', biz.id, 'percentual', pct);
                             updateListItem('negocios', biz.id, 'valor_estimado', (biz.valuation || 0) * (pct/100));
                        }}
                        className="w-full px-4 py-2.5 bg-slate-800/50 border border-slate-700/50 rounded-lg text-white focus:border-blue-500"
                      />
                   </div>
                   <div className="space-y-2">
                      <Label className="text-xs font-semibold uppercase tracking-wider text-slate-400">Valuation Estimado (R$)</Label>
                      <Input 
                        type="number"
                        value={biz.valuation}
                        onChange={(e) => {
                             const val = parseFloat(e.target.value);
                             updateListItem('negocios', biz.id, 'valuation', val);
                             updateListItem('negocios', biz.id, 'valor_estimado', val * ((biz.percentual || 0)/100));
                        }}
                        className="w-full px-4 py-2.5 bg-slate-800/50 border border-slate-700/50 rounded-lg text-white focus:border-blue-500"
                      />
                   </div>
                   <div className="col-span-1 md:col-span-2 p-4 rounded-xl bg-purple-500/10 border border-purple-500/20 flex justify-between items-center">
                      <span className="text-sm font-semibold text-purple-200">Valor da sua participação</span>
                      <span className="text-lg font-bold text-white">
                        {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(biz.valor_estimado || 0)}
                      </span>
                   </div>

                   <div className="space-y-2">
                      <Label className="text-xs font-semibold uppercase tracking-wider text-slate-400">Pró-Labore Mensal (R$)</Label>
                      <Input 
                        type="number"
                        value={biz.pro_labore}
                        onChange={(e) => updateListItem('negocios', biz.id, 'pro_labore', parseFloat(e.target.value))}
                        className="w-full px-4 py-2.5 bg-slate-800/50 border border-slate-700/50 rounded-lg text-white focus:border-blue-500"
                      />
                   </div>
                   <div className="space-y-2">
                      <Label className="text-xs font-semibold uppercase tracking-wider text-slate-400">Lucros/Dividendos (Anual)</Label>
                      <Input 
                        type="number"
                        value={biz.lucros_dividendos}
                        onChange={(e) => updateListItem('negocios', biz.id, 'lucros_dividendos', parseFloat(e.target.value))}
                        className="w-full px-4 py-2.5 bg-slate-800/50 border border-slate-700/50 rounded-lg text-white focus:border-blue-500"
                      />
                   </div>
                   <div className="space-y-2">
                      <Label className="text-xs font-semibold uppercase tracking-wider text-slate-400">CNPJ</Label>
                      <Input 
                        value={biz.cnpj}
                        onChange={(e) => updateListItem('negocios', biz.id, 'cnpj', e.target.value)}
                        className="w-full px-4 py-2.5 bg-slate-800/50 border border-slate-700/50 rounded-lg text-white focus:border-blue-500"
                      />
                   </div>
                   <div className="space-y-2">
                      <Label className="text-xs font-semibold uppercase tracking-wider text-slate-400">Regime Tributário</Label>
                      <Select value={biz.regime} onValueChange={(v) => updateListItem('negocios', biz.id, 'regime', v)}>
                        <SelectTrigger className="w-full px-4 py-2.5 bg-slate-800/50 border border-slate-700/50 rounded-lg text-white focus:border-blue-500 h-auto">
                             <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-slate-900 border-slate-700 text-slate-200">
                             <SelectItem value="Simples">Simples Nacional</SelectItem>
                             <SelectItem value="Lucro Presumido">Lucro Presumido</SelectItem>
                             <SelectItem value="Lucro Real">Lucro Real</SelectItem>
                        </SelectContent>
                      </Select>
                   </div>
                </div>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
        
        {negocios.length === 0 && (
          <div className="text-center py-16 border border-dashed border-slate-800 rounded-2xl bg-slate-900/20">
            <Briefcase className="w-12 h-12 text-slate-600 mx-auto mb-3" />
            <p className="text-slate-400 font-medium">Nenhum negócio cadastrado.</p>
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
