
import React, { useState, useRef, useEffect, useMemo } from 'react';
import { 
  Rocket, Calendar, CheckCircle, Target, TrendingUp, AlertCircle, 
  ChevronRight, ArrowRight, X, Clock, BarChart3, Shield, Percent, 
  DollarSign, LayoutDashboard, Flag, Zap, MoreHorizontal, Layers, 
  TrendingDown, ChevronLeft, Check, PlayCircle, Home, MonitorPlay,
  Activity, ArrowUpRight, ArrowUp, ArrowDown, Wallet, Loader2, Save,
  Heart, Flame, Trophy, Share2, Medal, Lock, Unlock, Star, AlertTriangle,
  Plane, Car, GraduationCap, Smartphone, Edit2, CalendarDays, Info,
  ListOrdered
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import { useResumoFinanceiro, calcularValorFuturo } from '@/hooks/useResumoFinanceiro';
import { toast } from '@/components/ui/use-toast';
import { useScrollDirection } from '@/hooks/useScrollDirection';
import Confetti from 'react-confetti';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { metasService } from '@/services/metasService';
import MapaDossonhosCard from '@/components/cockpit/MapaDossonhosCard';

// --- TYPOGRAPHY CONSTANTS ---
const TYPO = {
  LEVEL_A: "text-sm md:text-base font-semibold text-white group-hover:text-cyan-300 transition-colors", // Title
  LEVEL_B: "text-xs md:text-sm text-slate-400 leading-relaxed", // Subtext
  LEVEL_C: "text-xs font-semibold text-slate-500 uppercase tracking-wider", // Labels
  LEVEL_D: "text-lg md:text-xl font-bold text-cyan-400 tracking-tight", // KPI
};

// --- MOCK DATA FOR PLACEHOLDERS ---
const SPRINT_TASKS = [
  { id: 1, title: 'Confirmar aporte do mês', time: '15 min', impact: 'Alto', status: 'pending', description: 'Valide o recebimento do seu aporte mensal e a distribuição inicial.', type: 'action' },
  { id: 2, title: 'Ajustar rota: reduzir gap', time: '30 min', impact: 'Alto', status: 'pending', description: 'Sua meta de 100k está desviando. Realocação sugerida em Renda Fixa.', type: 'warning' },
  { id: 3, title: 'Revisar alocação (sugestão)', time: '20 min', impact: 'Médio', status: 'pending', description: 'O plano sugere aumentar exposição em FIIs aproveitando a baixa.', type: 'info' },
  { id: 4, title: 'Pendência IR: organizar docs', time: '25 min', impact: 'Médio', status: 'pending', description: 'Separe os informes de rendimentos do banco Safra.', type: 'alert' },
  { id: 5, title: 'Revisão anual: proteção', time: '40 min', impact: 'Médio', status: 'pending', description: 'Sua apólice de vida vence em 60 dias. Hora de cotar renovação.', type: 'action' },
];

const PERFORMANCE_CARDS = [
  { id: 9, title: 'Gap vs Meta do Plano', value: '-0,8%', statusLabel: 'Ajuste', statusColor: 'text-blue-400', dotColor: 'bg-blue-500' },
  { id: 10, title: 'Risco vs Perfil', value: 'Alinhado', statusLabel: 'OK', statusColor: 'text-emerald-400', dotColor: 'bg-emerald-500' },
  { id: 11, title: 'Concentração', value: '35%', statusLabel: 'Atenção', statusColor: 'text-amber-400', dotColor: 'bg-amber-500' },
  { id: 12, title: 'Liquidez Mínima', value: 'R$ 30k', statusLabel: 'OK', statusColor: 'text-emerald-400', dotColor: 'bg-emerald-500' },
];

const TAX_CARDS = [
  { id: 13, title: 'Marco do IR', value: '15 de Abril', statusLabel: 'Pendente', dotColor: 'bg-amber-500' },
  { id: 14, title: 'Eventos que podem impactar IR', value: 'Nenhum', statusLabel: 'OK', dotColor: 'bg-emerald-500' },
  { id: 15, title: 'Eficiência Tributária (Estimativa)', value: '92%', statusLabel: 'Excelente', dotColor: 'bg-emerald-500' },
];

const BADGES = [
  { id: 'first_contribution', title: 'Primeiro Aporte', icon: Wallet, description: 'Realizou o primeiro aporte planejado.', unlocked: true },
  { id: 'perfect_week', title: 'Semana Perfeita', icon: Star, description: 'Concluiu todas as tarefas da sprint.', unlocked: false },
  { id: 'consistent_month', title: 'Mês Consistente', icon: Calendar, description: 'Aporte realizado por 3 meses seguidos.', unlocked: true },
  { id: 'goal_hit', title: 'Meta Batida', icon: Target, description: 'Atingiu uma meta de curto prazo.', unlocked: false },
  { id: 'safe_reserve', title: 'Reserva Segura', icon: Shield, description: 'Reserva de emergência completa.', unlocked: true },
  { id: 'senior_investor', title: 'Investidor Sênior', icon: Medal, description: '1 ano de plano seguido à risca.', unlocked: false },
];

const VICTORIES = [
  { id: 1, title: 'Reserva Iniciada', date: 'Jan 2024', icon: Shield },
  { id: 2, title: 'Primeiro FII Comprado', date: 'Fev 2024', icon: Home },
  { id: 3, title: 'Meta de Dividendos', date: 'Mar 2024', icon: DollarSign },
];

const INITIAL_CALENDAR_EVENTS = [
  { date: '2026-05-15', type: 'meta', title: 'Aporte Mensal', descricao: 'Data limite para aporte' },
  { date: '2026-05-20', type: 'alerta', title: 'Vencimento Tesouro', descricao: 'Reinvestir recursos' },
  { date: '2026-05-10', type: 'atencao', title: 'Revisão Carteira', descricao: 'Analisar balanceamento' },
  { date: '2026-06-01', type: 'meta', title: 'Meta Férias', descricao: 'Reservar hotel' },
  { date: '2026-05-05', type: 'atencao', title: 'Dividendos FIIs', descricao: 'Verificar pagamentos' }
];

// --- UTILS ---
const formatCurrency = (val) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);

