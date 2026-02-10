
import React, { useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Plus, Trash2, CreditCard, AlertCircle } from 'lucide-react';
import { formatBRL } from '@/utils/currency';
import { CATEGORIAS_GASTOS } from '@/utils/financasConstants';
import { calcularTotalPorCategoria } from '@/utils/financasUtils';
import { cn } from '@/lib/utils';
import PremiumInput from './PremiumInput';

const ExpenseItem = ({ icon: Icon, label, value, onChange }) => (
  <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-950/30 border border-white/5 hover:border-rose-500/30 hover:bg-rose-500/5 transition-all group">
    <div className="w-full">
       <PremiumInput 
         label={label}
         value={value ? (value * 100).toFixed(0).replace(/(\d)(?=(\d{3})+(?!\d))/g, '$1.') : ''} // basic format for display
         onChange={(e) => onChange(e.target.value)}
         icon={Icon}
         prefix="R$"
         placeholder="0,00"
         themeColor="rose"
         impactPreview={`-${formatBRL(value || 0)}`}
       />
    </div>
  </div>
);

const CustomExpenseItem = ({ label, value, onChange, onDelete }) => (
  <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-950/30 border border-dashed border-rose-500/20 hover:border-rose-500/40 hover:bg-rose-500/5 transition-all group">
    <div className="flex-1">
       <PremiumInput 
         label={label}
         value={value ? (value * 100).toFixed(0).replace(/(\d)(?=(\d{3})+(?!\d))/g, '$1.') : ''}
         onChange={(e) => onChange(e.target.value)}
         icon={Plus}
         prefix="R$"
         placeholder="0,00"
         themeColor="rose"
       />
    </div>
    <Button 
      variant="ghost" 
      size="icon" 
      className="h-10 w-10 text-rose-400 hover:text-white hover:bg-rose-600 rounded-xl transition-all" 
      onClick={onDelete}
    >
        <Trash2 className="w-5 h-5" />
    </Button>
  </div>
);

