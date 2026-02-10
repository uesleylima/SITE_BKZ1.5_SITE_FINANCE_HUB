
import React, { useState } from 'react';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { ArrowRight, Loader2 } from 'lucide-react';
import { seuInvestimentosService } from '@/services/seuInvestimentosService';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { useToast } from '@/components/ui/use-toast';

const DIFICULDADES_OPTIONS = [
  "Falta de tempo",
  "Falta de conhecimento",
  "Medo de perder dinheiro",
  "Excesso de informações",
  "Dificuldade em escolher ativos",
  "Não sei por onde começar",
  "Impostos e burocracia"
];

const OBJETIVOS_OPTIONS = [
  "Aposentadoria",
  "Reserva de Emergência",
  "Comprar Imóvel",
  "Viver de Renda",
  "Proteção Patrimonial",
  "Especulação / Curto Prazo",
  "Educação dos Filhos"
];

export default function SeuInvestimentosFase1({ formData, updateFormData, onNext }) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [saving, setSaving] = useState(false);

  const perfil = formData?.perfil || {};
  const maiorDificuldade = perfil.maior_dificuldade || [];
  const objetivos = perfil.objetivos || [];

  const toggleChip = (field, value) => {
    const currentList = perfil[field] || [];
    let newList;
    if (currentList.includes(value)) {
      newList = currentList.filter(item => item !== value);
    } else {
      newList = [...currentList, value];
    }
    updateFormData('perfil', field, newList);
  };

  const handleSaveAndNext = async () => {
    if (!user) return;
    setSaving(true);
    try {
        // Save Phase 1 data
        await seuInvestimentosService.saveFase1(user.id, perfil, true);
        
        if (onNext) onNext();
    } catch (error) {
        console.error("Error saving phase 1", error);
        toast({
            title: "Erro ao salvar",
            description: "Não foi possível salvar seus dados.",
            variant: "destructive"
        });
    } finally {
        setSaving(false);
    }
  };

  return (
    <div className="space-y-8 pb-20">
      {/* Section 1: Relacionamento */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl border border-slate-700/50 bg-slate-800/30 p-6 space-y-4"
      >
        <div className="space-y-3">
          <Label className="text-base font-medium text-slate-200">Como você define seu relacionamento com investimentos?</Label>
          <Select 
            value={perfil.relacionamento || ''} 
            onValueChange={(val) => updateFormData('perfil', 'relacionamento', val)}
          >
            <SelectTrigger className="w-full px-4 py-3 bg-slate-800/50 border border-slate-700/50 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 h-auto">
              <SelectValue placeholder="Selecione uma opção" />
            </SelectTrigger>
            <SelectContent className="bg-slate-900 border-slate-700 text-slate-200">
              <SelectItem value="Conservador">Conservador (Prefiro segurança a rentabilidade)</SelectItem>
              <SelectItem value="Balanceado">Balanceado (Aceito riscos moderados)</SelectItem>
              <SelectItem value="Agressivo">Agressivo (Busco máxima rentabilidade)</SelectItem>
              <SelectItem value="Nao_sei">Não sei definir ainda</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </motion.div>

      {/* Section 2: Maior Dificuldade */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="rounded-2xl border border-slate-700/50 bg-slate-800/30 p-6 space-y-4"
      >
        <div className="space-y-3">
          <Label className="text-base font-medium text-slate-200">Qual sua maior dificuldade hoje?</Label>
          <div className="flex flex-wrap gap-2 pt-2">
            {DIFICULDADES_OPTIONS.map(opt => (
              <button
                key={opt}
                onClick={() => toggleChip('maior_dificuldade', opt)}
                className={cn(
                  "px-4 py-2 rounded-xl border transition-all font-semibold text-sm",
                  maiorDificuldade.includes(opt)
                    ? "bg-cyan-500/20 text-white border-cyan-400 shadow-[0_0_10px_rgba(6,182,212,0.2)]"
                    : "bg-slate-900/40 text-slate-200 border-slate-700 hover:border-slate-500"
                )}
              >
                {opt}
              </button>
            ))}
          </div>
          <Textarea 
            placeholder="Outra dificuldade (opcional)..." 
            value={perfil.maior_dificuldade_outro || ''}
            onChange={(e) => updateFormData('perfil', 'maior_dificuldade_outro', e.target.value)}
            className="w-full px-4 py-3 bg-slate-800/50 border border-slate-700/50 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 mt-3 min-h-[100px]"
          />
        </div>
      </motion.div>

      {/* Section 3: Experiência */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="rounded-2xl border border-slate-700/50 bg-slate-800/30 p-6 space-y-4"
      >
        <div className="space-y-3">
          <Label className="text-base font-medium text-slate-200">Qual seu nível de experiência?</Label>
          <Select 
            value={perfil.nivel_experiencia || ''} 
            onValueChange={(val) => updateFormData('perfil', 'nivel_experiencia', val)}
          >
            <SelectTrigger className="w-full px-4 py-3 bg-slate-800/50 border border-slate-700/50 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 h-auto">
              <SelectValue placeholder="Selecione seu nível" />
            </SelectTrigger>
            <SelectContent className="bg-slate-900 border-slate-700 text-slate-200">
              <SelectItem value="Iniciante">Iniciante (Nunca investi ou apenas Poupança)</SelectItem>
              <SelectItem value="Intermediario">Intermediário (Já conheço Renda Fixa/FIIs)</SelectItem>
              <SelectItem value="Avancado">Avançado (Opero Ações, Derivativos, Exterior)</SelectItem>
              <SelectItem value="Profissional">Profissional do Mercado</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </motion.div>

      {/* Section 4: Objetivos */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="rounded-2xl border border-slate-700/50 bg-slate-800/30 p-6 space-y-4"
      >
        <div className="space-y-3">
          <Label className="text-base font-medium text-slate-200">Quais seus principais objetivos?</Label>
          <div className="flex flex-wrap gap-2 pt-2">
            {OBJETIVOS_OPTIONS.map(opt => (
              <button
                key={opt}
                onClick={() => toggleChip('objetivos', opt)}
                className={cn(
                  "px-4 py-2 rounded-xl border transition-all font-semibold text-sm",
                  objetivos.includes(opt)
                    ? "bg-cyan-500/20 text-white border-cyan-400 shadow-[0_0_10px_rgba(6,182,212,0.2)]"
                    : "bg-slate-900/40 text-slate-200 border-slate-700 hover:border-slate-500"
                )}
              >
                {opt}
              </button>
            ))}
          </div>
          <Textarea 
            placeholder="Descreva outro objetivo importante..." 
            value={perfil.objetivos_outro || ''}
            onChange={(e) => updateFormData('perfil', 'objetivos_outro', e.target.value)}
            className="w-full px-4 py-3 bg-slate-800/50 border border-slate-700/50 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 mt-3 min-h-[100px]"
          />
        </div>
      </motion.div>

      {/* Actions Footer */}
      <div className="flex items-center justify-end pt-6 border-t border-slate-800 mt-8">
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
