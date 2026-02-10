import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Plus, Trash2, TrendingUp, HelpCircle, CheckCircle, AlertCircle, Loader2, ArrowRight } from 'lucide-react';
import { formatCurrencyInput } from '@/utils/currency';
import { formatCurrency } from '@/utils/format';
import { CATEGORIAS_RECEITAS } from '@/utils/financasConstants';
import { calcularTotalPorCategoria } from '@/utils/financasUtils';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import { useDiagnosticoReceitas } from '@/hooks/useDiagnosticoReceitas';
import { useReceitasComplementares } from '@/hooks/useReceitasComplementares';
import { useNavigate } from 'react-router-dom';
import FormReceitaComplementar from './FormReceitaComplementar';
import ListaReceitasComplementares from './ListaReceitasComplementares';
import StatusJornadas from './StatusJornadas';

const IncomeItem = ({ icon: Icon, label, value, onChange, colorClass, bgClass, isFutureCategory, id, readOnly = false }) => (
  <div className="flex items-center gap-3 p-2 rounded-lg hover:bg-emerald-50/50 transition-colors group">
    <div className={`p-2 ${bgClass} ${colorClass} rounded-full group-hover:scale-110 transition-transform shadow-sm`}>
      <Icon className="w-4 h-4" />
    </div>
    <div className="flex-1">
      <div className="flex items-center gap-1 mb-1">
        <p className={`text-xs font-bold ${isFutureCategory ? 'text-emerald-600' : colorClass} uppercase tracking-wide`}>{label}</p>
        {!readOnly && (
          <TooltipProvider>
             <Tooltip>
               <TooltipTrigger>
                  <HelpCircle className="w-3 h-3 text-slate-300 hover:text-slate-500" />
               </TooltipTrigger>
               <TooltipContent>
                 <p className="text-xs">Informe o valor mensal para {label}</p>
               </TooltipContent>
             </Tooltip>
          </TooltipProvider>
        )}
      </div>
      <Input
        value={readOnly ? formatCurrency(value) : formatCurrencyInput(value || 0)}
        onChange={(e) => !readOnly && onChange(e.target.value)}
        readOnly={readOnly}
        className={`h-9 text-sm font-bold ${isFutureCategory ? 'text-emerald-800 border-emerald-200 focus:ring-emerald-500' : `${colorClass} border-emerald-200 focus:ring-emerald-500`} ${readOnly ? 'bg-slate-50 text-slate-600' : 'bg-white/70 hover:bg-white'} transition-all shadow-sm`}
        placeholder="R$ 0,00"
      />
    </div>
  </div>
);

const CustomIncomeItem = ({ label, value, onChange, onDelete, colorClass, bgClass, isFutureCategory }) => (
  <div className={`flex items-center gap-3 p-2 rounded-lg hover:bg-emerald-50/50 transition-colors group border border-dashed ${bgClass}`}>
    <div className={`p-2 bg-white ${isFutureCategory ? 'text-emerald-600' : colorClass} rounded-full border border-emerald-100`}>
      <Plus className="w-4 h-4" />
    </div>
    <div className="flex-1">
      <p className={`text-xs font-bold ${isFutureCategory ? 'text-emerald-600' : colorClass} uppercase tracking-wide mb-1`}>{label}</p>
      <Input
        value={formatCurrencyInput(value || 0)}
        onChange={(e) => onChange(e.target.value)}
        className={`h-9 text-sm font-bold ${isFutureCategory ? 'text-emerald-800 border-emerald-200 focus:ring-emerald-500' : 'text-emerald-700 border-emerald-200 focus:ring-emerald-500'} bg-white`}
      />
    </div>
    <Button variant="ghost" size="icon" className="h-8 w-8 text-rose-400 hover:text-rose-600 hover:bg-rose-50" onClick={onDelete}>
        <Trash2 className="w-4 h-4" />
    </Button>
  </div>
);

