
import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { CheckCircle2, User, Users, Briefcase, DollarSign, Calculator, TrendingUp, AlertTriangle, Scale, Loader2, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useNavigate } from 'react-router-dom';
import { useToast } from '@/components/ui/use-toast';
import { useCalculosEntendendoVoce } from '@/hooks/useCalculosEntendendoVoce';

export default function UnderstandingYouPhase4({ formData, onFinalize }) {
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [isConfirmed, setIsConfirmed] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  // Consolidate data for easier display using the helper
  const { 
    gerarResumoConsolidado, 
    formatarMoeda 
  } = useCalculosEntendendoVoce(formData);
  
  const consolidated = gerarResumoConsolidado();
  const { pessoal, conjuge, familia, profissional, renda, outrasRendas, rendaFamiliar, financeiro } = consolidated;

  const isMarried = pessoal?.estadoCivil === 'Casado(a)' || pessoal?.estadoCivil === 'União Estável';

  const formatDate = (dateStr) => {
    if (!dateStr) return '—';
    return new Date(dateStr).toLocaleDateString('pt-BR');
  };

  const getObjectiveLabel = (key) => {
    const map = {
      construcao_patrimonio: 'Construção de Patrimônio',
      aposentadoria: 'Aposentadoria / Independência',
      compra_imovel: 'Compra de Imóvel',
      saneamento_dividas: 'Saneamento de Dívidas',
      protecao_familiar: 'Proteção Familiar',
      outro: 'Outro'
    };
    return map[key] || key || '—';
  };

  const SummaryRow = ({ label, value }) => (
    <div className="flex justify-between py-2 text-sm border-b border-slate-700/30 last:border-0">
        <span className="text-slate-400">{label}</span>
        <span className="text-slate-200 font-medium text-right max-w-[200px] truncate">{value || '—'}</span>
    </div>
  );

  const calculateTotalRenda = () => {
    // Basic calculation for display only, logic exists in hooks but this is a quick sum for the card view
    let total = parseFloat(renda?.rendaMensalLiquida || 0);

    if (renda?.recebeBonusComissoes) total += parseFloat(renda.valorBonusMedioAno || 0) / 12;
    if (renda?.recebePLR) total += parseFloat(renda.valorPLRMedioAno || 0) / 12;
    if (outrasRendas?.recebeAluguel) total += parseFloat(outrasRendas.valorAluguelMensal || 0);
    if (outrasRendas?.rendaInvestimentos) total += parseFloat(outrasRendas.valorRendaInvestimentosMensal || 0);
    
    (outrasRendas?.listaOutrasFontes || []).forEach(item => {
        total += parseFloat(item.valor || 0);
    });

    if (isMarried) {
        total += parseFloat(rendaFamiliar?.rendaConiuge || 0);
        total += parseFloat(rendaFamiliar?.outrasRendasConiuge || 0);
    }

    return total;
  };

  const dividas = parseFloat(financeiro?.dividasAtuais || 0);
  const patrimonio = parseFloat(financeiro?.patrimonioEstimado || 0);
  let healthColor = 'text-yellow-400';
  let HealthIcon = Scale;
  let healthText = 'Equilibrado';

  if (patrimonio > dividas) {
    healthColor = 'text-green-400';
    HealthIcon = TrendingUp;
    healthText = 'Positivo';
  } else if (dividas > patrimonio) {
    healthColor = 'text-red-400';
    HealthIcon = AlertTriangle;
    healthText = 'Atenção';
  }

  const handleFinalize = async () => {
    if (!isConfirmed) {
      setError('Por favor, confirme que as informações estão corretas.');
      return;
    }

    setError(null);
    setIsSubmitting(true);

    try {
      // Update local state to reflect confirmation before calling parent finalizer
      // In a real app, you might pass the updated object. 
      // onFinalize here expects to trigger the hook's confirmarEFinalizarJornada which reads from state + confirmation flag
      // Since confirmation flag is local state here, we need to pass it or have the hook read it from the updated form data.
      // We will assume onFinalize updates the formData with confirmation=true first then saves.
      
      // Update form data with confirmation
      const finalPayload = { ...formData, confirmacao_dados: true };
      
      if (onFinalize) {
        // We pass the updated confirmation flag
        const success = await onFinalize(finalPayload);
        if (success) {
            setSuccess(true);
            toast({
                title: "Concluído com Sucesso!",
                description: "Seus dados foram enviados e salvos com sucesso.",
                variant: "default",
                className: "bg-green-600 text-white border-green-700"
            });
            setTimeout(() => {
                navigate('/dashboard');
            }, 2000);
        } else {
             setError('Erro ao salvar os dados. Tente novamente.');
        }
      }
    } catch (e) {
      console.error(e);
      setError('Ocorreu um erro inesperado. Tente novamente.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (success) {
      return (
        <div className="flex flex-col items-center justify-center min-h-[400px] animate-in fade-in zoom-in duration-500">
            <div className="bg-green-500/20 p-6 rounded-full mb-6">
                <CheckCircle2 className="w-16 h-16 text-green-400" />
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">Tudo Pronto!</h2>
            <p className="text-slate-400 text-center max-w-md">
                Suas informações foram salvas com sucesso. Redirecionando para sua jornada...
            </p>
        </div>
      );
  }

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-500 pb-10">
      
      {/* Alert Header */}
      <Card className="bg-emerald-950/30 border-emerald-900/50 p-6 flex items-start sm:items-center gap-4 relative overflow-hidden">
         <div className="absolute top-0 right-0 p-4 opacity-10">
            <CheckCircle2 className="w-24 h-24 text-emerald-400" />
         </div>
         <div className="bg-emerald-500/20 p-3 rounded-full shrink-0 relative z-10">
             <CheckCircle2 className="w-6 h-6 text-emerald-400" />
         </div>
         <div className="relative z-10">
             <h3 className="text-lg font-bold text-emerald-100">Pronto para confirmar?</h3>
             <p className="text-emerald-200/70 text-sm">
                 Revise as informações abaixo. Esses dados serão a base para as recomendações da sua jornada.
             </p>
         </div>
      </Card>

      {/* Main Grid Content */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* Left Column */}
          <div className="flex flex-col gap-6">
              
              {/* Dados Pessoais */}
              <Card className="rounded-2xl border border-slate-700/50 bg-slate-800/30 p-6 space-y-4">
                  <div className="flex items-center gap-2 text-cyan-400 font-bold uppercase text-xs tracking-wider border-b border-slate-700/50 pb-3">
                      <User className="w-4 h-4" /> Dados Pessoais
                  </div>
                  <div className="space-y-1">
                    <SummaryRow label="Nome" value={pessoal?.nome} />
                    <SummaryRow label="CPF" value={pessoal?.cpf} />
                    <SummaryRow label="Nascimento" value={formatDate(pessoal?.dataNascimento)} />
                    <SummaryRow label="Estado Civil" value={pessoal?.estadoCivil} />
                    <SummaryRow label="Telefone" value={pessoal?.telefone} />
                    <SummaryRow label="Email" value={pessoal?.email} />
                    {isMarried && (
                        <div className="mt-4 pt-4 border-t border-slate-700/50">
                            <h4 className="font-medium text-slate-300 text-xs mb-2 uppercase tracking-wide">Cônjuge</h4>
                            <SummaryRow label="Nome" value={conjuge?.nome} />
                            <SummaryRow label="Profissão" value={conjuge?.profissao} />
                        </div>
                    )}
                  </div>
              </Card>

              {/* Estrutura Familiar */}
              <Card className="rounded-2xl border border-slate-700/50 bg-slate-800/30 p-6 space-y-4">
                  <div className="flex items-center gap-2 text-yellow-400 font-bold uppercase text-xs tracking-wider border-b border-slate-700/50 pb-3">
                      <Users className="w-4 h-4" /> Estrutura Familiar
                  </div>
                  
                  {familia?.paiVivo || familia?.maeViva || familia?.temFilhos || familia?.temIrmaos || familia?.temOutrosDependentes ? (
                    <div className="space-y-1">
                        <SummaryRow 
                            label="Pais" 
                            value={
                            (familia.paiVivo && familia.maeViva) ? 'Ambos Vivos' : 
                            (familia.paiVivo) ? 'Pai Vivo' : 
                            (familia.maeViva) ? 'Mãe Viva' : 
                            'Falecidos/Sem contato'
                            } 
                        />
                        {familia.temFilhos && (
                            <SummaryRow 
                                label="Filhos" 
                                value={(familia.filhos || []).length > 0 
                                    ? `${familia.filhos.length} (${familia.filhos.map(f => (f.idade ? f.idade + ' anos' : '?')).join(', ')})` 
                                    : '0'} 
                            />
                        )}
                        {familia.temIrmaos && (
                            <SummaryRow label="Irmãos" value={(familia.irmaos || []).length} />
                        )}
                        {familia.temOutrosDependentes && (
                            <SummaryRow label="Outros Dep." value={(familia.outrosDependentes || []).length} />
                        )}
                    </div>
                  ) : (
                    <div className="py-4 text-center">
                        <p className="text-slate-500 text-sm italic">Sem dados familiares adicionais informados.</p>
                    </div>
                  )}
              </Card>
          </div>

          {/* Right Column */}
          <div className="flex flex-col gap-6">
              
              {/* Vida Profissional */}
              <Card className="rounded-2xl border border-slate-700/50 bg-slate-800/30 p-6 space-y-4">
                  <div className="flex items-center gap-2 text-purple-400 font-bold uppercase text-xs tracking-wider border-b border-slate-700/50 pb-3">
                      <Briefcase className="w-4 h-4" /> Vida Profissional
                  </div>
                  <div className="space-y-1">
                    <SummaryRow label="Profissão" value={profissional?.profissao} />
                    <SummaryRow label="Contratação" value={profissional?.tipoContratacao} />
                    <SummaryRow label="Tempo na Função" value={profissional?.tempoNaFuncao} />
                    <SummaryRow label="Estabilidade" value={profissional?.estabilidadePercebida} />
                    <SummaryRow label="Empresa" value={profissional?.empresaAtual} />
                  </div>
              </Card>

              {/* Renda */}
              <Card className="rounded-2xl border border-slate-700/50 bg-slate-800/30 p-6 space-y-4">
                  <div className="flex items-center gap-2 text-green-400 font-bold uppercase text-xs tracking-wider border-b border-slate-700/50 pb-3">
                      <DollarSign className="w-4 h-4" /> Renda & Finanças
                  </div>
                  <div className="space-y-1">
                    <SummaryRow label="Renda Líquida" value={formatarMoeda(renda?.rendaMensalLiquida)} />
                    {renda?.recebeBonusComissoes && <SummaryRow label="Bônus/Comissões" value={formatarMoeda(renda.valorBonusMedioAno) + '/ano'} />}
                    {renda?.recebePLR && <SummaryRow label="PLR" value={formatarMoeda(renda.valorPLRMedioAno) + '/ano'} />}
                    {outrasRendas?.recebeAluguel && <SummaryRow label="Aluguel" value={formatarMoeda(outrasRendas.valorAluguelMensal)} />}
                    {isMarried && <SummaryRow label="Renda Cônjuge" value={formatarMoeda(rendaFamiliar?.rendaConiuge)} />}
                  </div>
                  
                  <div className="py-3 mt-2 bg-slate-950/50 rounded-lg px-3 border border-slate-800 flex justify-between items-center">
                      <span className="text-xs font-bold text-green-500 uppercase tracking-wider">Renda Familiar Total</span>
                      <span className="font-bold text-white text-lg">{formatarMoeda(calculateTotalRenda())}</span>
                  </div>
              </Card>

              {/* Situação Financeira */}
              <Card className="rounded-2xl border border-slate-700/50 bg-slate-800/30 p-6 space-y-4">
                  <div className="flex items-center gap-2 text-blue-400 font-bold uppercase text-xs tracking-wider border-b border-slate-700/50 pb-3">
                      <Calculator className="w-3 h-3" /> Situação Financeira
                  </div>
                  <div className="space-y-1">
                    <SummaryRow label="Dívidas Atuais" value={formatarMoeda(financeiro?.dividasAtuais)} />
                    <SummaryRow label="Patrimônio Estimado" value={formatarMoeda(financeiro?.patrimonioEstimado)} />
                  </div>
                  
                  <div className="mt-4 pt-4 border-t border-slate-700/50">
                    <div className="flex justify-between items-center mb-4">
                        <span className="text-slate-400 text-sm">Saldo Patrimonial</span>
                        <div className="flex items-center gap-2">
                           <HealthIcon className={`w-4 h-4 ${healthColor}`} />
                           <span className={`font-semibold ${healthColor}`}>{healthText}</span>
                        </div>
                    </div>

                    <div className="bg-slate-950/40 p-3 rounded-lg border border-slate-800">
                        <div className="flex justify-between items-center mb-1">
                            <span className="text-slate-500 text-xs uppercase">Objetivo Principal</span>
                        </div>
                        <div className="text-white font-medium">{getObjectiveLabel(financeiro?.objetivoPrincipal)}</div>
                        
                        {financeiro?.objetivoPrincipal === 'outro' && financeiro?.objetivoDescricao && (
                            <div className="mt-2 text-xs text-slate-400 italic border-t border-slate-800 pt-2">
                                "{financeiro.objetivoDescricao}"
                            </div>
                        )}
                    </div>
                  </div>
              </Card>

          </div>
      </div>

      {/* Confirmation Block */}
      <Card className="bg-slate-900/60 border border-slate-800 rounded-xl p-6 mt-8">
          <div className="flex items-start gap-3">
            <Checkbox 
                id="confirm" 
                checked={isConfirmed}
                onCheckedChange={(checked) => {
                    setIsConfirmed(checked);
                    // Also update parent state if needed, though final confirmation does logic
                    if (onFinalize) {
                         // Optional: real-time update of confirmation status to parent/hook
                    }
                }}
                className="mt-1 border-slate-600 data-[state=checked]:bg-cyan-600 data-[state=checked]:border-cyan-600" 
            />
            <div className="grid gap-1.5 leading-none">
                <label
                htmlFor="confirm"
                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 text-slate-200 cursor-pointer"
                >
                Confirmo que as informações prestadas são verdadeiras
                </label>
                <p className="text-sm text-slate-500">
                Ao confirmar, você permite que usemos esses dados para personalizar sua experiência na plataforma.
                </p>
            </div>
          </div>
      </Card>
      
      {error && (
        <div className="bg-red-500/10 border border-red-500/50 text-red-400 px-4 py-3 rounded-xl flex items-center gap-2 text-sm animate-in fade-in slide-in-from-top-1">
            <AlertCircle className="w-4 h-4" />
            {error}
        </div>
      )}

      {/* Footer Action */}
      <div className="flex justify-end pt-4">
         <Button 
            onClick={handleFinalize}
            disabled={!isConfirmed || isSubmitting}
            className={cn(
                "font-bold h-12 px-8 shadow-lg rounded-xl transition-all hover:scale-105 active:scale-95",
                isConfirmed && !isSubmitting 
                    ? "bg-green-600 hover:bg-green-500 text-white shadow-green-900/20" 
                    : "bg-slate-800 text-slate-400 cursor-not-allowed hover:bg-slate-800 hover:scale-100"
            )}
         >
             {isSubmitting ? (
                <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" /> Salvando...
                </>
             ) : (
                <>
                    Finalizar e Confirmar <CheckCircle2 className="w-5 h-5 ml-2" />
                </>
             )}
         </Button>
      </div>
    </div>
  );
}