export default function GastosPanel({ 
    dados, 
    onChange, 
    onTotalChange, 
    onAdicionarGasto, 
    isExpanded = false 
}) {
  
  const handleChange = (categoriaId, field, value) => {
    const stringValue = String(value || '');
    const numValue = Number(stringValue.replace(/\D/g, '')) / 100;
    onChange({ 
      ...dados, 
      [categoriaId]: { 
        ...dados[categoriaId], 
        [field]: numValue 
      } 
    });
  };

  const handleCustomChange = (categoriaId, index, value) => {
    const stringValue = String(value || '');
    const numValue = Number(stringValue.replace(/\D/g, '')) / 100;
    const customKey = `${categoriaId}_customizados`;
    const newCustom = [...(dados[customKey] || [])];
    newCustom[index].valor = numValue;
    onChange({ ...dados, [customKey]: newCustom });
  };

  const handleDeleteCustom = (categoriaId, index) => {
    const customKey = `${categoriaId}_customizados`;
    const newCustom = [...(dados[customKey] || [])];
    newCustom.splice(index, 1);
    onChange({ ...dados, [customKey]: newCustom });
  };

  const totalGeral = Object.keys(CATEGORIAS_GASTOS).reduce((acc, catId) => {
    return acc + calcularTotalPorCategoria(dados, catId);
  }, 0);

  useEffect(() => {
    if (onTotalChange) {
      onTotalChange(totalGeral);
    }
  }, [totalGeral, onTotalChange]);

  const getTabLabel = (nome, id) => {
    if (isExpanded) return id === 'urgencia' ? 'Urgências' : nome.split(' ')[1];
    if (id === 'urgencia') return 'Urg';
    if (nome.includes('Fixos')) return 'Fix';
    if (nome.includes('Variáveis')) return 'Var';
    if (nome.includes('Financeiros')) return 'Fin';
    return nome.substring(0, 3);
  };

  return (
    <Card className={cn(
      "h-full bg-slate-900/50 backdrop-blur-md border border-white/10 shadow-lg transition-all duration-300 group ring-1 ring-white/5 relative overflow-hidden",
      "hover:bg-slate-900/60 hover:border-rose-500/40 hover:-translate-y-1 hover:shadow-2xl hover:shadow-rose-500/10"
    )}>
      
      {/* Decorative Top Line */}
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-rose-500 to-orange-400 opacity-80" />

      <CardHeader className="pb-4 pt-6">
        <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
                <div className="p-2 bg-rose-500/10 rounded-lg border border-rose-500/20 text-rose-400 group-hover:animate-pulse">
                    <CreditCard className="w-5 h-5" />
                </div>
                <div>
                    <CardTitle className="text-lg font-bold text-white tracking-wide group-hover:text-rose-300 transition-colors">DESPESAS</CardTitle>
                    <p className="text-[10px] text-rose-400/80 font-mono uppercase tracking-widest mt-0.5">Saídas Financeiras</p>
                </div>
            </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {/* Total Display */}
        <div className="bg-gradient-to-br from-rose-900/40 to-slate-900 border border-rose-500/20 p-5 rounded-xl relative overflow-hidden group/total transition-all duration-300 hover:border-rose-500/50">
          <div className="absolute right-0 top-0 p-4 opacity-5 group-hover/total:opacity-10 transition-opacity">
            <CreditCard className="w-20 h-20 text-rose-400 group-hover/total:rotate-12 transition-transform duration-500" />
          </div>
          
          <p className="text-xs text-rose-200/60 uppercase tracking-widest font-bold mb-1">Total Despesas</p>
          <div className="flex items-baseline gap-1 group-hover/total:scale-105 transition-transform duration-300 origin-left">
             <span className="text-rose-500 font-medium text-lg">R$</span>
             <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight drop-shadow-lg">
                {formatBRL(totalGeral).replace('R$', '').trim()}
             </h2>
          </div>
        </div>

        <Tabs defaultValue="fixos" className="w-full">
          <TabsList className="grid w-full grid-cols-4 bg-slate-950/50 p-1 gap-1 h-9 mb-4 border border-white/5 rounded-lg">
            {Object.entries(CATEGORIAS_GASTOS).map(([catId, catData]) => (
              <TabsTrigger 
                key={catId}
                value={catId} 
                className={cn(
                  "text-[10px] uppercase font-bold tracking-wider data-[state=active]:bg-rose-500/20 data-[state=active]:text-rose-300 data-[state=active]:border-rose-500/30 border border-transparent transition-all rounded-md h-7"
                )}
              >
                {getTabLabel(catData.nome, catId)}
              </TabsTrigger>
            ))}
          </TabsList>
          
          <div className="min-h-[200px] max-h-[300px] overflow-y-auto pr-2 custom-scrollbar space-y-2">
            {Object.entries(CATEGORIAS_GASTOS).map(([catId, catData]) => (
              <TabsContent key={catId} value={catId} className="space-y-2 mt-0 animate-in fade-in slide-in-from-right-2 duration-300">
                {Object.entries(catData.subcategorias).map(([subId, subData]) => (
                  <ExpenseItem 
                    key={subId}
                    icon={subData.icon} 
                    label={subData.label} 
                    value={dados[catId]?.[subId]} 
                    onChange={(v) => handleChange(catId, subId, v)}
                  />
                ))}
                
                {dados[`${catId}_customizados`]?.map((item, idx) => (
                  <CustomExpenseItem 
                    key={idx}
                    label={item.nome || `Gasto Extra ${idx+1}`}
                    value={item.valor}
                    onChange={(v) => handleCustomChange(catId, idx, v)}
                    onDelete={() => handleDeleteCustom(catId, idx)}
                  />
                ))}

                <Button 
                    variant="outline" 
                    size="sm"
                    className="w-full mt-4 border-dashed border-rose-500/30 text-rose-400 hover:bg-rose-500/10 hover:text-rose-300 hover:border-rose-500/50 font-bold tracking-wide uppercase text-[10px] h-9"
                    onClick={() => onAdicionarGasto(catId)}
                >
                  <Plus className="w-3 h-3 mr-2" /> Adicionar em {getTabLabel(catData.nome, catId)}
                </Button>

                <div className="p-3 mt-4 bg-rose-500/5 rounded-lg border border-rose-500/10 flex justify-between items-center text-sm font-bold text-rose-300">
                    <span className="uppercase text-[10px] tracking-wider opacity-80">Subtotal</span>
                    <span>{formatBRL(calcularTotalPorCategoria(dados, catId))}</span>
                </div>
              </TabsContent>
            ))}
          </div>
        </Tabs>

        <div className="bg-slate-950/30 p-3 rounded-lg border border-white/5 flex gap-3 items-start">
           <AlertCircle className="w-4 h-4 text-rose-500 mt-0.5 shrink-0" />
           <p className="text-[11px] text-slate-400 leading-relaxed">
             Mantenha seus gastos atualizados. Pequenos vazamentos afundam grandes navios.
           </p>
        </div>

      </CardContent>
    </Card>
  );
}
