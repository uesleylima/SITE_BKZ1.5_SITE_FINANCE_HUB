import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent } from '@/components/ui/card';
import { Loader2, Save, X } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { createOpportunity, updateOpportunity } from '@/utils/adminOportunidades';
import { useAuth } from '@/contexts/SupabaseAuthContext';

const INITIAL_STATE = {
  ticker: '',
  name: '',
  house: '',
  asset_class: '',
  sector: '',
  type: '',
  thesis_category: '',
  thesis: '', // Thesis Summary
  expected_return: 0,
  risk: 0,
  liquidity: 0,
  entry_level: 0,
  target_level: 0,
  stop_loss_level: 0,
  bkz_score: 0,
  is_active: true,
  is_featured: false,
  compatibility_status: 'Compatível'
};

const OportunidadesForm = ({ initialData, onSuccess, onCancel }) => {
  const { toast } = useToast();
  const { user } = useAuth();
  const [formData, setFormData] = useState(initialData || INITIAL_STATE);
  const [loading, setLoading] = useState(false);

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Ensure required DB fields are present even if not in form
      // 'title' and 'type' are NOT NULL in database schema
      const payload = {
          ...formData,
          title: formData.title || formData.name || formData.ticker || 'Nova Oportunidade',
          type: formData.type || formData.asset_class || 'asset',
          updated_at: new Date()
      };
      
      if (!initialData) {
          payload.created_at = new Date();
      }

      let result;
      if (initialData?.id) {
        result = await updateOpportunity(initialData.id, payload);
      } else {
        result = await createOpportunity(payload);
      }

      if (result.error) throw result.error;

      toast({
        title: initialData ? "Oportunidade atualizada!" : "Oportunidade criada!",
        className: "bg-green-600 text-white"
      });
      
      if (onSuccess) onSuccess();
      if (!initialData) setFormData(INITIAL_STATE); // Reset on create

    } catch (error) {
      console.error("Error saving opportunity:", error);
      toast({
        variant: "destructive",
        title: "Erro ao salvar",
        description: error.message || "Verifique os campos obrigatórios"
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Basic Info */}
        <Card>
           <CardContent className="pt-6 space-y-4">
              <h3 className="font-bold text-lg mb-2">Informações Básicas</h3>
              <div className="grid grid-cols-2 gap-4">
                 <div className="space-y-2">
                    <Label>Ticker *</Label>
                    <Input required value={formData.ticker} onChange={e => handleChange('ticker', e.target.value)} placeholder="Ex: VALE3" />
                 </div>
                 <div className="space-y-2">
                    <Label>Nome *</Label>
                    <Input required value={formData.name} onChange={e => handleChange('name', e.target.value)} placeholder="Ex: Vale S.A." />
                 </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                 <div className="space-y-2">
                    <Label>Casa *</Label>
                    <Select value={formData.house} onValueChange={v => handleChange('house', v)}>
                       <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
                       <SelectContent>
                          {['Itaú', 'Bradesco', 'BTG', 'XP', 'Safra', 'Genial', 'C6', 'Nubank', 'Caixa', 'Santander', 'BB'].map(h => (
                             <SelectItem key={h} value={h}>{h}</SelectItem>
                          ))}
                       </SelectContent>
                    </Select>
                 </div>
                 <div className="space-y-2">
                    <Label>Classe *</Label>
                    <Select value={formData.asset_class} onValueChange={v => handleChange('asset_class', v)}>
                       <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
                       <SelectContent>
                          {['Ações', 'FII', 'Renda Fixa', 'ETF', 'Internacional', 'Cripto'].map(a => (
                             <SelectItem key={a} value={a}>{a}</SelectItem>
                          ))}
                       </SelectContent>
                    </Select>
                 </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                 <div className="space-y-2">
                    <Label>Setor</Label>
                    <Input value={formData.sector} onChange={e => handleChange('sector', e.target.value)} />
                 </div>
                 <div className="space-y-2">
                    <Label>Categoria Tese</Label>
                    <Select value={formData.thesis_category} onValueChange={v => handleChange('thesis_category', v)}>
                        <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
                        <SelectContent>
                           {['Valor', 'Crescimento', 'Dividendos', 'Turnaround', 'Proteção'].map(t => (
                              <SelectItem key={t} value={t}>{t}</SelectItem>
                           ))}
                        </SelectContent>
                     </Select>
                 </div>
              </div>
           </CardContent>
        </Card>

        {/* Metrics & Pricing */}
        <Card>
           <CardContent className="pt-6 space-y-4">
              <h3 className="font-bold text-lg mb-2">Métricas & Preço</h3>
              <div className="grid grid-cols-3 gap-4">
                 <div className="space-y-2">
                    <Label>Retorno Esp. (%)</Label>
                    <Input type="number" value={formData.expected_return} onChange={e => handleChange('expected_return', e.target.value)} />
                 </div>
                 <div className="space-y-2">
                    <Label>Risco (0-100)</Label>
                    <Input type="number" value={formData.risk} onChange={e => handleChange('risk', e.target.value)} />
                 </div>
                 <div className="space-y-2">
                    <Label>Score BKZ (0-10)</Label>
                    <Input type="number" value={formData.bkz_score} onChange={e => handleChange('bkz_score', e.target.value)} />
                 </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                 <div className="space-y-2">
                    <Label>Entrada (R$)</Label>
                    <Input type="number" value={formData.entry_level} onChange={e => handleChange('entry_level', e.target.value)} />
                 </div>
                 <div className="space-y-2">
                    <Label>Alvo (R$)</Label>
                    <Input type="number" value={formData.target_level} onChange={e => handleChange('target_level', e.target.value)} />
                 </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                 <div className="space-y-2">
                    <Label>Stop Loss (R$)</Label>
                    <Input type="number" value={formData.stop_loss_level} onChange={e => handleChange('stop_loss_level', e.target.value)} />
                 </div>
                 <div className="space-y-2">
                    <Label>Liquidez (0-100)</Label>
                    <Input type="number" value={formData.liquidity} onChange={e => handleChange('liquidity', e.target.value)} />
                 </div>
              </div>
           </CardContent>
        </Card>
      </div>

      <Card>
         <CardContent className="pt-6 space-y-4">
            <h3 className="font-bold text-lg mb-2">Detalhes da Tese</h3>
            <div className="space-y-2">
               <Label>Resumo da Tese</Label>
               <Textarea 
                  value={formData.thesis} 
                  onChange={e => handleChange('thesis', e.target.value)} 
                  className="min-h-[100px]"
                  placeholder="Descreva os principais pontos da tese de investimento..."
               />
            </div>
         </CardContent>
      </Card>

      <div className="flex items-center gap-6 bg-slate-100 dark:bg-slate-900 p-4 rounded-lg">
         <div className="flex items-center gap-2">
            <Switch id="active" checked={formData.is_active} onCheckedChange={c => handleChange('is_active', c)} />
            <Label htmlFor="active">Ativo</Label>
         </div>
         <div className="flex items-center gap-2">
            <Switch id="featured" checked={formData.is_featured} onCheckedChange={c => handleChange('is_featured', c)} />
            <Label htmlFor="featured">Destaque</Label>
         </div>
      </div>

      <div className="flex justify-end gap-3">
         {onCancel && (
            <Button type="button" variant="outline" onClick={onCancel}>
               <X className="w-4 h-4 mr-2" /> Cancelar
            </Button>
         )}
         <Button type="submit" className="bg-slate-900 text-white" disabled={loading}>
            {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
            {initialData ? "Salvar Alterações" : "Criar Oportunidade"}
         </Button>
      </div>
    </form>
  );
};

export default OportunidadesForm;