const DiagnosisItem = ({ label, value }) => (
  <div className="flex justify-between items-center p-3 bg-white rounded-lg border border-emerald-100 shadow-sm">
    <span className="text-sm text-slate-600 font-medium">{label}</span>
    <span className="text-sm font-bold text-emerald-700">{formatCurrency(value)}</span>
  </div>
);

export default function ReceitasPanel({ dados, onChange, onAdicionarReceita, isExpanded = false }) {
  const navigate = useNavigate();
  const { receitas: receitasDiagnostico, synced, loading: loadingDiagnostico, totals: totalsDiagnostico, dataFonte } = useDiagnosticoReceitas();
  
  // Hook for Complementary Income (now with Realtime and Edit support)
  const { 
    receitas: receitasComplementares, 
    loading: loadingComplementares, 
    total: totalComplementares,
    addReceita: addReceitaComplementar,
    updateReceita: updateReceitaComplementar,
    deleteReceita: deleteReceitaComplementar
  } = useReceitasComplementares();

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
    const customKey = `${categoriaId}_customizadas`;
    const newCustom = [...(dados[customKey] || [])];
    newCustom[index].valor = numValue;
    onChange({ ...dados, [customKey]: newCustom });
  };

  const handleDeleteCustom = (categoriaId, index) => {
    const customKey = `${categoriaId}_customizadas`;
    const newCustom = [...(dados[customKey] || [])];
    newCustom.splice(index, 1);
    onChange({ ...dados, [customKey]: newCustom });
  };

  // Calculate totals
  const totalManuais = Object.keys(CATEGORIAS_RECEITAS).reduce((acc, catId) => {
    return acc + calcularTotalPorCategoria(dados, catId);
  }, 0);

  const totalDiagnostico = synced ? (totalsDiagnostico?.total_geral || 0) : 0;
  
  // Final total includes Diagnosis (if synced), Manual entries AND Complementary entries
  const finalTotal = totalDiagnostico + totalManuais + totalComplementares;

  // Helper function to get tab label based on expansion state
  const getTabLabel = (nome) => {
    if (isExpanded) return nome;
    
    // Abbreviations mapping
    if (nome.includes('Fixas')) return 'Fix';
    if (nome.includes('Variáveis')) return 'Var';
    if (nome.includes('Extraordinária')) return 'Ext';
    if (nome.includes('Futura')) return 'Fut';
    return nome.substring(0, 3);
  };

  return (
    <Card className="h-full border-t-4 border-t-emerald-500 bg-gradient-to-b from-emerald-50/20 to-white shadow-md hover:shadow-lg transition-shadow">
      <CardHeader className="pb-3 border-b border-emerald-100/50">
        <CardTitle className="text-lg font-black text-emerald-800 flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-emerald-600" /> RECEITAS
        </CardTitle>
        <p className="text-xs text-emerald-600 font-semibold uppercase tracking-wider">Fontes de Renda</p>
      </CardHeader>
      
      <CardContent className="space-y-4 pt-4">
        <div className="bg-emerald-600 text-white p-5 rounded-2xl shadow-lg shadow-emerald-200 text-center transform transition-all hover:scale-[1.02] relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <TrendingUp className="w-16 h-16" />
          </div>
          <p className="text-xs opacity-90 uppercase tracking-widest font-bold mb-1">Total Receitas</p>
          <h2 className="text-3xl font-black tracking-tight">{formatCurrency(finalTotal)}</h2>
        </div>

        <Tabs defaultValue="diagnostico" className="w-full">
          <TabsList className="flex flex-wrap w-full bg-emerald-100/50 p-1 gap-1 h-auto">
            {/* Diagnostico Tab */}
            <TabsTrigger 
              value="diagnostico" 
              className={cn(
                "flex-1 data-[state=active]:bg-white data-[state=active]:text-emerald-700 data-[state=active]:shadow-sm font-bold flex items-center justify-center gap-1",
                isExpanded ? "text-sm h-12 px-3" : "text-xs h-10 px-2"
              )}
            >
              {synced ? <CheckCircle className="w-3 h-3 text-emerald-600" /> : <CheckCircle className="w-3 h-3 text-slate-400" />}
              {isExpanded ? "Diagnóstico" : "Diag"}
            </TabsTrigger>

            {/* Existing Categories Tabs */}
            {Object.entries(CATEGORIAS_RECEITAS).map(([catId, catData]) => (
              <TabsTrigger 
                key={catId}
                value={catId} 
                className={cn(
                  `flex-1 data-[state=active]:bg-white data-[state=active]:text-${catData.cor} data-[state=active]:shadow-sm font-bold`,
                  isExpanded ? "text-sm h-12 px-3" : "text-xs h-10 px-2"
                )}
              >
                {getTabLabel(catData.nome.split(' ')[1] || catData.nome)}
              </TabsTrigger>
            ))}

            {/* Complemento Tab */}
            <TabsTrigger 
              value="complemento" 
              className={cn(
                "flex-1 data-[state=active]:bg-white data-[state=active]:text-blue-600 data-[state=active]:shadow-sm font-bold",
                isExpanded ? "text-sm h-12 px-3" : "text-xs h-10 px-2"
              )}
            >
              ➕
            </TabsTrigger>
          </TabsList>
          
          <div className="max-h-[400px] overflow-y-auto pr-2 custom-scrollbar mt-2">
            {/* Diagnóstico Content */}
            <TabsContent value="diagnostico" className="space-y-3 mt-0">
              {loadingDiagnostico ? (
                <div className="flex flex-col items-center justify-center py-8 text-emerald-600">
                  <Loader2 className="w-8 h-8 animate-spin mb-2" />
                  <p className="text-sm">Carregando diagnóstico...</p>
                </div>
              ) : !synced ? (
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-6 text-center">
                  <AlertCircle className="w-10 h-10 text-slate-400 mx-auto mb-3" />
                  <h3 className="text-emerald-900 font-bold mb-1">Diagnóstico não encontrado</h3>
                  <p className="text-sm text-slate-500 mb-4">Complete a etapa "Entendendo Você" para sincronizar seus dados automaticamente.</p>
                  <Button 
                    variant="outline" 
                    className="border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                    onClick={() => navigate('/jornada/entendendo-voce')}
                  >
                    Ir para Entendendo Você <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between bg-emerald-50 px-3 py-2 rounded-md border border-emerald-100">
                    <span className="text-xs font-semibold text-emerald-700 flex items-center gap-1">
                      <CheckCircle className="w-3 h-3" /> Sincronizado
                    </span>
                    <span className="text-[10px] text-emerald-600 opacity-70">
                      Atualizado em: {new Date(dataFonte).toLocaleDateString()}
                    </span>
                  </div>

                  <div className="space-y-2">
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider pl-1">Renda Principal</p>
                    <DiagnosisItem label="Renda Mensal Líquida" value={receitasDiagnostico.renda_mensal_liquida} />
                    
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider pl-1 mt-4">Outras Fontes</p>
                    <DiagnosisItem label="Bônus (média mensal)" value={receitasDiagnostico.bonus_mensal} />
                    <DiagnosisItem label="PLR (média mensal)" value={receitasDiagnostico.plr_mensal} />
                    <DiagnosisItem label="Aluguel" value={receitasDiagnostico.aluguel_mensal} />
                    <DiagnosisItem label="Investimentos" value={receitasDiagnostico.investimentos_mensal} />
                    
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider pl-1 mt-4">Renda Familiar</p>
                    <DiagnosisItem label="Renda Cônjuge" value={receitasDiagnostico.renda_conjuge} />
                    <DiagnosisItem label="Outras Rendas Cônjuge" value={receitasDiagnostico.outras_rendas_conjuge} />
                  </div>

                  <div className="mt-4 p-4 bg-emerald-100 border border-emerald-200 rounded-lg flex justify-between items-center">
                    <span className="text-sm font-bold text-emerald-800 uppercase">TOTAL (Diagnóstico)</span>
                    <span className="text-lg font-black text-emerald-800">{formatCurrency(totalDiagnostico)}</span>
                  </div>
                  
                  {/* Status Jornadas Section */}
                  <div className="mt-6">
                    <StatusJornadas />
                  </div>
                </>
              )}
            </TabsContent>

            {/* Existing Categories Content */}
            {Object.entries(CATEGORIAS_RECEITAS).map(([catId, catData]) => {
              const isFutureCategory = catId === 'futuras';
              return (
              <TabsContent key={catId} value={catId} className="space-y-2 mt-0">
                {Object.entries(catData.subcategorias).map(([subId, subData]) => (
                  <IncomeItem 
                    key={subId}
                    id={subId}
                    icon={subData.icon} 
                    label={subData.label} 
                    value={dados[catId]?.[subId]} 
                    onChange={(v) => handleChange(catId, subId, v)}
                    colorClass={`text-${catData.cor}`}
                    bgClass={`bg-${catData.corBg}`}
                    isFutureCategory={isFutureCategory}
                  />
                ))}
                
                {dados[`${catId}_customizadas`]?.map((item, idx) => (
                  <CustomIncomeItem 
                    key={idx}
                    label={item.nome || `Receita Extra ${idx+1}`}
                    value={item.valor}
                    onChange={(v) => handleCustomChange(catId, idx, v)}
                    onDelete={() => handleDeleteCustom(catId, idx)}
                    colorClass={`text-${catData.cor}`}
                    bgClass={`border-${catData.cor}-200 bg-${catData.corBg}/30`}
                    isFutureCategory={isFutureCategory}
                  />
                ))}

                <div className={`p-3 mt-2 ${isFutureCategory ? 'bg-emerald-100' : `bg-${catData.corBg}`} rounded-lg border ${isFutureCategory ? 'border-emerald-200' : `border-${catData.cor}-200`} flex justify-between items-center text-sm font-bold ${isFutureCategory ? 'text-emerald-700' : `text-${catData.cor}`}`}>
                    <span>Total</span>
                    <span>{formatCurrency(calcularTotalPorCategoria(dados, catId))}</span>
                </div>
              </TabsContent>
            );})}

            {/* Complemento Content */}
            <TabsContent value="complemento" className="space-y-4 mt-0">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                 <h4 className="text-blue-800 font-bold mb-2 flex items-center gap-2">
                    <Plus className="w-4 h-4" /> Adicionar Receitas Extras
                 </h4>
                 <p className="text-xs text-blue-600 mb-0">Use esta área para adicionar rendas que não foram contempladas no diagnóstico inicial e que devem compor seu planejamento mensal.</p>
              </div>

              {synced && totalDiagnostico > 0 && (
                <div className="flex justify-between items-center p-3 bg-blue-100/50 border border-blue-200 rounded-lg">
                    <span className="text-sm text-blue-800 font-semibold">Base do diagnóstico</span>
                    <span className="text-sm font-bold text-blue-900">{formatCurrency(totalDiagnostico)}</span>
                </div>
              )}

              <FormReceitaComplementar onAdd={addReceitaComplementar} />
              
              <ListaReceitasComplementares 
                receitas={receitasComplementares} 
                loading={loadingComplementares} 
                onDelete={deleteReceitaComplementar}
                onUpdate={updateReceitaComplementar}
                total={totalComplementares}
              />

              <div className="mt-4 p-4 bg-amber-50 border border-amber-200 rounded-lg flex justify-between items-center">
                <div>
                   <span className="text-sm font-bold text-amber-800 uppercase block">TOTAL GERAL</span>
                   <span className="text-xs text-amber-600 font-medium">(Diagnóstico + Complementar)</span>
                </div>
                <span className="text-lg font-black text-amber-800">{formatCurrency(totalDiagnostico + totalComplementares)}</span>
              </div>
            </TabsContent>
          </div>
        </Tabs>
      </CardContent>
    </Card>
  );
}