// Reusable Carousel Row Component
const CarouselRow = ({ title, icon: Icon, iconColor, children, headerAction, dataRowId }) => {
  const scrollRef = useRef(null);

  const scroll = (direction) => {
    if (scrollRef.current) {
      const scrollAmount = scrollRef.current.clientWidth * 0.7;
      scrollRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth',
      });
    }
  };

  return (
    <section className="space-y-4" data-row={dataRowId}>
      <div className="flex items-center justify-between px-1">
        <h2 className="text-lg md:text-xl font-semibold text-slate-200 flex items-center gap-2">
          {Icon && <Icon className={cn("h-6 w-6", iconColor)} />} {title}
        </h2>
        {headerAction}
      </div>
      <div className="relative group">
        <div 
          ref={scrollRef} 
          className="flex gap-4 overflow-x-auto pb-4 snap-x snap-mandatory scroll-smooth no-scrollbar"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {children}
        </div>
        <button 
          onClick={() => scroll('left')} 
          className="absolute left-0 top-1/2 -translate-y-1/2 z-20 p-2 bg-white/10 hover:bg-white/20 rounded-full opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-sm border border-white/10 text-white -ml-2"
        >
          <ChevronLeft className="h-6 w-6" />
        </button>
        <button 
          onClick={() => scroll('right')} 
          className="absolute right-0 top-1/2 -translate-y-1/2 z-20 p-2 bg-white/10 hover:bg-white/20 rounded-full opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-sm border border-white/10 text-white -mr-2"
        >
          <ChevronRight className="h-6 w-6" />
        </button>
        
        {/* Fade Edges */}
        <div className="absolute left-0 top-0 bottom-0 w-12 bg-gradient-to-r from-slate-900 to-transparent z-10 pointer-events-none rounded-l-lg" />
        <div className="absolute right-0 top-0 bottom-0 w-12 bg-gradient-to-l from-slate-900 to-transparent z-10 pointer-events-none rounded-r-lg" />
      </div>
    </section>
  );
};

