
import React from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Trash2, Plus, Briefcase, DollarSign, Wallet, Users, Calculator } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import ToggleButton from '../ToggleButton';
import CurrencyInput from '../CurrencyInput';
import { useCalculosEntendendoVoce } from '@/hooks/useCalculosEntendendoVoce';

export default function UnderstandingYouPhase2({ formData, onUpdate, onAddListItem, onRemoveListItem }) {
  // Safe Accessor
  const safeData = formData || {};
  const outrasFontes = safeData.outras_fontes_renda || { aluguel_imoveis: false, valor_aluguel_mensal: 0, renda_investimentos: false, valor_renda_investimentos_mensal: 0, outras: [] };
  const isMarried = safeData.estado_civil === 'Casado(a)' || safeData.estado_civil === 'União Estável';

  // Calculations Hook
  const {
    calcularRendaMensalComBonusePLR,
    calcularRendaOutrasFontes,
    calcularRendaFamiliarMensal,
    calcularRendaAnualEstimada,
    formatarMoeda
  } = useCalculosEntendendoVoce(safeData);

  const inputClasses = "bg-slate-800 border-slate-600 text-white placeholder:text-slate-400 focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition-all";
  const labelClasses = "text-slate-300 text-xs uppercase tracking-wide font-semibold";

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-500">
      
      {/* Vida Profissional */}
      <Card className="bg-slate-900 border-slate-800 p-6 space-y-6 shadow-sm">
        <div className="flex items-center gap-3 mb-2 border-b border-slate-800 pb-4">
           <div className="p-2 bg-cyan-500/10 rounded-lg">
               <Briefcase className="w-5 h-5 text-cyan-400" />
           </div>
           <div>
               <h3 className="text-lg font-bold text-white">Vida Profissional</h3>
               <p className="text-xs text-slate-400">Detalhes sobre sua carreira atual</p>
           </div>
        </div>

        <div className="space-y-4">
             <div className="space-y-2">
                 <Label className={labelClasses}>Profissão Principal</Label>
                 <Input 
                   value={safeData.profissao_principal || ''}
                   onChange={(e) => onUpdate('profissao_principal', e.target.value)}
                   className={inputClasses}
                   placeholder="Ex: Engenheiro de Software"
                 />
             </div>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                      <Label className={labelClasses}>Tipo de Contratação</Label>
                      <select 
                        value={safeData.tipo_contratacao || ''}
                        onChange={(e) => onUpdate('tipo_contratacao', e.target.value)}
                        className={`w-full h-10 px-3 py-2 rounded-md text-sm outline-none ${inputClasses}`}
                      >
                          <option value="">Selecione...</option>
                          <option value="CLT">CLT (Carteira Assinada)</option>
                          <option value="PJ">PJ (Pessoa Jurídica)</option>
                          <option value="Autonomo">Autônomo</option>
                          <option value="Empresario">Empresário / Sócio</option>
                          <option value="Servidor">Servidor Público</option>
                          <option value="Aposentado">Aposentado</option>
                      </select>
                  </div>
                  <div className="space-y-2">
                      <Label className={labelClasses}>Tempo na Função</Label>
                      <Input 
                        value={safeData.tempo_na_funcao || ''}
                        onChange={(e) => onUpdate('tempo_na_funcao', e.target.value)}
                        placeholder="Ex: 5 anos"
                        className={inputClasses}
                      />
                  </div>
             </div>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                      <Label className={labelClasses}>Estabilidade Percebida</Label>
                      <select 
                        value={safeData.estabilidade_percebida || ''}
                        onChange={(e) => onUpdate('estabilidade_percebida', e.target.value)}
                        className={`w-full h-10 px-3 py-2 rounded-md text-sm outline-none ${inputClasses}`}
                      >
                          <option value="">Selecione...</option>
                          <option value="Alta">Alta</option>
                          <option value="Media">Média</option>
                          <option value="Baixa">Baixa</option>
                      </select>
                  </div>
                  <div className="space-y-2">
                      <Label className={labelClasses}>Empresa Atual</Label>
                      <Input 
                        value={safeData.empresa_atual || ''}
                        onChange={(e) => onUpdate('empresa_atual', e.target.value)}
                        className={inputClasses}
                        placeholder="Nome da empresa"
                      />
                  </div>
             </div>
        </div>
      </Card>

      {/* Renda Principal */}
      <Card className="bg-slate-900 border-slate-800 p-6 space-y-6 shadow-sm">
        <div className="flex items-center gap-3 mb-2 border-b border-slate-800 pb-4">
           <div className="p-2 bg-green-500/10 rounded-lg">
               <DollarSign className="w-5 h-5 text-green-400" />
           </div>
           <div>
               <h3 className="text-lg font-bold text-white">Renda Principal</h3>
               <p className="text-xs text-slate-400">Seus ganhos mensais e anuais</p>
           </div>
        </div>

        <div className="space-y-6">
             <div className="space-y-2">
                 <CurrencyInput 
                   label="Renda Mensal Líquida (Média)"
                   value={safeData.renda_mensal_liquida}
                   onChange={(val) => onUpdate('renda_mensal_liquida', val)}
                   className={inputClasses}
                 />
             </div>

             <div className="grid grid-cols-1 gap-4">
                 <div className="flex items-center justify-between bg-slate-800/30 border border-slate-700/50 p-3 rounded-lg">
                    <Label className="text-slate-200 font-medium">Recebe 13º Salário?</Label>
                    <ToggleButton 
                       value={safeData.recebe_13_salario}
                       onChange={(c) => onUpdate('recebe_13_salario', c)}
                    />
                 </div>

                 <div className="space-y-4">
                     <div className="flex items-center justify-between bg-slate-800/30 border border-slate-700/50 p-3 rounded-lg">
                        <Label className="text-slate-200 font-medium">Bônus / Comissões?</Label>
                        <ToggleButton 
                           value={safeData.bonus_comissoes}
                           onChange={(c) => onUpdate('bonus_comissoes', c)}
                        />
                     </div>
                     {safeData.bonus_comissoes && (
                         <div className="animate-in fade-in slide-in-from-top-2 pl-4 border-l-2 border-slate-700/50">
                             <CurrencyInput
                                label="Valor Bônus (Média Anual)"
                                value={safeData.valor_bonus_anual}
                                onChange={(val) => onUpdate('valor_bonus_anual', val)}
                                className={inputClasses}
                             />
                         </div>
                     )}
                 </div>

                 <div className="space-y-4">
                     <div className="flex items-center justify-between bg-slate-800/30 border border-slate-700/50 p-3 rounded-lg">
                        <Label className="text-slate-200 font-medium">PLR (Part. Lucros)?</Label>
                        <ToggleButton 
                           value={safeData.plr_participacao_lucros}
                           onChange={(c) => onUpdate('plr_participacao_lucros', c)}
                        />
                     </div>
                     {safeData.plr_participacao_lucros && (
                         <div className="animate-in fade-in slide-in-from-top-2 pl-4 border-l-2 border-slate-700/50">
                             <CurrencyInput
                                label="Valor PLR (Média Anual)"
                                value={safeData.valor_plr_anual}
                                onChange={(val) => onUpdate('valor_plr_anual', val)}
                                className={inputClasses}
                             />
                         </div>
                     )}
                 </div>
             </div>
        </div>
      </Card>

      {/* Outras Fontes de Renda */}
      <Card className="bg-slate-900 border-slate-800 p-6 space-y-6 shadow-sm">
        <div className="flex items-center gap-3 mb-2 border-b border-slate-800 pb-4">
           <div className="p-2 bg-yellow-500/10 rounded-lg">
               <Wallet className="w-5 h-5 text-yellow-400" />
           </div>
           <div>
               <h3 className="text-lg font-bold text-white">Outras Fontes de Renda</h3>
               <p className="text-xs text-slate-400">Rendas complementares e passivas</p>
           </div>
        </div>

        <div className="space-y-4">
            <div className="space-y-4">
                 <div className="flex items-center justify-between bg-slate-800/30 border border-slate-700/50 p-3 rounded-lg">
                    <Label className="text-slate-200 font-medium">Aluguel de Imóveis</Label>
                    <ToggleButton 
                       value={outrasFontes.aluguel_imoveis}
                       onChange={(c) => onUpdate('outras_fontes_renda', { ...outrasFontes, aluguel_imoveis: c })}
                    />
                 </div>
                 {outrasFontes.aluguel_imoveis && (
                     <div className="animate-in fade-in slide-in-from-top-2 pl-4 border-l-2 border-slate-700/50">
                         <CurrencyInput
                            label="Valor Aluguel (Mensal Líquido)"
                            value={outrasFontes.valor_aluguel_mensal}
                            onChange={(val) => onUpdate('outras_fontes_renda', { ...outrasFontes, valor_aluguel_mensal: val })}
                            className={inputClasses}
                         />
                     </div>
                 )}
            </div>

            <div className="space-y-4">
                 <div className="flex items-center justify-between bg-slate-800/30 border border-slate-700/50 p-3 rounded-lg">
                    <Label className="text-slate-200 font-medium">Renda de Investimentos</Label>
                    <ToggleButton 
                       value={outrasFontes.renda_investimentos}
                       onChange={(c) => onUpdate('outras_fontes_renda', { ...outrasFontes, renda_investimentos: c })}
                    />
                 </div>
                 {outrasFontes.renda_investimentos && (
                     <div className="animate-in fade-in slide-in-from-top-2 pl-4 border-l-2 border-slate-700/50">
                         <CurrencyInput
                            label="Valor Rendimentos (Média Mensal)"
                            value={outrasFontes.valor_renda_investimentos_mensal}
                            onChange={(val) => onUpdate('outras_fontes_renda', { ...outrasFontes, valor_renda_investimentos_mensal: val })}
                            className={inputClasses}
                         />
                     </div>
                 )}
            </div>

            <Separator className="bg-slate-700/50" />
            
            <div className="space-y-2">
                <Label className={labelClasses}>Outras Fontes (Freela, etc)</Label>
                {(outrasFontes.outras || []).map((item, index) => (
                    <div key={index} className="flex gap-2">
                        <Input 
                            placeholder="Descrição"
                            value={item.descricao || ''}
                            onChange={(e) => {
                                const newArray = [...(outrasFontes.outras || [])];
                                newArray[index] = { ...newArray[index], descricao: e.target.value };
                                onUpdate('outras_fontes_renda', { ...outrasFontes, outras: newArray });
                            }}
                            className={`flex-1 ${inputClasses}`}
                        />
                        <div className="w-32">
                           <CurrencyInput
                                value={item.valor}
                                onChange={(val) => {
                                    const newArray = [...(outrasFontes.outras || [])];
                                    newArray[index] = { ...newArray[index], valor: val };
                                    onUpdate('outras_fontes_renda', { ...outrasFontes, outras: newArray });
                                }}
                                className={inputClasses}
                            /> 
                        </div>
                        
                        <Button 
                            size="icon" 
                            variant="ghost" 
                            className="text-red-400 border border-red-500/30 hover:bg-red-500/20 h-10 w-10" 
                            onClick={() => {
                                const newArray = (outrasFontes.outras || []).filter((_, i) => i !== index);
                                onUpdate('outras_fontes_renda', { ...outrasFontes, outras: newArray });
                            }}
                        >
                            <Trash2 className="w-4 h-4" />
                        </Button>
                    </div>
                ))}
                <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={() => {
                        const newArray = [...(outrasFontes.outras || []), { descricao: '', valor: 0 }];
                        onUpdate('outras_fontes_renda', { ...outrasFontes, outras: newArray });
                    }} 
                    className="w-full bg-cyan-600 hover:bg-cyan-500 border border-cyan-500/50 text-white mt-2"
                >
                    <Plus className="w-3 h-3 mr-2" /> Adicionar Outra Renda
                </Button>
            </div>
        </div>
      </Card>

      {/* Renda Familiar (Cônjuge) */}
      {isMarried && (
          <Card className="bg-slate-900 border-slate-800 p-6 space-y-6 shadow-sm animate-in fade-in slide-in-from-top-4">
            <div className="flex items-center gap-3 mb-2 border-b border-slate-800 pb-4">
               <div className="p-2 bg-pink-500/10 rounded-lg">
                   <Users className="w-5 h-5 text-pink-400" />
               </div>
               <div>
                   <h3 className="text-lg font-bold text-white">Renda do Cônjuge</h3>
                   <p className="text-xs text-slate-400">Contribuição familiar do parceiro(a)</p>
               </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 <div className="space-y-2">
                    <CurrencyInput
                       label="Renda Mensal Principal"
                       value={safeData.renda_mensal_principal_conjuge}
                       onChange={(val) => onUpdate('renda_mensal_principal_conjuge', val)}
                       className={inputClasses}
                    />
                 </div>
                 <div className="space-y-2">
                    <Label className={labelClasses}>Tipo de Renda</Label>
                    <select 
                       value={safeData.tipo_renda_conjuge || ''}
                       onChange={(e) => onUpdate('tipo_renda_conjuge', e.target.value)}
                       className={`w-full h-10 px-3 py-2 rounded-md outline-none ${inputClasses}`}
                    >
                        <option value="">Selecione...</option>
                        <option value="Estavel">Estável (CLT/Servidor)</option>
                        <option value="Variavel">Variável (Autônomo/Vendas)</option>
                        <option value="Mista">Mista</option>
                    </select>
                 </div>
                 <div className="space-y-2 md:col-span-2">
                    <CurrencyInput
                       label="Outras Rendas do Cônjuge (Soma Mensal)"
                       value={safeData.outras_rendas_conjuge_mensal}
                       onChange={(val) => onUpdate('outras_rendas_conjuge_mensal', val)}
                       className={inputClasses}
                    />
                 </div>
            </div>
          </Card>
      )}

      {/* Real-time Calculation Display */}
      <Card className="bg-gradient-to-br from-slate-900 to-slate-950 border-cyan-900/50 p-6 space-y-4 shadow-xl">
        <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-cyan-500/20 rounded-lg">
                <Calculator className="w-5 h-5 text-cyan-400" />
            </div>
            <div>
                <h3 className="text-lg font-bold text-cyan-100">Resumo de Renda Calculado</h3>
                <p className="text-xs text-cyan-500/70">Valores consolidados automaticamente</p>
            </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-slate-900/50 p-4 rounded-xl border border-slate-800">
                <p className="text-slate-400 text-[10px] uppercase tracking-wider font-bold mb-1">Renda Mensal (c/ Bônus/PLR diluídos)</p>
                <p className="text-white font-mono font-bold text-lg">{formatarMoeda(calcularRendaMensalComBonusePLR)}</p>
            </div>
            
            <div className="bg-slate-900/50 p-4 rounded-xl border border-slate-800">
                <p className="text-slate-400 text-[10px] uppercase tracking-wider font-bold mb-1">Renda de Outras Fontes</p>
                <p className="text-white font-mono font-bold text-lg">{formatarMoeda(calcularRendaOutrasFontes)}</p>
            </div>
        </div>

        <div className="space-y-3 pt-2">
            <div className="p-4 rounded-xl bg-gradient-to-r from-emerald-950/50 to-emerald-900/30 border border-emerald-500/30 flex flex-col md:flex-row md:items-center justify-between gap-2 shadow-[0_0_15px_rgba(16,185,129,0.1)]">
                <div>
                    <p className="text-emerald-400 font-bold text-sm uppercase tracking-wider">Renda Familiar Mensal Total</p>
                    <p className="text-xs text-emerald-500/60">Soma de todas as rendas (Sua + Cônjuge + Outras)</p>
                </div>
                <p className="text-2xl font-bold text-white font-mono">
                    {formatarMoeda(calcularRendaFamiliarMensal)}
                </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-800/30 border border-slate-700/50 flex flex-col md:flex-row md:items-center justify-between gap-2">
                <div>
                    <p className="text-blue-300 font-bold text-sm uppercase tracking-wider">Renda Anual Estimada</p>
                    <div className="flex flex-wrap gap-2 mt-1">
                        {safeData.recebe_13_salario && <span className="text-[10px] px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-300 border border-blue-500/20 font-semibold">Inclui 13º</span>}
                        {(safeData.bonus_comissoes || safeData.plr_participacao_lucros) && <span className="text-[10px] px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-300 border border-blue-500/20 font-semibold">Inclui Variável</span>}
                    </div>
                </div>
                <p className="text-xl font-bold text-blue-100 font-mono">
                    {formatarMoeda(calcularRendaAnualEstimada)}
                </p>
            </div>
        </div>
      </Card>

    </div>
  );
}
