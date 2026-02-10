
import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { financasPessoaisService } from '@/services/financasPessoaisService';
import ReceitasCard from './ReceitasCard'; 
import GastosPanel from './GastosPanel';
import BalancaWidget from './BalancaWidget';
import OtimizacaoModal from './OtimizacaoModal';
import HistoricoMensalCard from './HistoricoMensalCard';
import EvolucaoFinanceiraCard from './EvolucaoFinanceiraCard';
import OpportunidadesCard from './OpportunidadesCard';
import AchievementsSystem from './AchievementsSystem';
import LancamentoDespesasModal from './LancamentoDespesasModal';
import DespesasDetalhesDrawer from './DespesasDetalhesDrawer';
import FABIAssistant from './FABIAssistant';
import ZenMode from './ZenMode';
import { Loader2, Save, Clock, TrendingUp, Shield, Heart, CreditCard, FileText, Users, Zap, Car, Home, Hotel as Hospital, BarChart3, TrendingDown, Merge, User, CheckCircle, PieChart, Lightbulb, DollarSign, BookOpen, Plus, Sparkles, Monitor, ArrowRight } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { CATEGORIAS_GASTOS } from '@/utils/financasConstants';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { ErrorBoundary } from '@/components/common/ErrorBoundary';

// Import Data for Opportunities
import { 
  ganharMaisDados, 
  segurosData, 
  saudeData, 
  financeirosData, 
  impostoData 
} from '@/utils/oportunidadesData';

// Icon Mapping
const ICON_MAP = {
  TrendingUp, Shield, Heart, CreditCard, FileText, 
  Users, Zap, Car, Home, Hospital, BarChart3, 
  TrendingDown, Merge, User, CheckCircle, PieChart, 
  Lightbulb, DollarSign, BookOpen
};

const mapIconsToData = (data) => {
  return {
    ...data,
    icone: ICON_MAP[data.icone],
    itens: data.itens.map(item => ({
      ...item,
      subIcon: ICON_MAP[item.subIcon]
    }))
  };
};

