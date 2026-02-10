
import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Loader2 } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { safeReplace } from '@/utils/stringUtils';

const ASSET_CONFIG = {
  'instituicoes_financeiras': {
    title: 'Nova Instituição',
    fields: [
      { name: 'tipo', label: 'Tipo', type: 'select', options: ['Banco', 'Corretora', 'Fintech', 'Cooperativa'], required: true },
      { name: 'nome', label: 'Nome da Instituição', type: 'text', placeholder: 'Ex: Itaú, XP, Binance', required: true },
      { name: 'saldo_total', label: 'Saldo em Conta (R$)', type: 'number', required: false }
    ]
  },
  'investimentos_renda_fixa': {
    title: 'Renda Fixa',
    fields: [
      { name: 'tipo', label: 'Produto', type: 'select', options: ['CDI', 'CDB', 'LCI/LCA', 'Tesouro Direto', 'Debêntures'], required: false },
      { name: 'nome_produto', label: 'Descrição/Emissor', type: 'text', placeholder: 'Ex: CDB Banco Master 120%', required: true },
      { name: 'valor_investido', label: 'Valor Investido (R$)', type: 'number', required: true },
      { name: 'valor_atual', label: 'Valor Atual (R$)', type: 'number', required: true },
      { name: 'data_vencimento', label: 'Vencimento', type: 'date', required: false }
    ]
  },
  'investimentos_fundos': {
    title: 'Fundo de Investimento',
    fields: [
      { name: 'tipo', label: 'Classe', type: 'select', options: ['Multimercado', 'Ações', 'Renda Fixa', 'Cambial', 'Imobiliário'], required: false },
      { name: 'nome_fundo', label: 'Nome do Fundo', type: 'text', placeholder: 'Ex: Alaska Black FIC FIA', required: true },
      { name: 'valor_atual', label: 'Saldo Atual (R$)', type: 'number', required: true },
    ]
  },
  'investimentos_renda_variavel': {
    title: 'Renda Variável',
    fields: [
      { name: 'tipo', label: 'Tipo', type: 'select', options: ['Ações', 'ETF', 'FII', 'BDR'], required: true },
      { name: 'ativo', label: 'Código (Ticker)', type: 'text', placeholder: 'Ex: PETR4', required: true },
      { name: 'quantidade', label: 'Quantidade', type: 'number', required: true },
      { name: 'preco_medio', label: 'Preço Médio (R$)', type: 'number', required: false },
      { name: 'valor_atual', label: 'Valor Total Atual (R$)', type: 'number', required: true }
    ]
  },
  'investimentos_exterior': {
    title: 'Investimento no Exterior',
    fields: [
      { name: 'tipo', label: 'Tipo', type: 'select', options: ['Stocks', 'ETF', 'REITs', 'Bonds'], required: false },
      { name: 'ativo', label: 'Ticker', type: 'text', placeholder: 'Ex: AAPL, VOO', required: true },
      { name: 'moeda', label: 'Moeda', type: 'select', options: ['USD', 'EUR'], required: true },
      { name: 'valor_atual', label: 'Valor em Moeda Estrangeira', type: 'number', required: true },
      { name: 'valor_atual_brl', label: 'Valor Convertido (R$)', type: 'number', help: 'Estimativa em Reais', required: true }
    ]
  },
  'bens_imoveis': {
    title: 'Bem / Imóvel',
    fields: [
      { name: 'tipo', label: 'Tipo', type: 'select', options: ['Casa', 'Apartamento', 'Terreno', 'Comercial', 'Rural'], required: true },
      { name: 'localizacao', label: 'Localização (Cidade/Bairro)', type: 'text', required: true },
      { name: 'valor_estimado', label: 'Valor de Mercado (R$)', type: 'number', required: true },
      { name: 'quitado', label: 'Está quitado?', type: 'select', options: ['Sim', 'Não'], required: true },
      { name: 'data_aquisicao', label: 'Data Aquisição', type: 'date', required: false }
    ]
  },
  'participacoes_negocio': {
    title: 'Participação em Negócio',
    fields: [
      { name: 'nome_negocio', label: 'Nome da Empresa', type: 'text', required: true },
      { name: 'percentual_participacao', label: 'Sua %', type: 'number', required: true },
      { name: 'valor_atual', label: 'Valuation da sua parte (R$)', type: 'number', required: true }
    ]
  },
  'reserva_emergencia': {
    title: 'Reserva de Emergência',
    fields: [
      { name: 'local_aplicacao', label: 'Onde está guardado?', type: 'text', placeholder: 'Ex: Nubank, Tesouro Selic', required: true },
      { name: 'valor_total', label: 'Valor Total (R$)', type: 'number', required: true },
      { name: 'meses_cobertura', label: 'Cobre quantos meses?', type: 'number', required: false }
    ]
  }
};

