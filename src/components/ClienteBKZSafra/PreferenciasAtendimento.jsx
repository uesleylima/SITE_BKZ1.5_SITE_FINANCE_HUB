import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ChevronDown, Pencil, Save, CheckCircle, Loader2 } from 'lucide-react';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { supabase } from '@/lib/customSupabaseClient';
import { useToast } from '@/components/ui/use-toast';
import { cn } from '@/lib/utils';

export default function PreferenciasAtendimento() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    periodicidade: 'mensal',
    frequencia_revisao: '3_meses',
    canais: {
      telefone: false,
      whatsapp: true,
      email: true,
      sms: false,
      presencial: false,
      video: true
    },
    dados_contato: {
      telefone: '',
      whatsapp: '',
      email: '',
      endereco: ''
    },
    notificacao: {
      pessoalmente: false,
      whatsapp: true,
      email: true,
      telefone: false,
      nao_quero: false
    },
    horario: 'tarde',
    observacoes: ''
  });

  useEffect(() => {
    if (user) fetchPreferences();
  }, [user]);

  const fetchPreferences = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('preferencias_atendimento')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (data) {
        setFormData({
          periodicidade: data.periodicidade_reunioes || 'mensal',
          frequencia_revisao: data.frequencia_revisao || '3_meses',
          canais: data.canais_contato || formData.canais,
          dados_contato: data.dados_contato || formData.dados_contato,
          notificacao: data.notificacao_oportunidades || formData.notificacao,
          horario: data.horario_preferido || 'tarde',
          observacoes: data.observacoes || ''
        });
      }
    } catch (error) {
      console.error('Erro ao carregar preferências:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const payload = {
        user_id: user.id,
        periodicidade_reunioes: formData.periodicidade,
        frequencia_revisao: formData.frequencia_revisao,
        canais_contato: formData.canais,
        dados_contato: formData.dados_contato,
        notificacao_oportunidades: formData.notificacao,
        horario_preferido: formData.horario,
        observacoes: formData.observacoes,
        updated_at: new Date()
      };

      const { error } = await supabase
        .from('preferencias_atendimento')
        .upsert(payload, { onConflict: 'user_id' });

      if (error) throw error;

      toast({
        title: "Preferências Atualizadas",
        description: "Seu assessor foi notificado das alterações.",
        className: "bg-green-600 text-white border-none"
      });
      setIsOpen(false);
    } catch (error) {
      toast({
        title: "Erro ao salvar",
        description: "Tente novamente mais tarde.",
        variant: "destructive"
      });
    } finally {
      setSaving(false);
    }
  };

  const updateChannel = (key, val) => setFormData(prev => ({ ...prev, canais: { ...prev.canais, [key]: val } }));
  const updateNotification = (key, val) => setFormData(prev => ({ ...prev, notificacao: { ...prev.notificacao, [key]: val } }));
  const updateContact = (key, val) => setFormData(prev => ({ ...prev, dados_contato: { ...prev.dados_contato, [key]: val } }));

  return (
    <div className="w-full">
      {/* Mega Button Header */}
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "w-full bg-[#0B2859] text-white p-6 rounded-xl shadow-lg transition-all duration-300 flex items-center justify-between group hover:bg-[#0f3460]",
          isOpen ? "rounded-b-none" : ""
        )}
      >
        <div className="flex items-center gap-4">
           <div className="p-3 bg-white/10 rounded-full backdrop-blur-sm group-hover:bg-white/20 transition-colors">
              <Pencil className="w-6 h-6 text-[#C5A059]" />
           </div>
           <div className="text-left">
              <h2 className="text-lg font-bold leading-tight">ATENDIMENTO PRIME</h2>
              <p className="text-xs text-slate-300 font-medium opacity-80 mt-0.5">Customize sua experiência e preferências de contato</p>
           </div>
        </div>
        <ChevronDown className={cn("w-6 h-6 transition-transform duration-300 text-slate-300", isOpen ? "rotate-180" : "")} />
      </button>

      {/* Collapsible Content */}
      <div className={cn(
        "bg-white border-x border-b border-slate-200 rounded-b-xl overflow-hidden transition-all duration-500 ease-in-out shadow-sm",
        isOpen ? "max-h-[2000px] opacity-100 p-6" : "max-h-0 opacity-0 p-0 border-none"
      )}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
           
           {/* Section 1: Periodicidade */}
           <div className="space-y-3">
              <Label className="text-xs font-bold text-[#0B2859] uppercase">Periodicidade de Reuniões</Label>
              <Select value={formData.periodicidade} onValueChange={(v) => setFormData({...formData, periodicidade: v})}>
                 <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
                 <SelectContent>
                    <SelectItem value="semanal">Semanal</SelectItem>
                    <SelectItem value="quinzenal">Quinzenal</SelectItem>
                    <SelectItem value="mensal">Mensal</SelectItem>
                    <SelectItem value="trimestral">Trimestral</SelectItem>
                    <SelectItem value="semestral">Semestral</SelectItem>
                    <SelectItem value="necessario">Conforme Necessário</SelectItem>
                 </SelectContent>
              </Select>
           </div>

           {/* Section 2: Frequência Revisão */}
           <div className="space-y-3">
              <Label className="text-xs font-bold text-[#0B2859] uppercase">Frequência de Revisão</Label>
              <Select value={formData.frequencia_revisao} onValueChange={(v) => setFormData({...formData, frequencia_revisao: v})}>
                 <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
                 <SelectContent>
                    <SelectItem value="1_mes">A cada mês</SelectItem>
                    <SelectItem value="3_meses">A cada 3 meses</SelectItem>
                    <SelectItem value="6_meses">A cada 6 meses</SelectItem>
                    <SelectItem value="anual">Anualmente</SelectItem>
                 </SelectContent>
              </Select>
           </div>

           {/* Section 3: Canais Preferidos */}
           <div className="space-y-3">
              <Label className="text-xs font-bold text-[#0B2859] uppercase">Canais de Contato Preferidos</Label>
              <div className="grid grid-cols-2 gap-2">
                 {Object.entries(formData.canais).map(([key, val]) => (
                    <div key={key} className="flex items-center space-x-2">
                       <Checkbox id={`canal-${key}`} checked={val} onCheckedChange={(c) => updateChannel(key, c)} />
                       <Label htmlFor={`canal-${key}`} className="capitalize cursor-pointer text-sm text-slate-600">
                          {key === 'video' ? 'Videoconferência' : key}
                       </Label>
                    </div>
                 ))}
              </div>
           </div>

           {/* Section 4: Campos Contato */}
           <div className="space-y-3">
              <Label className="text-xs font-bold text-[#0B2859] uppercase">Dados para Contato</Label>
              <div className="space-y-2">
                 <Input placeholder="Telefone Preferencial" value={formData.dados_contato.telefone} onChange={e => updateContact('telefone', e.target.value)} />
                 <Input placeholder="WhatsApp Principal" value={formData.dados_contato.whatsapp} onChange={e => updateContact('whatsapp', e.target.value)} />
                 <Input placeholder="E-mail Principal" value={formData.dados_contato.email} onChange={e => updateContact('email', e.target.value)} />
              </div>
           </div>

           {/* Section 5: Notificações */}
           <div className="space-y-3">
              <Label className="text-xs font-bold text-[#0B2859] uppercase">Notificação de Oportunidades</Label>
              <div className="grid grid-cols-2 gap-2">
                 {Object.entries(formData.notificacao).map(([key, val]) => (
                    <div key={key} className="flex items-center space-x-2">
                       <Checkbox id={`notif-${key}`} checked={val} onCheckedChange={(c) => updateNotification(key, c)} />
                       <Label htmlFor={`notif-${key}`} className="capitalize cursor-pointer text-sm text-slate-600">
                          {key.replace('_', ' ')}
                       </Label>
                    </div>
                 ))}
              </div>
           </div>

           {/* Section 6: Horário */}
           <div className="space-y-3">
              <Label className="text-xs font-bold text-[#0B2859] uppercase">Horário Preferido</Label>
              <RadioGroup value={formData.horario} onValueChange={(v) => setFormData({...formData, horario: v})} className="grid grid-cols-2 gap-2">
                 <div className="flex items-center space-x-2"><RadioGroupItem value="manha" id="h-manha" /><Label htmlFor="h-manha">Manhã (08-12)</Label></div>
                 <div className="flex items-center space-x-2"><RadioGroupItem value="tarde" id="h-tarde" /><Label htmlFor="h-tarde">Tarde (12-18)</Label></div>
                 <div className="flex items-center space-x-2"><RadioGroupItem value="noite" id="h-noite" /><Label htmlFor="h-noite">Noite (18-21)</Label></div>
                 <div className="flex items-center space-x-2"><RadioGroupItem value="flexivel" id="h-flex" /><Label htmlFor="h-flex">Flexível</Label></div>
              </RadioGroup>
           </div>
        </div>

        <div className="mt-6 pt-6 border-t border-slate-100">
           <Label className="text-xs font-bold text-[#0B2859] uppercase mb-2 block">Observações Adicionais</Label>
           <Textarea 
             placeholder="Alguma restrição ou preferência específica?"
             value={formData.observacoes}
             onChange={e => setFormData({...formData, observacoes: e.target.value})}
             maxLength={500}
             className="min-h-[80px]"
           />
        </div>

        <div className="mt-6 flex justify-end">
           <Button onClick={handleSave} disabled={saving} className="bg-[#0B2859] hover:bg-[#0f3460] text-white min-w-[150px]">
              {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
              Salvar Preferências
           </Button>
        </div>
      </div>
    </div>
  );
}