export default function CockpitPlanoExecucao() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [selectedCard, setSelectedCard] = useState(null);
  const { data, loading } = useResumoFinanceiro();
  const scrollContainerRef = useRef(null);
  const { scrollDirection } = useScrollDirection(scrollContainerRef);
  
  // States
  const [metas, setMetas] = useState([]);
  const [loadingMetas, setLoadingMetas] = useState(true);
  const [selectedMetaIndex, setSelectedMetaIndex] = useState(0);
  const [priorityMode, setPriorityMode] = useState(false);
  const [caminhoSelecionado, setCaminhoSelecionado] = useState(() => localStorage.getItem('cockpit_caminho_selecionado') || 'atual');
  const [rates, setRates] = useState({ atual: 0.8, otimizada: 1.3, acelerada: 1.4 });
  const [sortByPriority, setSortByPriority] = useState(false);
  const [isReordering, setIsReordering] = useState(false);
  
  // Calendar States
  const [calendarEvents, setCalendarEvents] = useState(INITIAL_CALENDAR_EVENTS);
  const [currentMonth, setCurrentMonth] = useState(new Date());

  // Gamification & Status States
  const [showCelebration, setShowCelebration] = useState(false);
  const [streak, setStreak] = useState(() => parseInt(localStorage.getItem('cockpit_streak') || '0'));
  const [weeklyProgress, setWeeklyProgress] = useState([true, true, true, false, false, false, false]); // Mock data: Mon-Wed done
  
  // Calculate Plan Health
  const [healthStatus, setHealthStatus] = useState('green'); // green, yellow, red

  // Fetch Metas from Supabase
  useEffect(() => {
    if (!user) return;

    const fetchMetas = async () => {
      setLoadingMetas(true);
      try {
        const fetchedMetas = await metasService.getMetas(user.id);
        setMetas(fetchedMetas);
        if (fetchedMetas.length > 0) {
          setSelectedMetaIndex(0);
        }
      } catch (error) {
        console.error("Error fetching metas:", error);
        toast({
          title: "Erro ao carregar metas",
          description: "Não foi possível carregar suas metas financeiras.",
          variant: "destructive"
        });
      } finally {
        setLoadingMetas(false);
      }
    };

    fetchMetas();

    const unsubscribe = metasService.subscribeToMetas(user.id, (payload) => {
       if (payload.eventType === 'INSERT') {
          setMetas(prev => [...prev, payload.new]);
       } else if (payload.eventType === 'UPDATE') {
          setMetas(prev => prev.map(m => m.id === payload.new.id ? payload.new : m));
       } else if (payload.eventType === 'DELETE') {
          setMetas(prev => prev.filter(m => m.id !== payload.old.id));
       }
    });

    return () => {
      if (typeof unsubscribe === 'function') unsubscribe();
    };
  }, [user]);

  useEffect(() => {
    // Determine Streak (Mock Logic for demo - increment if not updated today)
    const lastLogin = localStorage.getItem('last_login_date');
    const today = new Date().toISOString().split('T')[0];
    if (lastLogin !== today) {
      const newStreak = streak + 1;
      setStreak(newStreak);
      localStorage.setItem('cockpit_streak', newStreak.toString());
      localStorage.setItem('last_login_date', today);
    }
  }, []);

  // Sync rates with hook data (keeping metas manual for this view as requested)
  useEffect(() => {
    if (data?.metrics?.currentMonthlyRate) {
      setRates(prev => ({
        ...prev,
        atual: parseFloat(data.metrics.currentMonthlyRate.toFixed(2))
      }));
    }
  }, [data]);

  // Notifications Logic
  useEffect(() => {
    const day = new Date().getDay(); // 0-6 (Sun-Sat)
    const hasNotified = sessionStorage.getItem('daily_notification_sent');
    
    if (!hasNotified) {
      const messages = {
        1: { title: "Segunda de Motivação", msg: "Nova semana, novas oportunidades! Verifique sua sprint.", type: "default" },
        3: { title: "Checagem de Quarta", msg: "Metade da semana! Já confirmou seus aportes?", type: "default" },
        5: { title: "Sexta de Ajustes", msg: "Feche a semana com chave de ouro. Revise pendências.", type: "destructive" },
        0: { title: "Resumo Semanal", msg: "Prepare-se para a próxima semana analisando seus ganhos.", type: "default" }
      };

      if (messages[day]) {
        toast({
          title: messages[day].title,
          description: messages[day].msg,
          variant: messages[day].type
        });
        sessionStorage.setItem('daily_notification_sent', 'true');
      }
    }
  }, []);

  const savePathSelection = () => {
    localStorage.setItem('cockpit_caminho_selecionado', caminhoSelecionado);
    toast({
      title: "Caminho Atualizado",
      description: `O plano agora segue o caminho ${caminhoSelecionado.toUpperCase()}.`,
      variant: "success"
    });
  };

  // Close Drawer on Escape Key
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape') setSelectedCard(null);
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, []);

  const scrollToRow = (rowId) => {
    const element = document.querySelector(`[data-row="${rowId}"]`);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // --- CALENDAR HELPERS ---
  const getDaysInMonth = (date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  };

  const getEventsForDate = (day) => {
    const year = currentMonth.getFullYear();
    const month = String(currentMonth.getMonth() + 1).padStart(2, '0');
    const dayStr = String(day).padStart(2, '0');
    const dateStr = `${year}-${month}-${dayStr}`;
    return calendarEvents.filter(ev => ev.date === dateStr);
  };

  const changeMonth = (offset) => {
    const newDate = new Date(currentMonth);
    newDate.setMonth(newDate.getMonth() + offset);
    setCurrentMonth(newDate);
  };

  const isToday = (day) => {
    const today = new Date();
    return day === today.getDate() && 
           currentMonth.getMonth() === today.getMonth() && 
           currentMonth.getFullYear() === today.getFullYear();
  };

  // --- CALCULATION LOGIC ---
  const caminhoMetricas = useMemo(() => {
    const baseContribution = data?.metrics?.monthlyContribution || 0;
    const currentPrincipal = data?.metrics?.patrimonioInvestido || 0;
    
    // Multipliers based on path
    const multipliers = { atual: 1.0, otimizada: 1.3, acelerada: 1.5 };
    
    const selectedRate = rates[caminhoSelecionado];
    const selectedContribution = baseContribution * multipliers[caminhoSelecionado];
    
    // Calculate 10 Year FV
    const rateDecimal = selectedRate / 100;
    const fv = calcularValorFuturo(currentPrincipal, rateDecimal, 120, selectedContribution);
    
    return { taxa: selectedRate, aporte: selectedContribution, fv: fv };
  }, [data, caminhoSelecionado, rates]);

  // Real values for comparison
  const caixaAtual = data?.financas?.caixa_atual || (data?.financas?.receita_mensal ? (Number(data.financas.receita_mensal) - Number(data.financas.custo_vida_mensal)) : 0);
  const contributionReal = caixaAtual; 
  const caixaMinimo = data?.financas?.caixa_minimo || (Number(data?.financas?.custo_vida_mensal || 0) * 6) || 0;
  
  // Gaps
  const aporteFaltante = caminhoMetricas.aporte - contributionReal;
  const gapCaixa = caixaAtual - caixaMinimo;
  
  const caixaOk = gapCaixa >= 0;
  const aporteOk = aporteFaltante <= 0;
  
  // Health Calculation
  useEffect(() => {
    if (aporteOk && caixaOk) setHealthStatus('green');
    else if (!aporteOk && !caixaOk) setHealthStatus('red');
    else setHealthStatus('yellow');

    // Trigger celebration if everything is perfect (Logic demo)
    if (aporteOk && caixaOk && !showCelebration && sessionStorage.getItem('celebration_shown') !== 'true') {
      setShowCelebration(true);
      sessionStorage.setItem('celebration_shown', 'true');
    }
  }, [aporteOk, caixaOk]);

  const handleReorder = () => {
    setIsReordering(true);
    setTimeout(() => {
        setSortByPriority(prev => !prev);
        setIsReordering(false);
    }, 600);
  };

  // Progress Bars
  const contributionProgress = caminhoMetricas.aporte > 0 ? Math.min(100, Math.max(0, (contributionReal / caminhoMetricas.aporte) * 100)) : 0;
  const performanceGap = (data?.metrics?.currentMonthlyRate || 0) - caminhoMetricas.taxa;

  const currentMonthlyRate = (data?.metrics?.currentMonthlyRate || 0);
  const refCDI = currentMonthlyRate * 0.95; 

  // Priority Action Logic for "Smart Next Step"
  const getSmartNextStep = () => {
    if (!caixaOk) return { title: "Completar Reserva de Emergência", desc: `Sua reserva está abaixo do ideal. Faltam ${formatCurrency(Math.abs(gapCaixa))}.`, priority: "Alta", action: "Ajustar Agora", color: "text-amber-400 border-amber-500/30 bg-amber-500/10" };
    if (!aporteOk) return { title: "Confirmar Aporte Mensal", desc: `O aporte deste mês ainda não atingiu a meta do caminho ${caminhoSelecionado}.`, priority: "Média", action: "Registrar Aporte", color: "text-blue-400 border-blue-500/30 bg-blue-500/10" };
    return { title: "Revisar Alocação de Ativos", desc: "Suas metas estão em dia! Aproveite para otimizar sua carteira.", priority: "Baixa", action: "Ver Carteira", color: "text-emerald-400 border-emerald-500/30 bg-emerald-500/10" };
  };

  const smartAction = getSmartNextStep();

  // --- DRAWER COMPONENT ---
  const Drawer = () => (
    <AnimatePresence>
      {selectedCard && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedCard(null)}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm transition-opacity duration-300"
          />
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            onClick={(e) => e.stopPropagation()} 
            className="fixed right-0 top-0 h-full w-full md:w-96 bg-slate-900 shadow-2xl border-l border-cyan-500/20 z-50 flex flex-col drawer-scroll"
          >
            <div className="absolute left-[-1px] top-0 bottom-0 w-px bg-gradient-to-b from-cyan-500/30 via-cyan-500/20 to-transparent flex flex-col justify-center items-center gap-1 z-50">
                <div className="w-1 h-1 rounded-full bg-cyan-500/60 shadow-[0_0_5px_rgba(6,182,212,0.8)]" />
                <div className="w-1 h-1 rounded-full bg-cyan-500/40" />
                <div className="w-1 h-1 rounded-full bg-cyan-500/20" />
            </div>

            <div className="p-6 border-b border-slate-800 flex justify-between items-start bg-slate-900/95 backdrop-blur-md sticky top-0 z-10">
               <div className="flex-1 pr-4">
                  <div className="flex items-center gap-2 mb-2">
                    {selectedCard.statusLabel && (
                       <Badge variant="outline" className={cn(
                        "bg-cyan-500/10 text-cyan-400 border-cyan-500/20",
                        selectedCard.statusLabel === 'Atenção' && "text-amber-400 border-amber-500/20 bg-amber-500/10",
                        selectedCard.statusLabel === 'Pendente' && "text-amber-400 border-amber-500/20 bg-amber-500/10"
                       )}>
                        {selectedCard.statusLabel}
                       </Badge>
                    )}
                  </div>
                  <h2 className="text-xl font-bold text-white leading-tight">{selectedCard.title || selectedCard.titulo}</h2>
               </div>
               <button 
                  onClick={() => setSelectedCard(null)}
                  className="p-2 hover:bg-slate-800 rounded-lg transition-colors text-slate-400 hover:text-white"
               >
                  <X className="h-5 w-5" />
               </button>
            </div>
            
            <div className="flex-1 p-6 space-y-8 bg-slate-900 overflow-y-auto drawer-scroll">
               <div className="space-y-3">
                  <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest">Resumo</h3>
                  <p className="text-slate-300 leading-relaxed text-sm">
                     {selectedCard.description || selectedCard.descricao || 'Esta meta é fundamental para o sucesso do seu plano.'}
                  </p>
               </div>
               {selectedCard.valorAcumulado !== undefined && (
                   <div className="space-y-4 pt-4 border-t border-slate-800">
                      <div className="flex justify-between text-sm">
                        <span className="text-slate-400">Progresso Atual</span>
                        <span className="text-cyan-400 font-bold">{Math.round((selectedCard.valorAcumulado / selectedCard.valor) * 100)}%</span>
                      </div>
                      <Progress value={(selectedCard.valorAcumulado / selectedCard.valor) * 100} className="h-2 bg-slate-800" indicatorClassName="bg-gradient-to-r from-cyan-500 to-blue-500" />
                      
                      <div className="grid grid-cols-2 gap-4 mt-4">
                         <div className="p-3 bg-slate-800/50 rounded-lg">
                            <span className="text-xs text-slate-500 block mb-1">Acumulado</span>
                            <span className="text-sm font-bold text-white">{formatCurrency(selectedCard.valorAcumulado)}</span>
                         </div>
                         <div className="p-3 bg-slate-800/50 rounded-lg">
                            <span className="text-xs text-slate-500 block mb-1">Meta Total</span>
                            <span className="text-sm font-bold text-white">{formatCurrency(selectedCard.valor)}</span>
                         </div>
                      </div>
                   </div>
               )}
               {selectedCard.progress !== undefined && selectedCard.valorAcumulado === undefined && (
                   <div className="space-y-2 pt-4 border-t border-slate-800">
                      <div className="flex justify-between text-sm">
                        <span className="text-slate-400">Progresso Atual</span>
                        <span className="text-cyan-400 font-bold">{selectedCard.progress}%</span>
                      </div>
                      <Progress value={selectedCard.progress} className="h-2 bg-slate-800" indicatorClassName="bg-gradient-to-r from-cyan-500 to-blue-500" />
                   </div>
               )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );

  // --- CELEBRATION MODAL ---
  const CelebrationModal = () => (
    <AnimatePresence>
      {showCelebration && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <Confetti recycle={false} numberOfPieces={500} gravity={0.15} />
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            onClick={() => setShowCelebration(false)}
          />
          <motion.div 
            initial={{ scale: 0.8, opacity: 0, y: 50 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.8, opacity: 0, y: 50 }}
            className="bg-slate-900 border border-cyan-500/30 rounded-2xl p-8 max-w-md w-full relative z-10 text-center shadow-[0_0_50px_rgba(6,182,212,0.2)]"
          >
            <div className="w-20 h-20 bg-gradient-to-br from-cyan-400 to-blue-600 rounded-full mx-auto mb-6 flex items-center justify-center shadow-lg shadow-cyan-500/20">
              <Trophy className="w-10 h-10 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">Parabéns! Plano em Dia!</h2>
            <p className="text-slate-300 mb-6">Você atingiu todas as metas de aporte e reserva do mês. Sua disciplina está construindo seu futuro.</p>
            <div className="flex gap-3 justify-center">
              <Button onClick={() => setShowCelebration(false)} variant="outline" className="border-white/10 text-white hover:bg-white/5">Fechar</Button>
              <Button className="bg-emerald-600 hover:bg-emerald-700 text-white gap-2">
                <Share2 className="w-4 h-4" /> Compartilhar Vitória
              </Button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );

  const sortedMetas = useMemo(() => {
     if (!sortByPriority) return metas;
     return [...metas].sort((a, b) => (a.prioridade || 99) - (b.prioridade || 99));
  }, [metas, sortByPriority]);

  const selectedMeta = sortedMetas.length > 0 ? sortedMetas[selectedMetaIndex] : null;

  if (loading) {
    return (
      <div className="flex items-center justify-center w-screen h-screen bg-slate-900">
        <Loader2 className="w-8 h-8 text-cyan-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="w-screen h-screen bg-slate-900 relative font-sans text-white overflow-hidden selection:bg-cyan-500/30">
      <Helmet>
        <title>Plano de Execução - BKZ Capital</title>
      </Helmet>
      
      <CelebrationModal />

      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 bg-cyan-500/5 rounded-full blur-3xl opacity-40" />
        <div className="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] bg-blue-600/5 rounded-full blur-[128px]" />
        <div className="absolute bottom-[-10%] left-[-5%] w-[500px] h-[500px] bg-cyan-600/5 rounded-full blur-[128px]" />
      </div>

      <Drawer />
      
      <button 
        onClick={() => navigate('/dashboard')}
        className={cn(
            "absolute top-6 right-6 z-50 p-2 rounded-lg bg-white/10 hover:bg-white/20 border border-white/10 hover:border-cyan-500/30 transition-all text-slate-400 hover:text-cyan-300 backdrop-blur-sm group shadow-lg duration-300",
            selectedCard ? "opacity-0 pointer-events-none" : "opacity-100 pointer-events-auto"
        )}
      >
        <X className="h-5 w-5 group-hover:rotate-90 transition-transform duration-300" />
      </button>

      <div 
        ref={scrollContainerRef}
        className="w-full h-full max-w-7xl mx-auto px-6 md:px-8 lg:px-12 pt-6 pb-16 overflow-y-auto cockpit-scroll"
      >
          {/* 1. MAPA DOS SONHOS (Moved) */}
          <section style={{ animation: 'fadeInUp 0.8s ease-out' }} className="space-y-6 mb-12" data-row="metas">
               <div className="flex items-center justify-between px-1">
                 <h2 className="text-lg md:text-xl font-semibold text-slate-200 flex items-center gap-2">
                    <Target className="h-6 w-6 text-blue-400" /> Mapa dos Sonhos
                 </h2>
                 <div className="flex items-center gap-2">
                    {sortedMetas.length > 0 && (
                      <div className="flex bg-slate-800/50 rounded-lg p-1 border border-white/10 overflow-hidden mr-2">
                        {sortedMetas.map((meta, idx) => (
                          <button
                            key={meta.id}
                            onClick={() => setSelectedMetaIndex(idx)}
                            className={cn(
                              "px-3 py-1.5 rounded-md text-xs font-semibold transition-all duration-300 truncate max-w-[100px] md:max-w-none",
                              selectedMetaIndex === idx
                                ? "bg-cyan-500 text-white shadow-lg"
                                : "text-slate-400 hover:text-white hover:bg-white/5"
                            )}
                          >
                            {meta.titulo}
                          </button>
                        ))}
                      </div>
                    )}
                    <button 
                       onClick={handleReorder}
                       disabled={isReordering}
                       className={cn(
                          "px-3 py-1.5 text-xs font-semibold rounded-lg border transition-all duration-300 flex items-center gap-2",
                          sortByPriority 
                             ? "bg-cyan-500 text-white border-cyan-400 shadow-lg shadow-cyan-500/20" 
                             : "bg-slate-700/50 text-slate-300 border-white/10 hover:bg-slate-700",
                          isReordering && "scale-95 shadow-cyan-500/50 ring-2 ring-cyan-500/20"
                       )}
                    >
                       {isReordering ? (
                          <>
                             <Zap className="w-3.5 h-3.5 animate-spin text-yellow-400 fill-yellow-400" />
                             <span className="animate-pulse">Reordenando...</span>
                          </>
                       ) : (
                          <>
                             <ListOrdered className="w-3.5 h-3.5" />
                             {sortByPriority ? "Ordenado por Prioridade" : "Ordem Original"}
                          </>
                       )}
                    </button>
                 </div>
               </div>
               
               {loadingMetas ? (
                 <div className="w-full h-80 flex items-center justify-center bg-slate-800/30 rounded-2xl border border-white/5 animate-pulse">
                    <Loader2 className="w-8 h-8 text-cyan-500 animate-spin" />
                 </div>
               ) : selectedMeta ? (
                 <MapaDossonhosCard 
                   meta={selectedMeta} 
                   allMetas={sortedMetas}
                   selectedIndex={selectedMetaIndex}
                   onSelectMeta={(meta) => {
                      const idx = sortedMetas.findIndex(m => m.id === meta.id);
                      setSelectedMetaIndex(idx);
                   }}
                 />
               ) : (
                 <div className="w-full h-64 flex flex-col items-center justify-center bg-slate-800/30 rounded-2xl border border-white/5 p-6 text-center">
                    <div className="w-12 h-12 bg-slate-800 rounded-full flex items-center justify-center mb-4">
                       <Target className="w-6 h-6 text-slate-500" />
                    </div>
                    <h3 className="text-lg font-bold text-white mb-2">Nenhuma meta definida</h3>
                    <p className="text-slate-400 text-sm mb-4 max-w-md">
                       Comece a construir seu futuro definindo suas primeiras metas financeiras no mapa dos sonhos.
                    </p>
                    <Button onClick={() => navigate('/metas-objetivos')} className="bg-cyan-500 hover:bg-cyan-600 text-white">
                       Criar Primeira Meta
                    </Button>
                 </div>
               )}
          </section>

          {/* 2. DIVIDER */}
          <div className="relative py-8 flex items-center justify-center mb-8">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-cyan-500/20"></div>
            </div>
            <div className="relative z-10 bg-slate-900 px-4 text-sm font-bold text-cyan-400 uppercase tracking-widest shadow-xl">
              ↓ Seu Plano de Execução ↓
            </div>
          </div>

          {/* 3. PLANO DE EXECUCAO WRAPPER */}
          <div className="space-y-12">
              {/* --- TOP HEADER (Not Sticky) --- */}
              <div 
                className={cn(
                  "relative z-40 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 backdrop-blur-md border-b border-cyan-500/10 py-6 px-6 md:px-10 lg:px-12 -mx-6 md:-mx-8 lg:-mx-12 mb-8 shadow-2xl transition-all duration-300",
                  scrollDirection === 'down' ? 'opacity-70' : 'opacity-100'
                )}
              >
                
                {/* LINE A: HEADER + PATH SELECTOR */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 mb-8">
                  {/* Left: Title & Path */}
                  <div className="space-y-4">
                     <div className="flex items-center gap-4">
                        <h1 className="text-3xl md:text-4xl font-bold text-white tracking-tight flex items-center gap-3">
                          Plano de Execução
                          {/* Heartbeat Indicator */}
                          <div className="relative group cursor-help">
                             <Heart className={cn(
                               "w-6 h-6 transition-colors duration-500",
                               healthStatus === 'green' ? 'text-emerald-500 fill-emerald-500/20' : healthStatus === 'yellow' ? 'text-amber-500 fill-amber-500/20' : 'text-red-500 fill-red-500/20'
                             )} />
                             <div className={cn(
                               "absolute inset-0 rounded-full animate-ping opacity-75",
                               healthStatus === 'green' ? 'bg-emerald-500' : healthStatus === 'yellow' ? 'bg-amber-500' : 'bg-red-500'
                             )} />
                             <div className="absolute left-full ml-3 top-1/2 -translate-y-1/2 px-3 py-1 bg-slate-900 border border-white/10 rounded-md text-xs whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 shadow-xl">
                                Status: {healthStatus === 'green' ? 'Saudável' : healthStatus === 'yellow' ? 'Atenção' : 'Crítico'}
                             </div>
                          </div>
                        </h1>
                        
                        {/* Streak Counter */}
                        <div className="flex items-center gap-2 px-3 py-1 bg-slate-800/50 rounded-full border border-white/5 ml-4">
                           <Flame className="w-4 h-4 text-orange-500 fill-orange-500/20 animate-pulse" />
                           <span className="text-sm font-bold text-white">{streak}</span>
                           <span className="text-xs text-slate-400">dias seguidos</span>
                           <div className="w-5 h-5 relative ml-1">
                              <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                                <path className="text-slate-700" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="4" />
                                <path className="text-orange-500" strokeDasharray={`${Math.min(100, (streak % 7) * 14.2)}, 100`} d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="4" />
                              </svg>
                           </div>
                        </div>
                     </div>

                     {/* Path Selector */}
                     <div className="flex items-center gap-4">
                        <div className="flex bg-slate-800/50 rounded-lg p-1 border border-white/10">
                           {[
                             { id: 'atual', label: 'Atual', color: 'from-blue-600 to-cyan-600' },
                             { id: 'otimizada', label: 'Otimizado', color: 'from-emerald-600 to-teal-600' },
                             { id: 'acelerada', label: 'Acelerado', color: 'from-amber-500 to-orange-600' }
                           ].map((path) => (
                             <button
                               key={path.id}
                               onClick={() => setCaminhoSelecionado(path.id)}
                               className={cn(
                                 "px-3 py-1.5 rounded-md text-xs font-semibold transition-all duration-300",
                                 caminhoSelecionado === path.id 
                                   ? `bg-gradient-to-r ${path.color} text-white shadow-lg` 
                                   : "text-slate-400 hover:text-white hover:bg-white/5"
                               )}
                             >
                               {path.label}
                             </button>
                           ))}
                        </div>
                        <button 
                          onClick={savePathSelection}
                          className="p-1.5 rounded-md bg-white/5 hover:bg-white/10 border border-white/10 text-slate-400 hover:text-white transition-colors"
                          title="Salvar Caminho"
                        >
                           <Save className="w-4 h-4" />
                        </button>
                     </div>
                  </div>

                  {/* Right: Path Summary Mini-Card */}
                  <div className="grid grid-cols-3 gap-0 bg-white/5 border border-white/10 rounded-xl backdrop-blur-sm divide-x divide-white/10">
                     <div className="px-4 py-3 flex flex-col justify-center">
                        <span className="text-[10px] text-slate-400 uppercase tracking-wider mb-1">Rentabilidade</span>
                        <span className="text-sm font-bold text-cyan-400">{caminhoMetricas.taxa}% a.m.</span>
                     </div>
                     <div className="px-4 py-3 flex flex-col justify-center">
                        <span className="text-[10px] text-slate-400 uppercase tracking-wider mb-1">Aporte Mensal</span>
                        <span className="text-sm font-bold text-white">{formatCurrency(caminhoMetricas.aporte)}</span>
                     </div>
                     <div className="px-4 py-3 flex flex-col justify-center">
                        <span className="text-[10px] text-slate-400 uppercase tracking-wider mb-1">Em 10 Anos</span>
                        <span className="text-sm font-bold text-emerald-400">{formatCurrency(caminhoMetricas.fv)}</span>
                     </div>
                  </div>
                </div>

                {/* LINE B: PLACARES (SCORECARDS ENHANCED) */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                   {/* Card 1: Aporte */}
                   <div className="p-5 rounded-lg bg-slate-800/50 border border-white/5 backdrop-blur-sm hover:border-cyan-500/30 transition-all space-y-3 relative overflow-hidden group">
                      <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:opacity-20 transition-opacity"><Wallet className="w-12 h-12 text-cyan-400" /></div>
                      <span className="text-sm text-slate-400 block font-medium">Aporte do Plano (Mês)</span>
                      <div className="flex items-end gap-2">
                         <span className="text-2xl font-bold text-white">{formatCurrency(contributionReal)}</span>
                         <span className="text-xs text-slate-500 mb-1">/ {formatCurrency(caminhoMetricas.aporte)}</span>
                      </div>
                      <div className="w-full h-2 bg-slate-700/50 rounded-full overflow-hidden">
                         <div className={cn("h-full rounded-full transition-all duration-1000", contributionProgress >= 100 ? "bg-emerald-500" : "bg-cyan-500")} style={{ width: `${contributionProgress}%` }} />
                      </div>
                      <div className="flex justify-between text-xs">
                         <span className="text-slate-500">{contributionProgress.toFixed(0)}% completo</span>
                         <span className={cn("font-medium", aporteFaltante <= 0 ? "text-emerald-400" : "text-amber-400")}>
                            {aporteFaltante <= 0 ? "Meta Batida!" : `Faltam ${formatCurrency(aporteFaltante)}`}
                         </span>
                      </div>
                   </div>

                   {/* Card 2: Reserva */}
                   <div className="p-5 rounded-lg bg-slate-800/50 border border-white/5 backdrop-blur-sm hover:border-cyan-500/30 transition-all space-y-3 relative overflow-hidden group">
                      <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:opacity-20 transition-opacity"><Shield className="w-12 h-12 text-emerald-400" /></div>
                      <span className="text-sm text-slate-400 block font-medium">Reserva de Emergência</span>
                      <div className="flex items-end gap-2">
                         <span className="text-2xl font-bold text-white">{formatCurrency(caixaAtual)}</span>
                         <span className="text-xs text-slate-500 mb-1">/ {formatCurrency(caixaMinimo)}</span>
                      </div>
                      <div className="w-full h-2 bg-slate-700/50 rounded-full overflow-hidden">
                         <div className={cn("h-full rounded-full transition-all duration-1000", caixaOk ? "bg-emerald-500" : "bg-amber-500")} style={{ width: `${Math.min(100, (caixaAtual/caixaMinimo)*100)}%` }} />
                      </div>
                       <div className="flex justify-between text-xs">
                         <span className="text-slate-500">{Math.min(100, ((caixaAtual/caixaMinimo)*100)).toFixed(0)}% completo</span>
                         <span className={cn("font-medium", caixaOk ? "text-emerald-400" : "text-amber-400")}>
                            {caixaOk ? "Segurança Total" : "Em construção"}
                         </span>
                      </div>
                   </div>

                   {/* Card 3: Performance */}
                   <div className="p-5 rounded-lg bg-slate-800/50 border border-white/5 backdrop-blur-sm hover:border-cyan-500/30 transition-all space-y-3 relative overflow-hidden group">
                      <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:opacity-20 transition-opacity"><TrendingUp className="w-12 h-12 text-purple-400" /></div>
                      <span className="text-sm text-slate-400 block font-medium">Performance (12m)</span>
                      <div className="flex items-end gap-2">
                         <span className="text-2xl font-bold text-white">{currentMonthlyRate.toFixed(2)}%</span>
                         <span className="text-xs text-slate-500 mb-1">a.m.</span>
                      </div>
                      <div className="flex items-center gap-2 text-xs">
                         <span className="text-slate-400">Meta: <span className="text-cyan-400">{caminhoMetricas.taxa}%</span></span>
                         <span className="w-1 h-1 bg-slate-600 rounded-full"/>
                         <span className="text-slate-400">CDI: <span className="text-slate-300">{refCDI.toFixed(2)}%</span></span>
                      </div>
                      <div className="w-full h-2 bg-slate-700/50 rounded-full overflow-hidden relative">
                         {/* Marker for Target */}
                         <div className="absolute top-0 bottom-0 w-0.5 bg-cyan-400 z-10" style={{ left: '60%' }} title="Meta" />
                         <div className={cn("h-full rounded-full transition-all duration-1000", performanceGap >= 0 ? "bg-purple-500" : "bg-red-500")} style={{ width: '60%' }} /> 
                      </div>
                      <span className={cn("text-xs font-medium block text-right", performanceGap >= 0 ? "text-emerald-400" : "text-red-400")}>
                          {performanceGap >= 0 ? `+${performanceGap.toFixed(2)}% acima da meta` : `${performanceGap.toFixed(2)}% abaixo da meta`}
                      </span>
                   </div>
                </div>

                {/* NEW: SMART NEXT STEP CTA */}
                <div className={cn("w-full p-4 rounded-xl border flex flex-col md:flex-row items-center justify-between gap-4 mb-6 transition-all", smartAction.color)}>
                   <div className="flex items-center gap-4">
                      <div className="p-3 rounded-full bg-white/10 shrink-0">
                         <AlertTriangle className="w-6 h-6" />
                      </div>
                      <div>
                         <div className="flex items-center gap-2 mb-1">
                            <span className="text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-white/20">Prioridade {smartAction.priority}</span>
                            <h3 className="font-bold text-lg">{smartAction.title}</h3>
                         </div>
                         <p className="text-sm opacity-90">{smartAction.desc}</p>
                      </div>
                   </div>
                   <Button className="shrink-0 bg-white/10 hover:bg-white/20 text-white border border-white/20 shadow-lg whitespace-nowrap">
                      {smartAction.action} <ArrowRight className="w-4 h-4 ml-2" />
                   </Button>
                </div>

                {/* GRADIENT LINE AT BOTTOM */}
                <div className={cn(
                  "absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-cyan-500 via-blue-500 to-transparent transition-opacity duration-300",
                  scrollDirection === 'down' ? 'opacity-0' : 'opacity-100'
                )} />
              </div>

              {/* SCROLLABLE ROWS */}
              <div className="relative z-10 space-y-12 pb-20">
                
                {/* Row 1: Sprint & Weekly Progress (Combined) */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" data-row="sua-sprint">
                   <div className="lg:col-span-2 space-y-4">
                      <div className="flex items-center gap-3 p-3 rounded-lg bg-cyan-500/5 border border-cyan-500/10">
                          <div className="w-1 h-8 rounded-full bg-cyan-500/30" />
                          <p className="text-xs text-slate-400">
                              Esta sprint é gerada a partir do caminho <span className="text-cyan-400 font-bold uppercase">{caminhoSelecionado}</span> e dos seus gaps deste mês.
                          </p>
                      </div>
                      
                      <div className="grid gap-3">
                         {SPRINT_TASKS.slice(0, 3).map((task) => (
                            <div key={task.id} onClick={() => setSelectedCard(task)} className="p-4 rounded-xl bg-slate-800/40 border border-white/5 hover:border-cyan-500/30 hover:bg-slate-800/60 transition-all cursor-pointer flex items-center justify-between group">
                               <div className="flex items-start gap-3">
                                  <div className={cn("w-2 h-2 rounded-full mt-2", task.status === 'done' ? 'bg-emerald-500' : 'bg-amber-500')} />
                                  <div>
                                     <h4 className="font-semibold text-slate-200 group-hover:text-cyan-300 transition-colors">{task.title}</h4>
                                     <p className="text-xs text-slate-500">{task.description}</p>
                                  </div>
                               </div>
                               <div className="flex items-center gap-3">
                                  <span className="text-xs bg-black/30 px-2 py-1 rounded text-slate-400">{task.time}</span>
                                  <ChevronRight className="w-4 h-4 text-slate-600 group-hover:text-cyan-400" />
                               </div>
                            </div>
                         ))}
                      </div>
                   </div>

                   {/* Weekly Progress Widget */}
                   <div className="p-5 rounded-2xl bg-gradient-to-b from-slate-800/40 to-slate-900/40 border border-white/5 backdrop-blur-sm flex flex-col justify-between">
                      <div>
                         <h3 className="font-bold text-white mb-4 flex items-center gap-2"><Calendar className="w-4 h-4 text-cyan-400"/> Progresso Semanal</h3>
                         <div className="grid grid-cols-7 gap-1 mb-4">
                            {['S', 'T', 'Q', 'Q', 'S', 'S', 'D'].map((d, i) => (
                               <div key={i} className="flex flex-col items-center gap-2">
                                  <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold border transition-all", 
                                     weeklyProgress[i] ? "bg-emerald-500/20 border-emerald-500/50 text-emerald-400" : "bg-slate-800 border-white/5 text-slate-500"
                                  )}>
                                     {weeklyProgress[i] ? <Check className="w-4 h-4" /> : i === 3 ? <Clock className="w-4 h-4 animate-pulse text-amber-400" /> : <span className="w-1 h-1 bg-slate-600 rounded-full" />}
                                  </div>
                                  <span className="text-[10px] text-slate-600 font-bold">{d}</span>
                               </div>
                            ))}
                         </div>
                      </div>
                      <div>
                         <div className="flex justify-between text-xs mb-2">
                            <span className="text-slate-400">42% da semana</span>
                            <span className="text-cyan-400">3/7 dias</span>
                         </div>
                         <Progress value={42} className="h-1.5 bg-slate-800" indicatorClassName="bg-cyan-500" />
                         <p className="text-xs text-slate-500 mt-3 text-center">Próximo check-in: <span className="text-white">Sexta-feira</span></p>
                      </div>
                   </div>
                </div>

                {/* Row 2: Badges & Achievements */}
                <CarouselRow 
                   title="Conquistas & Medalhas" 
                   icon={Trophy} 
                   iconColor="text-amber-400" 
                   dataRowId="badges"
                >
                   {BADGES.map((badge) => (
                      <div key={badge.id} className={cn(
                         "snap-start shrink-0 min-w-[200px] p-5 rounded-xl border backdrop-blur-sm flex flex-col items-center text-center gap-3 transition-all",
                         badge.unlocked 
                            ? "bg-gradient-to-b from-amber-500/10 to-transparent border-amber-500/20 shadow-[0_0_15px_rgba(245,158,11,0.1)]" 
                            : "bg-white/5 border-white/5 opacity-50 grayscale"
                      )}>
                         <div className={cn("p-3 rounded-full", badge.unlocked ? "bg-amber-500/20 text-amber-400" : "bg-slate-800 text-slate-600")}>
                            <badge.icon className="w-8 h-8" />
                         </div>
                         <div>
                            <h4 className="font-bold text-sm text-slate-200">{badge.title}</h4>
                            <p className="text-[10px] text-slate-400 mt-1 leading-tight">{badge.description}</p>
                         </div>
                         {badge.unlocked ? 
                            <span className="text-[10px] font-bold text-emerald-400 flex items-center gap-1 mt-auto"><Unlock className="w-3 h-3"/> Desbloqueado</span> : 
                            <span className="text-[10px] font-bold text-slate-600 flex items-center gap-1 mt-auto"><Lock className="w-3 h-3"/> Bloqueado</span>
                         }
                      </div>
                   ))}
                </CarouselRow>

                 {/* Row 4: Victory Timeline */}
                 <div className="space-y-4" data-row="victory-timeline">
                    <h2 className="text-lg md:text-xl font-semibold text-slate-200 flex items-center gap-2 px-1">
                       <Flag className="h-6 w-6 text-emerald-400" /> Linha do Tempo de Vitórias
                    </h2>
                    <div className="bg-slate-800/30 border border-white/5 rounded-2xl p-6 relative overflow-hidden">
                       <div className="absolute left-6 top-6 bottom-6 w-0.5 bg-gradient-to-b from-emerald-500/50 to-transparent" />
                       <div className="space-y-6 relative z-10">
                          {VICTORIES.map((vic) => (
                             <div key={vic.id} className="flex items-center gap-4 group">
                                <div className="w-12 h-12 rounded-full bg-slate-900 border border-emerald-500/30 flex items-center justify-center shrink-0 z-10 group-hover:scale-110 transition-transform shadow-lg shadow-emerald-900/20">
                                   <vic.icon className="w-5 h-5 text-emerald-400" />
                                </div>
                                <div className="flex-1 p-3 rounded-lg bg-white/5 border border-white/5 hover:bg-white/10 transition-colors flex justify-between items-center">
                                   <div>
                                      <h4 className="font-bold text-slate-200">{vic.title}</h4>
                                      <span className="text-xs text-slate-500">{vic.date}</span>
                                   </div>
                                   <Button size="icon" variant="ghost" className="text-slate-400 hover:text-white opacity-0 group-hover:opacity-100 transition-opacity">
                                      <Share2 className="w-4 h-4" />
                                   </Button>
                                </div>
                             </div>
                          ))}
                       </div>
                    </div>
                 </div>

                {/* Row 5: Performance & Alocação */}
                <CarouselRow 
                  title="Performance & Alocação" 
                  icon={BarChart3} 
                  iconColor="text-purple-400"
                >
                    {PERFORMANCE_CARDS.map((card) => (
                      <div 
                        key={card.id} 
                        onClick={() => setSelectedCard(card)}
                        className="snap-start shrink-0 min-w-[280px] md:min-w-[300px] lg:min-w-[320px] p-5 rounded-2xl bg-slate-800/40 border border-white/10 backdrop-blur-sm hover:border-purple-500/30 hover:shadow-lg hover:shadow-purple-500/10 hover:-translate-y-1 transition-all duration-300 cursor-pointer group/card flex flex-col justify-between min-h-[180px] space-y-2"
                      >
                        <div>
                            <h3 className={TYPO.LEVEL_A}>
                              {card.title}
                            </h3>
                            <div className="flex items-baseline gap-2 mb-2">
                              <span className={TYPO.LEVEL_D}>{card.value}</span>
                            </div>
                        </div>
                        <div className="flex items-center justify-between pt-4 border-t border-white/5">
                            <div className="flex items-center gap-2">
                              <div className={cn("w-2 h-2 rounded-full shadow-[0_0_8px]", card.dotColor, card.statusLabel === 'OK' ? 'shadow-emerald-500/50' : card.statusLabel === 'Atenção' ? 'shadow-amber-500/50' : 'shadow-blue-500/50')} />
                              <span className="text-xs text-slate-400">{card.statusLabel}</span>
                            </div>
                            <ArrowRight className="w-4 h-4 text-slate-600 group-hover/card:text-white transition-colors opacity-0 group-hover/card:opacity-100" />
                        </div>
                      </div>
                    ))}
                </CarouselRow>

                {/* Row 6: Impostos */}
                <CarouselRow 
                  title="Impostos & Eficiência" 
                  icon={Shield} 
                  iconColor="text-emerald-400"
                >
                    {TAX_CARDS.map((card) => (
                      <div 
                        key={card.id} 
                        onClick={() => setSelectedCard(card)}
                        className="snap-start shrink-0 min-w-[280px] md:min-w-[300px] lg:min-w-[320px] p-5 rounded-2xl bg-slate-800/40 border border-white/10 backdrop-blur-sm hover:border-emerald-500/30 hover:shadow-lg hover:shadow-emerald-500/10 hover:-translate-y-1 transition-all duration-300 cursor-pointer group/card flex flex-col justify-between min-h-[180px] space-y-2"
                      >
                        <div>
                            <div className="flex justify-between items-start mb-3">
                              <h3 className={TYPO.LEVEL_A}>{card.title}</h3>
                              <div className={cn("w-2 h-2 rounded-full mt-2", card.dotColor)} />
                            </div>
                            <div className={cn(TYPO.LEVEL_D, "my-2")}>{card.value}</div>
                        </div>
                        <div className="flex items-center gap-2 pt-4 border-t border-white/5">
                            <span className="text-xs text-slate-400">{card.statusLabel}</span>
                        </div>
                      </div>
                    ))}
                    {/* Disclaimer Card */}
                    <div className="snap-start shrink-0 min-w-[240px] p-6 flex items-center justify-center text-center h-[180px] rounded-2xl border border-white/5 bg-white/5">
                      <p className="text-xs text-slate-500 italic max-w-[200px] leading-relaxed">
                          "Sugestões são educativas; decisões finais dependem do seu contexto e regras vigentes."
                      </p>
                    </div>
                </CarouselRow>

                {/* Row 7: Calendário Visual (Replaces Timeline) */}
                <section className="space-y-6" data-row="timeline">
                   <div className="flex items-center justify-between px-1">
                     <h2 className="text-lg md:text-xl font-semibold text-slate-200 flex items-center gap-2">
                        <CalendarDays className="h-6 w-6 text-cyan-400" /> Seu Calendário Financeiro
                     </h2>
                     <div className="flex items-center gap-2">
                        <button onClick={() => changeMonth(-1)} className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-colors">
                           <ChevronLeft className="w-4 h-4" />
                        </button>
                        <span className="text-sm font-bold text-white min-w-[100px] text-center capitalize">
                           {currentMonth.toLocaleString('pt-BR', { month: 'long', year: 'numeric' })}
                        </span>
                        <button onClick={() => changeMonth(1)} className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-colors">
                           <ChevronRight className="w-4 h-4" />
                        </button>
                        <Button 
                          size="sm" 
                          variant="outline" 
                          className="ml-2 text-xs h-8 border-white/10 hover:bg-white/10"
                          onClick={() => setCurrentMonth(new Date())}
                        >
                           Hoje
                        </Button>
                     </div>
                   </div>

                   <div className="bg-slate-800/30 border border-white/5 rounded-2xl p-6 backdrop-blur-sm">
                      {/* Calendar Grid */}
                      <div className="grid grid-cols-7 gap-px bg-slate-700/30 rounded-lg overflow-hidden border border-slate-700/30">
                         {/* Weekday Headers */}
                         {['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].map(day => (
                            <div key={day} className="bg-slate-800/80 p-3 text-center text-xs font-bold text-slate-500 uppercase tracking-wider">
                               {day}
                            </div>
                         ))}
                         
                         {/* Empty cells for days before start of month */}
                         {Array.from({ length: getFirstDayOfMonth(currentMonth) }).map((_, i) => (
                            <div key={`empty-${i}`} className="bg-slate-900/40 min-h-[100px]" />
                         ))}

                         {/* Days */}
                         {Array.from({ length: getDaysInMonth(currentMonth) }).map((_, i) => {
                            const day = i + 1;
                            const today = isToday(day);
                            const events = getEventsForDate(day);
                            const hasEvents = events.length > 0;

                            return (
                               <div 
                                  key={day} 
                                  className={cn(
                                     "bg-slate-900/60 min-h-[100px] p-2 relative group hover:bg-slate-800/60 transition-colors border-t border-l border-white/5",
                                     today && "bg-cyan-500/10 shadow-[inset_0_0_20px_rgba(6,182,212,0.1)]",
                                     hasEvents && "bg-slate-800/40"
                                  )}
                               >
                                  <span className={cn(
                                     "text-xs font-bold block mb-2",
                                     today ? "text-cyan-400 bg-cyan-500/20 px-2 py-0.5 rounded-md w-fit" : "text-slate-500"
                                  )}>
                                     {day}
                                  </span>
                                  
                                  <div className="space-y-1.5">
                                     {events.slice(0, 3).map((ev, idx) => (
                                        <div key={idx} className="flex items-center gap-1.5 group/event cursor-help">
                                           <div className={cn(
                                              "w-2 h-2 rounded-full",
                                              ev.type === 'meta' ? "bg-emerald-500 shadow-[0_0_5px_rgba(16,185,129,0.5)]" :
                                              ev.type === 'alerta' ? "bg-red-500 shadow-[0_0_5px_rgba(239,68,68,0.5)]" :
                                              "bg-amber-500 shadow-[0_0_5px_rgba(245,158,11,0.5)]"
                                           )} />
                                           <span className="text-[10px] text-slate-300 truncate max-w-[80px] group-hover/event:text-white transition-colors">
                                              {ev.title}
                                           </span>
                                           
                                           {/* Tooltip */}
                                           <div className="absolute left-1/2 -translate-x-1/2 bottom-full mb-2 w-48 bg-slate-900 border border-white/10 rounded-lg p-3 shadow-xl z-50 hidden group-hover/event:block pointer-events-none">
                                              <div className="flex items-center gap-2 mb-1">
                                                 <div className={cn("w-2 h-2 rounded-full", ev.type === 'meta' ? "bg-emerald-500" : ev.type === 'alerta' ? "bg-red-500" : "bg-amber-500")} />
                                                 <span className="font-bold text-xs text-white">{ev.title}</span>
                                              </div>
                                              <p className="text-[10px] text-slate-400">{ev.descricao}</p>
                                           </div>
                                        </div>
                                     ))}
                                     {events.length > 3 && (
                                        <span className="text-[10px] text-slate-500 pl-3.5 block">+{events.length - 3} mais</span>
                                     )}
                                  </div>
                               </div>
                            );
                         })}
                      </div>

                      {/* Legend & Action */}
                      <div className="mt-6 pt-6 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-4">
                         <div className="flex items-center gap-4 text-xs text-slate-400">
                            <div className="flex items-center gap-1.5">
                               <div className="w-2 h-2 rounded-full bg-emerald-500" /> Meta Importante
                            </div>
                            <div className="flex items-center gap-1.5">
                               <div className="w-2 h-2 rounded-full bg-amber-500" /> Atenção
                            </div>
                            <div className="flex items-center gap-1.5">
                               <div className="w-2 h-2 rounded-full bg-red-500" /> Alerta/Vencimento
                            </div>
                         </div>
                         <Button className="w-full md:w-auto bg-slate-700/50 hover:bg-slate-700 text-white border border-white/10">
                            + Adicionar Evento
                         </Button>
                      </div>
                   </div>
                </section>
              </div>
          </div>
      </div>
    </div>
  );
}