export default function AddInvestmentModal({ isOpen, onClose, category, onSave }) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({});

  const config = ASSET_CONFIG[category];

  if (!config) return null;

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const validateForm = () => {
    const missingFields = [];
    config.fields.forEach(field => {
      if (field.required) {
        const val = formData[field.name];
        if (val === undefined || val === null || val === '') {
          missingFields.push(field.label);
        }
      }
    });

    if (missingFields.length > 0) {
      toast({
        variant: "destructive",
        title: "Campos obrigatórios",
        description: `Por favor preencha: ${missingFields.join(', ')}`
      });
      return false;
    }
    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setLoading(true);
    try {
      const processedData = { ...formData };
      
      // Auto-convert 'Sim'/'Não' to boolean if needed
      if (processedData.quitado) {
          processedData.quitado = processedData.quitado === 'Sim';
      }

      // Ensure numeric fields are numbers
      config.fields.forEach(field => {
        if (field.type === 'number' && processedData[field.name]) {
          // Use safeReplace to clean currency strings if they slipped in
          let val = processedData[field.name];
          if (typeof val === 'string') {
             val = safeReplace(val, /[^\d.-]/g, '');
          }
          processedData[field.name] = parseFloat(val);
        }
      });

      await onSave(category, processedData);
      setFormData({});
      onClose();
    } catch (error) {
      console.error(error);
      toast({
        variant: "destructive",
        title: "Erro ao salvar",
        description: "Verifique os dados e tente novamente."
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Adicionar {config.title}</DialogTitle>
        </DialogHeader>
        
        <div className="grid gap-4 py-4">
          {config.fields.map((field) => (
            <div key={field.name} className="grid gap-2">
              <Label htmlFor={field.name}>
                {field.label} {field.required && <span className="text-red-500">*</span>}
              </Label>
              
              {field.type === 'select' ? (
                <Select onValueChange={(val) => handleChange(field.name, val)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione" />
                  </SelectTrigger>
                  <SelectContent>
                    {field.options.map(opt => (
                      <SelectItem key={opt} value={opt}>{opt}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              ) : field.type === 'textarea' ? (
                <Textarea 
                  onChange={(e) => handleChange(field.name, e.target.value)}
                  placeholder={field.placeholder}
                />
              ) : (
                <Input 
                  id={field.name}
                  type={field.type}
                  placeholder={field.placeholder}
                  onChange={(e) => handleChange(field.name, e.target.value)}
                />
              )}
              {field.help && <p className="text-xs text-slate-500">{field.help}</p>}
            </div>
          ))}
          
          <div className="grid gap-2">
            <Label>Observações (Opcional)</Label>
            <Textarea onChange={(e) => handleChange('observacoes', e.target.value)} />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={loading}>Cancelar</Button>
          <Button onClick={handleSubmit} disabled={loading} className="bg-blue-600 hover:bg-blue-700 text-white">
            {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
            Salvar Ativo
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