export default function FinancasPessoaisGrid() {
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  
  // States
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [lastSaved, setLastSaved] = useState(null);
  
  // UI States for Modals/Drawers
  const [showLancamentoModal, setShowLancamentoModal] = useState(false);
  const [showDespesasDrawer, setShowDespesasDrawer] = useState(false);
  const [showFabi, setShowFabi] = useState(false);
  const [zenMode, setZenMode] = useState(false);

  // Animation State
  const [isLoaded, setIsLoaded] = useState(false);

  // Data States
  const [dados, setDados] = useState({
    receitas: {},
    gastos: {}
  });
  
  const [totalReceitas, setTotalReceitas] = useState(0);
  const [totalDespesas, setTotalDespesas] = useState(0);
  const [geracaoCaixa, setGeracaoCaixa] = useState(0);

  const [mesSelecionado, setMesSelecionado] = useState(new Date());
  const [dados12Meses, setDados12Meses] = useState([]);
  const [metaAporte, setMetaAporte] = useState(0);

  // Modals Legacy
  const [showOtimizacao, setShowOtimizacao] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalType, setModalType] = useState(null);
  const [modalCategory, setModalCategory] = useState(null);
  const [newItemName, setNewItemName] = useState('');
  const [newItemValue, setNewItemValue] = useState('');
  
  const [oppModalOpen, setOppModalOpen] = useState(false);
  const [oppModalContent, setOppModalContent] = useState({ title: '', message: '', action: '' });

  useEffect(() => {
    setGeracaoCaixa(totalReceitas - totalDespesas);
  }, [totalReceitas, totalDespesas]);

  useEffect(() => {
    // Trigger entrance animation
    setTimeout(() => setIsLoaded(true), 100);

    if (user) {
        loadData();
    }
  }, [user, mesSelecionado]);

  const loadData = async () => {
    setLoading(true);
    try {
        const ano = mesSelecionado.getFullYear();
        const mes = mesSelecionado.getMonth() + 1;
        
        const result = await financasPessoaisService.buscarDadosMes(user.id, mes, ano);
        if (result) {
          setDados(prev => ({
            ...prev,
            gastos: result.gastos || {},
          }));
        }

        const history = await financasPessoaisService.buscarDados12Meses(user.id);
        setDados12Meses(history || []);
        
        const meta = await financasPessoaisService.buscarMetaAporte(user.id);
        setMetaAporte(meta || 0);

    } catch (error) {
        console.error("Erro ao carregar dados:", error);
        toast({
            variant: "destructive",
            title: "Erro ao carregar",
            description: "Não foi possível carregar seus dados financeiros."
        });
    } finally {
        setLoading(false);
    }
  };

  const handleSalvar = async () => {
    setSaving(true);
    setSuccess(false);
    
    try {
        const ano = mesSelecionado.getFullYear();
        const mes = mesSelecionado.getMonth() + 1;
        
        await financasPessoaisService.salvarHistoricoMes(user.id, mes, ano, dados);
        
        const percentual = totalReceitas > 0 ? (geracaoCaixa / totalReceitas) * 100 : 0;

        await financasPessoaisService.salvarGeracaoCaixa(
            user.id,
            geracaoCaixa,
            percentual,
            totalReceitas,
            totalDespesas
        );

        setSuccess(true);
        setLastSaved(new Date());

        toast({
            title: "Dados salvos com sucesso!",
            description: "Painel atualizado.",
            className: "bg-emerald-500 border-none text-white font-bold"
        });
        
        setTimeout(() => setSuccess(false), 3000);
        
    } catch (err) {
        console.error("Save failed", err);
        toast({ variant: "destructive", title: "Erro ao salvar", description: "Tente novamente." });
    } finally {
        setSaving(false);
    }
  };

  const handleGastosChange = (novosGastos) => {
    setDados(prev => ({ ...prev, gastos: novosGastos }));
  };

  const openAddModal = (type, category = null) => {
      // Use new Drawer/Modal if type is gasto
      if (type === 'gasto') {
         setShowLancamentoModal(true);
         return;
      }
      setModalType(type);
      setModalCategory(category || (type === 'receita' ? 'fixas' : 'fixos'));
      setNewItemName('');
      setNewItemValue('');
      setModalOpen(true);
  };

  const handleSmartAdd = ({ descricao, valor, categoria }) => {
      const customKey = `${categoria}_customizados`;
      const currentList = dados.gastos[customKey] || [];
      const newCustom = [...currentList, { nome: descricao, valor: valor }];
      handleGastosChange({ ...dados.gastos, [customKey]: newCustom });
      
      toast({
          title: "Despesa Adicionada",
          description: `${descricao} - R$ ${valor.toFixed(2)}`,
          className: "bg-blue-600 border-none text-white"
      });
  };

  const handleAddItem = () => {
      if (!newItemName || !newItemValue) return;
      const val = Number(newItemValue.replace(/\D/g, '')) / 100;
      
      if (modalType === 'receita') {
         toast({ title: "Use a aba de Receitas", description: "Adicione receitas diretamente no card de Receitas." });
      } else {
          const customKey = `${modalCategory}_customizados`;
          const currentList = dados.gastos[customKey] || [];
          const newCustom = [...currentList, { nome: newItemName, valor: val }];
          handleGastosChange({ ...dados.gastos, [customKey]: newCustom });
      }
      setModalOpen(false);
  };

  const handleOpportunityAction = (item, categoryTitle) => {
      if (categoryTitle === "Ganhar Mais") {
          navigate('/cliente-bkz-safra');
          toast({ title: "Redirecionando", description: `Indo para área de ${item.texto}` });
      } else {
          setOppModalContent({
              title: item.texto,
              message: `Funcionalidade: ${item.acao}. Em breve disponível!`,
              action: item.acao
          });
          setOppModalOpen(true);
      }
  };

  // Reorder and Map Cards Data to Themes
  const rawCardsData = [
    { ...ganharMaisDados, theme: 'emerald', overrideIcon: TrendingUp },
    { ...financeirosData, theme: 'blue', overrideIcon: DollarSign, titulo: 'Descontos & Tarifas' }, 
    { ...segurosData, theme: 'purple', overrideIcon: Shield, titulo: 'Otimizar Seguros' },
    { ...saudeData, theme: 'red', overrideIcon: Heart, titulo: 'Plano de Saúde' },
    { ...impostoData, theme: 'cyan', overrideIcon: BookOpen, titulo: 'Cursos Financeiros' } 
  ];

  const cardsData = rawCardsData.map(data => {
    const mapped = mapIconsToData(data);
    return {
      ...mapped,
      icone: data.overrideIcon || mapped.icone, 
      titulo: data.titulo || mapped.titulo
    };
  });

  return (
    <div className="w-full flex flex-col gap-8 pb-10 relative">
      
      <AchievementsSystem data={{ geracaoCaixa, receitas: totalReceitas, metaAporte }} />
      <ZenMode isActive={zenMode} onClose={() => setZenMode(false)} data={{ caixa: geracaoCaixa, receitas: totalReceitas, despesas: totalDespesas }} />
      <FABIAssistant isOpen={showFabi} onClose={() => setShowFabi(false)} contextData={dados} />
      
      {/* Controls Bar */}
      <div className="flex justify-end items-center -mt-8 mb-4">
         <div className="flex items-center gap-4">
            
            <Button 
               variant="ghost" 
               size="icon" 
               className="rounded-full w-10 h-10 bg-purple-500/10 hover:bg-purple-500/20 text-purple-400 border border-purple-500/30"
               onClick={() => setShowFabi(!showFabi)}
            >
                <Sparkles className="w-4 h-4" />
            </Button>

            <Button 
               variant="ghost" 
               size="icon" 
               className="rounded-full w-10 h-10 bg-slate-800 hover:bg-slate-700 text-slate-400 border border-white/5"
               onClick={() => setZenMode(true)}
            >
                <Monitor className="w-4 h-4" />
            </Button>

            {lastSaved && (
              <span className="text-xs text-slate-400 font-mono flex items-center gap-2 bg-slate-900/50 px-3 py-1.5 rounded-full border border-white/5">
                 <Clock className="w-3 h-3" />
                 Salvo às {format(lastSaved, 'HH:mm')}
              </span>
            )}
            
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                   <Button 
                      size="icon" 
                      variant="ghost" 
                      onClick={handleSalvar}
                      disabled={saving || success}
                      className={cn(
                        "rounded-full w-10 h-10 transition-all duration-300",
                        "bg-white/5 hover:bg-white/10 border border-white/10 hover:border-emerald-500/50",
                        "hover:scale-110 hover:shadow-[0_0_15px_rgba(16,185,129,0.3)]",
                        success ? "text-emerald-400 border-emerald-500/50 bg-emerald-500/10" : "text-emerald-500"
                      )}
                   >
                      {saving ? (
                          <Loader2 className="w-5 h-5 animate-spin" />
                      ) : (
                          <Save className="w-5 h-5" />
                      )}
                   </Button>
                </TooltipTrigger>
                <TooltipContent className="bg-slate-900 border-white/10 text-white">
                  <p>{success ? "Salvo com sucesso!" : "Salvar Alterações"}</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>

         </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6 items-stretch">
         
         {/* Column 1: Receitas */}
         <div className={cn(
           "transition-all duration-700 ease-out transform",
           isLoaded ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
         )}>
            <ErrorBoundary>
              <ReceitasCard 
                  onTotalChange={setTotalReceitas}
                  isExpanded={true}
              />
            </ErrorBoundary>
         </div>

         {/* Column 2: Balança & KPIs */}
         <div className={cn(
           "flex flex-col transition-all duration-700 ease-out transform delay-100",
           isLoaded ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
         )}>
            <ErrorBoundary>
              <BalancaWidget 
                  totalReceitas={totalReceitas}
                  totalDespesas={totalDespesas}
                  geracaoCaixa={geracaoCaixa}
              />
            </ErrorBoundary>
         </div>

         {/* Column 3: Gastos */}
         <div className={cn(
           "transition-all duration-700 ease-out transform delay-200",
           isLoaded ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
         )}>
            <ErrorBoundary>
              <GastosPanel 
                  dados={dados.gastos || {}}
                  onChange={handleGastosChange}
                  onTotalChange={setTotalDespesas}
                  onAdicionarGasto={() => setShowLancamentoModal(true)}
                  isExpanded={true}
              />
            </ErrorBoundary>
            <div className="mt-2 text-right">
               <Button 
                 variant="link" 
                 size="sm" 
                 className="text-slate-500 hover:text-white text-xs"
                 onClick={() => setShowDespesasDrawer(true)}
               >
                 Ver detalhes completos <ArrowRight className="w-3 h-3 ml-1" />
               </Button>
            </div>
         </div>
      </div>

       {/* Analytics Row */}
      <div className={cn(
        "grid gap-6 mt-8 transition-all duration-700 ease-out transform delay-300 grid-cols-1 lg:grid-cols-2",
        isLoaded ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
      )}>
         <div className="w-full h-auto">
            <ErrorBoundary>
              <HistoricoMensalCard 
                  mesSelecionado={mesSelecionado}
                  onMesSelect={setMesSelecionado}
                  resumoDados={{ totalReceitas, totalGastos: totalDespesas }}
              />
            </ErrorBoundary>
         </div>

         <div className="w-full h-auto">
            <ErrorBoundary>
              <EvolucaoFinanceiraCard 
                  dados12Meses={dados12Meses}
                  metaAporte={metaAporte}
                  onVerMetas={() => navigate('/planejamento')}
              />
            </ErrorBoundary>
         </div>
      </div>

      {/* Opportunities Row */}
      <div className={cn(
        "w-full mt-12 mb-8 transition-all duration-700 ease-out transform delay-500",
        isLoaded ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
      )}>
        <h2 className="text-2xl font-black text-white mb-6 flex items-center gap-3">
          <span className="bg-yellow-500/10 p-2.5 rounded-xl border border-yellow-500/20 text-yellow-400 shadow-[0_0_15px_rgba(250,204,21,0.15)]">⚡</span>
          Oportunidades de Otimização Financeira
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3">
            {cardsData.map((data) => (
                <ErrorBoundary key={data.id}>
                  <OpportunidadesCard 
                      {...data} 
                      onAcao={handleOpportunityAction}
                  />
                </ErrorBoundary>
            ))}
        </div>
      </div>

      <OtimizacaoModal 
        isOpen={showOtimizacao} 
        onClose={() => setShowOtimizacao(false)} 
        dados={dados} 
      />

      <LancamentoDespesasModal 
         isOpen={showLancamentoModal}
         onClose={() => setShowLancamentoModal(false)}
         onSave={handleSmartAdd}
      />

      <DespesasDetalhesDrawer 
         isOpen={showDespesasDrawer}
         onClose={() => setShowDespesasDrawer(false)}
         dados={dados.gastos}
         onAddQuick={() => {
            setShowDespesasDrawer(false);
            setShowLancamentoModal(true);
         }}
      />

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="bg-slate-900 border-white/10 text-white">
            <DialogHeader>
                <DialogTitle className="text-xl font-bold">Adicionar Novo Gasto</DialogTitle>
                <DialogDescription className="text-slate-400">Insira os detalhes do gasto para adicionar ao painel.</DialogDescription>
            </DialogHeader>
            <div className="space-y-6 py-4">
                <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-300">Categoria</label>
                    <Select value={modalCategory} onValueChange={setModalCategory}>
                        <SelectTrigger className="bg-slate-950 border-white/10 text-white"><SelectValue /></SelectTrigger>
                        <SelectContent className="bg-slate-900 border-white/10 text-white">
                            {Object.entries(CATEGORIAS_GASTOS).map(([id, cat]) => (
                                <SelectItem key={id} value={id} className="focus:bg-slate-800 focus:text-white">{cat.nome}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
                <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-300">Nome</label>
                    <Input 
                      value={newItemName} 
                      onChange={e => setNewItemName(e.target.value)} 
                      placeholder="Ex: Mercado, Luz..." 
                      className="bg-slate-950 border-white/10 text-white placeholder:text-slate-600"
                    />
                </div>
                <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-300">Valor</label>
                    <Input 
                        value={newItemValue} 
                        onChange={(e) => {
                            const v = e.target.value.replace(/\D/g, '');
                            const formatted = (Number(v)/100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
                            setNewItemValue(formatted);
                        }} 
                        placeholder="R$ 0,00" 
                        className="bg-slate-950 border-white/10 text-white placeholder:text-slate-600"
                    />
                </div>
            </div>
            <DialogFooter>
                <Button variant="outline" onClick={() => setModalOpen(false)} className="border-white/10 text-slate-300 hover:bg-white/5 hover:text-white">Cancelar</Button>
                <Button onClick={handleAddItem} className="bg-rose-600 hover:bg-rose-700 text-white border-0">Salvar Gasto</Button>
            </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={oppModalOpen} onOpenChange={setOppModalOpen}>
        <DialogContent className="sm:max-w-md bg-slate-900 border-white/10 text-white">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3 text-xl"><span className="text-2xl">✨</span> {oppModalContent.title}</DialogTitle>
            <DialogDescription className="text-slate-400 mt-2 text-base">{oppModalContent.message}</DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-4"><Button onClick={() => setOppModalOpen(false)} className="w-full sm:w-auto bg-cyan-600 hover:bg-cyan-700 text-white">Entendi</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
