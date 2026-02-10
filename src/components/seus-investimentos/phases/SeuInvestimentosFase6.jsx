import React, { useEffect, useState, useMemo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
    CheckCircle2, 
    AlertCircle, 
    DollarSign, 
    TrendingUp, 
    PieChart, 
    Home, 
    Briefcase,
    Loader2
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { useToast } from '@/components/ui/use-toast';
import { understandingYouService } from '@/services/understandingYouService';
import { seuInvestimentosService } from '@/services/seuInvestimentosService';
import { formatarMoedaBRL } from '@/utils/currency';
import ReconciliationPatrimonio from '../reconciliation/ReconciliationPatrimonio';
import ReconciliationReceita from '../reconciliation/ReconciliationReceita';
import { usePatrimonioReconciliation } from '@/hooks/usePatrimonioReconciliation';
import { useReceitaReconciliation } from '@/hooks/useReceitaReconciliation';

export default function SeuInvestimentosFase6({ 
    instituicoes = [],
    negocios = [],
    imoveis = [],
    perfil = {},
    carteiras = {},
    onBack,
    onFinalize
}) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [understandingYouData, setUnderstandingYouData] = useState(null);
  const [saving, setSaving] = useState(false);
  const [loadingData, setLoadingData] = useState(true);

  // Memoize formData to prevent infinite loops in hooks
  const formData = useMemo(() => ({
    instituicoes: instituicoes || [],
    negocios: negocios || [],
    imoveis: imoveis || [],
    perfil: perfil || {},
    carteiras: carteiras || {}
  }), [instituicoes, negocios, imoveis, perfil, carteiras]);

  // Reconciliation Hooks
  const { data: patrimonioReconciliacao, loading: loadingPatrimonio, error: errorPatrimonio } = usePatrimonioReconciliation(formData);
  const { data: receitaReconciliacao, loading: loadingReceita, error: errorReceita } = useReceitaReconciliation(formData);

  useEffect(() => {
    let mounted = true;

    async function loadData() {
        if(user) {
            try {
                setLoadingData(true);
                const data = await understandingYouService.loadUnderstandingYou(user.id);
                if(mounted && data && data.data) {
                    setUnderstandingYouData(data.data);
                }
            } catch (error) {
                console.error("Error loading understanding you data", error);
                if (mounted) {
                    toast({
                        title: "Erro ao carregar dados",
                        description: "Não foi possível carregar seus dados de perfil. Verifique sua conexão.",
                        variant: "destructive"
                    });
                }
            } finally {
                if (mounted) setLoadingData(false);
            }
        }
    }
    loadData();

    return () => { mounted = false; };
  }, [user, toast]);

  // Calculate Totals
  const totalInvestido = (instituicoes || []).reduce((acc, i) => acc + (Number(i.valor_total) || 0), 0);
  const totalLiquidez = (instituicoes || []).reduce((acc, i) => acc + (Number(i.saldo_conta) || 0), 0);
  const totalRealEstate = (imoveis || []).reduce((acc, i) => acc + (Number(i.valor_estimado) || 0), 0);
  const totalEquity = (negocios || []).reduce((acc, i) => acc + (Number(i.valor_estimado) || 0), 0);
  const patrimonioTotal = totalInvestido + totalRealEstate + totalEquity + totalLiquidez;

  // Income Calculation
  const salario = Number(understandingYouData?.vida_profissional?.renda_mensal) || 0;
  const proLabore = Array.isArray(negocios) ? negocios.reduce((acc, i) => acc + (Number(i.pro_labore) || 0), 0) : 0;
  const dividendos = Array.isArray(negocios) ? negocios.reduce((acc, i) => acc + ((Number(i.lucros_dividendos) || 0)/12), 0) : 0;
  const aluguel = Array.isArray(imoveis) ? imoveis.reduce((acc, i) => acc + (Number(i.renda_aluguel) || 0), 0) : 0;
  const rendaTotalMensal = salario + proLabore + dividendos + aluguel;

  const sections = [
    { label: "Perfil do Investidor", completed: !!perfil?.relacionamento },
    { label: "Instituições Financeiras", completed: (instituicoes || []).length > 0 },
    { label: "Carteiras e Relatórios", completed: Object.keys(carteiras?.por_instituicao || {}).length > 0 },
    { label: "Negócios", completed: (negocios || []).length > 0 },
    { label: "Imóveis", completed: (imoveis || []).length > 0 }
  ];

  const handleFinalizeJornada = async () => {
    if (!user) return;
    setSaving(true);

    const resumoData = {
        status: 'completed',
        data_conclusao: new Date().toISOString(),
        patrimonio_total: patrimonioTotal,
        renda_mensal_total: rendaTotalMensal,
        resumo_executivo: {
            total_investido: totalInvestido,
            total_liquidez: totalLiquidez,
            total_real_estate: totalRealEstate,
            total_equity: totalEquity,
            salario,
            pro_labore: proLabore,
            dividendos,
            aluguel
        }
    };

    try {
        await seuInvestimentosService.saveFase6(user.id, resumoData, true);
        
        toast({
            title: "Jornada Concluída!",
            description: "Seus dados foram enviados com sucesso.",
            className: "bg-green-600 text-white border-none"
        });

        if (onFinalize) onFinalize();
    } catch (error) {
        console.error("Error finalizing:", error);
        toast({
            title: "Erro ao finalizar",
            description: "Ocorreu um erro ao salvar seus dados. Tente novamente.",
            variant: "destructive"
        });
    } finally {
        setSaving(false);
    }
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-20">
      <div className="text-center space-y-2 mb-8">
        <h2 className="text-3xl font-bold text-white tracking-tight">Compilado Executivo</h2>
        <p className="text-slate-400 text-lg">Visão consolidada do seu patrimônio mapeado.</p>
      </div>

      {/* Block 1: Patrimony Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <Card className="bg-cyan-900/10 border-cyan-500/20 border rounded-2xl">
              <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-2">
                      <p className="text-xs font-bold text-cyan-400 uppercase">Patrimônio Total</p>
                      <DollarSign className="w-4 h-4 text-cyan-400" />
                  </div>
                  <p className="text-lg font-bold text-white">
                      {formatarMoedaBRL(patrimonioTotal)}
                  </p>
              </CardContent>
          </Card>
          <Card className="bg-blue-900/10 border-blue-500/20 border rounded-2xl">
              <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-2">
                      <p className="text-xs font-bold text-blue-400 uppercase">Investimentos</p>
                      <TrendingUp className="w-4 h-4 text-blue-400" />
                  </div>
                  <p className="text-lg font-bold text-white">
                      {formatarMoedaBRL(totalInvestido)}
                  </p>
              </CardContent>
          </Card>
          <Card className="bg-emerald-900/10 border-emerald-500/20 border rounded-2xl">
              <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-2">
                      <p className="text-xs font-bold text-emerald-400 uppercase">Liquidez</p>
                      <PieChart className="w-4 h-4 text-emerald-400" />
                  </div>
                  <p className="text-lg font-bold text-white">
                      {formatarMoedaBRL(totalLiquidez)}
                  </p>
              </CardContent>
          </Card>
          <Card className="bg-orange-900/10 border-orange-500/20 border rounded-2xl">
              <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-2">
                      <p className="text-xs font-bold text-orange-400 uppercase">Imóveis</p>
                      <Home className="w-4 h-4 text-orange-400" />
                  </div>
                  <p className="text-lg font-bold text-white">
                      {formatarMoedaBRL(totalRealEstate)}
                  </p>
              </CardContent>
          </Card>
          <Card className="bg-purple-900/10 border-purple-500/20 border rounded-2xl">
              <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-2">
                      <p className="text-xs font-bold text-purple-400 uppercase">Negócios</p>
                      <Briefcase className="w-4 h-4 text-purple-400" />
                  </div>
                  <p className="text-lg font-bold text-white">
                      {formatarMoedaBRL(totalEquity)}
                  </p>
              </CardContent>
          </Card>
      </div>

      {/* Block: Reconciliation */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in slide-in-from-bottom-4">
          <ReconciliationPatrimonio 
            data={patrimonioReconciliacao} 
            loading={loadingPatrimonio} 
            error={errorPatrimonio}
            onNavigate={() => {}} // Navigation handled by container
          />
          <ReconciliationReceita 
            data={receitaReconciliacao || {}} 
            loading={loadingReceita} 
            error={errorReceita}
            onNavigate={() => {}} // Navigation handled by container
          />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
         {/* Block 2: Profile */}
         <div className="space-y-4">
             <h3 className="text-lg font-bold text-white border-b border-slate-700/50 pb-2">Perfil do Investidor</h3>
             <div className="bg-slate-800/30 rounded-2xl p-6 border border-slate-700/50 space-y-3">
                 <div className="flex justify-between">
                     <span className="text-slate-400">Relacionamento</span>
                     <span className="text-white font-medium">{perfil?.relacionamento || '-'}</span>
                 </div>
                 <div className="flex justify-between">
                     <span className="text-slate-400">Experiência</span>
                     <span className="text-white font-medium">{perfil?.nivel_experiencia || '-'}</span>
                 </div>
                 <div className="pt-2">
                     <span className="text-slate-400 block mb-2">Objetivos Principais</span>
                     <div className="flex flex-wrap gap-2">
                         {perfil?.objetivos?.map(obj => (
                             <span key={obj} className="px-2 py-1 bg-slate-700/50 rounded-md text-xs text-slate-200 border border-slate-600">
                                 {obj}
                             </span>
                         ))}
                     </div>
                 </div>
             </div>
         </div>

         {/* Block 7: Income Distribution */}
         <div className="space-y-4">
             <h3 className="text-lg font-bold text-white border-b border-slate-700/50 pb-2">Receita Mensal Recorrente</h3>
             <div className="bg-slate-800/30 rounded-2xl p-6 border border-slate-700/50 space-y-4">
                 <div className="flex items-center justify-between">
                     <span className="text-slate-400">Salário / Pró-labore</span>
                     <span className="text-white font-medium">{formatarMoedaBRL(salario + proLabore)}</span>
                 </div>
                 <div className="flex items-center justify-between">
                     <span className="text-slate-400">Dividendos (Méd. Mensal)</span>
                     <span className="text-white font-medium">{formatarMoedaBRL(dividendos)}</span>
                 </div>
                 <div className="flex items-center justify-between">
                     <span className="text-slate-400">Aluguéis</span>
                     <span className="text-white font-medium">{formatarMoedaBRL(aluguel)}</span>
                 </div>
                 <div className="pt-3 border-t border-slate-700/50 flex items-center justify-between">
                     <span className="text-emerald-400 font-bold uppercase text-sm">Renda Total Estimada</span>
                     <span className="text-emerald-400 font-bold text-lg">{formatarMoedaBRL(rendaTotalMensal)}</span>
                 </div>
             </div>
         </div>
      </div>

      {/* Block 8: Readiness Indicators */}
      <div className="space-y-4">
          <h3 className="text-lg font-bold text-white border-b border-slate-700/50 pb-2">Status da Jornada</h3>
          <div className="bg-slate-800/30 rounded-2xl p-6 border border-slate-700/50">
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 {sections.map((section, idx) => (
                    <div key={idx} className="flex items-center justify-between p-3 rounded-lg bg-slate-900/40 border border-slate-800/50">
                        <span className="text-slate-300 font-medium">{section.label}</span>
                        {section.completed ? (
                            <div className="flex items-center text-green-400 gap-2">
                                <span className="text-xs font-bold uppercase">Completo</span>
                                <CheckCircle2 className="w-5 h-5" />
                            </div>
                        ) : (
                             <div className="flex items-center text-slate-500 gap-2">
                                <span className="text-xs">Pendente</span>
                                <div className="w-5 h-5 rounded-full border border-slate-600" />
                            </div>
                        )}
                    </div>
                 ))}
             </div>
          </div>
      </div>

      <div className="pt-8 text-center flex gap-4 justify-center">
        {onBack && (
            <Button
                variant="outline"
                size="lg"
                onClick={onBack}
                disabled={saving}
                className="border-slate-700 text-slate-300 hover:bg-slate-800 hover:text-white"
            >
                Voltar
            </Button>
        )}
        <Button 
            size="lg"
            onClick={handleFinalizeJornada}
            disabled={saving}
            className="w-full max-w-sm bg-blue-600 hover:bg-blue-500 text-white font-bold h-12 text-lg shadow-lg shadow-blue-900/20 rounded-xl"
        >
            {saving ? (
                <>
                    <Loader2 className="w-5 h-5 animate-spin mr-2" /> Enviando...
                </>
            ) : "Finalizar Jornada"}
        </Button>
      </div>
      <p className="text-xs text-slate-500 text-center mt-2">
            Ao finalizar, seus dados serão enviados para análise da equipe BKZ.
      </p>
    </div>
  );
}