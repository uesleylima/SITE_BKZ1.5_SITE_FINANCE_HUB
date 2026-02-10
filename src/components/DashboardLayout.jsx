
import React, { useState, useRef } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { 
  Sparkles, ClipboardList, CalendarCheck, LineChart, TrendingUp, Zap, Rocket, Eye, 
  BarChart3, BookOpen, Settings, User, Wallet, Target, CreditCard, LogOut, 
  ChevronDown, ChevronRight, Home, Loader2, PieChart, Building, Briefcase, 
  FileText, BrainCircuit, Flag, Star, LayoutGrid, Receipt, Heart, Shield, Users, Calendar, Gauge
} from 'lucide-react';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';

import TopBar from '@/components/TopBar';
import Breadcrumb from '@/components/Breadcrumb';
import SectionLabel from '@/components/sidebar/SectionLabel';
import MegaBotaoSafra from '@/components/sidebar/MegaBotaoSafra';
import MegaBotaoSimulador from '@/components/sidebar/MegaBotaoSimulador';
import { useSidebarState } from '@/hooks/useSidebarState';
import { cn } from '@/lib/utils';

// Helper component for Sidebar Items
const NavItem = ({ icon: Icon, label, path, isActive, onClick, className }) => (
  <Link 
    to={path}
    onClick={onClick}
    className={cn(
      "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 group relative",
      isActive 
        ? "shadow-sm" 
        : "sidebar-hover-cyan", 
      className
    )}
    style={{
      backgroundColor: isActive ? 'var(--primary)' : 'transparent',
      color: isActive ? '#ffffff' : 'var(--text-2)',
    }}
  >
    {Icon && <Icon className="w-4 h-4" style={{ color: isActive ? '#ffffff' : 'var(--text-muted)' }} />}
    <span className="truncate">{label}</span>
    {isActive && (
      <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-white/20 rounded-r-full" />
    )}
  </Link>
);

// Helper for Expandable Groups
const NavGroup = ({ icon: Icon, label, isOpen, onToggle, children, isActiveGroup }) => (
  <div className="space-y-1">
    <button
      onClick={onToggle}
      className={cn(
        "w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-200",
        "sidebar-hover-cyan" 
      )}
      style={{
        backgroundColor: isActiveGroup ? 'var(--surface)' : 'transparent',
        color: isActiveGroup ? 'var(--text)' : 'var(--text-2)',
      }}
    >
      <div className="flex items-center gap-3">
        {Icon && <Icon className="w-4 h-4" style={{ color: isActiveGroup ? 'var(--primary)' : 'var(--text-muted)' }} />}
        <span>{label}</span>
      </div>
      {isOpen ? <ChevronDown className="w-4 h-4" style={{ color: 'var(--text-muted)' }} /> : <ChevronRight className="w-4 h-4" style={{ color: 'var(--text-muted)' }} />}
    </button>
    
    <div className={cn(
      "grid transition-all duration-300 ease-in-out pl-4 ml-4",
      isOpen ? "grid-rows-[1fr] opacity-100 py-1" : "grid-rows-[0fr] opacity-0 py-0 overflow-hidden"
    )} style={{ borderLeft: '1px solid var(--border)' }}>
      <div className="overflow-hidden space-y-1 min-h-0">
        {children}
      </div>
    </div>
  </div>
);

export default function DashboardLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const sidebarRef = useRef(null);
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const location = useLocation();
  
  // Determine if we are on a cockpit route for full-screen layout
  const isCockpitRoute = location.pathname.startsWith('/cockpit');

  // Use our new custom hook for state
  const { expandedGroups, toggleGroup, getActiveItem } = useSidebarState();
  const activeItemId = getActiveItem();
  const isAdmin = user?.email?.includes('admin') || true; 

  const getUserInitials = () => {
    if (!user?.email) return 'U';
    return user.email.substring(0, 2).toUpperCase();
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: 'var(--bg)' }}>
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-12 w-12 animate-spin" style={{ color: 'var(--primary)' }} />
          <p className="font-medium" style={{ color: 'var(--text-2)' }}>Carregando seu perfil...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen transition-colors duration-300 pt-16" style={{ backgroundColor: 'var(--bg)' }}>
        <div className="fixed top-0 left-0 right-0 z-50">
          <TopBar 
              toggleSidebar={() => setSidebarOpen(!sidebarOpen)} 
              mobileMenuOpen={sidebarOpen}
          />
        </div>

        <div className="flex">
          <aside
              className={cn(
                "fixed inset-y-0 left-0 z-40 w-[300px] shrink-0 border-r flex flex-col h-screen transition-transform duration-300 ease-in-out pt-16",
                sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
              )}
              style={{ 
                backgroundColor: 'var(--bg-2)', 
                borderColor: 'var(--border)' 
              }}
          >
              <div 
                ref={sidebarRef}
                className="flex-1 overflow-y-auto custom-scrollbar pt-4 pb-4 px-3 space-y-1"
              >
                {/* Home */}
                <NavItem 
                  icon={Home} 
                  label="Home" 
                  path="/dashboard" 
                  isActive={activeItemId === 'home'}
                />

                {/* --- GRUPO PRINCIPAL: PRIMEIROS PASSOS --- */}
                <NavGroup
                  icon={Sparkles}
                  label="Primeiros passos"
                  isOpen={expandedGroups['primeiros-passos']}
                  onToggle={() => toggleGroup('primeiros-passos')}
                  isActiveGroup={expandedGroups['primeiros-passos']}
                >
                    {/* SUBGRUPO: Diagnóstico Financeiro */}
                    <NavGroup
                      icon={ClipboardList}
                      label="Diagnóstico financeiro"
                      isOpen={expandedGroups['diagnostico-financeiro']}
                      onToggle={() => toggleGroup('diagnostico-financeiro')}
                      isActiveGroup={expandedGroups['diagnostico-financeiro']}
                    >
                         <NavItem icon={User} label="Entendendo você" path="/jornada-r1/entendendo-voce" isActive={activeItemId === 'r1-entendendo-voce'} />
                         <NavItem icon={TrendingUp} label="Seus Investimentos" path="/jornada-r1/investimentos" isActive={activeItemId === 'r1-investimentos'} />
                    </NavGroup>

                    {/* SUBGRUPO: Plano Financeiro */}
                    <NavGroup
                      icon={CalendarCheck}
                      label="Plano financeiro"
                      isOpen={expandedGroups['planejamento-financeiro']}
                      onToggle={() => toggleGroup('planejamento-financeiro')}
                      isActiveGroup={expandedGroups['planejamento-financeiro']}
                    >
                         <NavItem icon={Target} label="Metas financeiras" path="/planejamento/metas" isActive={activeItemId === 'metas-financeiras'} />
                         <NavItem icon={Wallet} label="Finanças pessoais" path="/financas/dashboard" isActive={activeItemId === 'financas-pessoais'} />
                    </NavGroup>

                    {/* SUBGRUPO: Resumo Financeiro */}
                    <NavGroup
                      icon={LineChart}
                      label="Resumo financeiro"
                      isOpen={expandedGroups['resumo-financeiro']}
                      onToggle={() => toggleGroup('resumo-financeiro')}
                      isActiveGroup={expandedGroups['resumo-financeiro']}
                    >
                         <NavItem icon={BarChart3} label="Resumo geral" path="/resumo-financeiro" isActive={activeItemId === 'resumo-geral'} />
                    </NavGroup>
                </NavGroup>
                
                {/* --- NEW SECTION: COCKPIT --- */}
                <div className="my-2 border-t border-[var(--border)]" />
                <SectionLabel label="Cockpit" />
                
                <div className="space-y-1">
                   <button
                      onClick={() => toggleGroup('cockpit-jornada')}
                      className={cn(
                        "w-full flex items-center justify-between px-3 py-3 rounded-xl text-sm font-bold transition-all duration-300",
                        "bg-gradient-to-r from-cyan-50 to-blue-50 border border-cyan-200 text-cyan-900 shadow-sm hover:shadow-md hover:from-cyan-100 hover:to-blue-100"
                      )}
                    >
                      <div className="flex items-center gap-3">
                        <Rocket className="w-5 h-5 text-cyan-600" />
                        <span>Cockpit da Jornada</span>
                      </div>
                      {expandedGroups['cockpit-jornada'] ? 
                        <ChevronDown className="w-4 h-4 text-cyan-500" /> : 
                        <ChevronRight className="w-4 h-4 text-cyan-500" />
                      }
                    </button>
                    
                    <div className={cn(
                      "grid transition-all duration-300 ease-in-out pl-2",
                      expandedGroups['cockpit-jornada'] ? "grid-rows-[1fr] opacity-100 py-1" : "grid-rows-[0fr] opacity-0 py-0 overflow-hidden"
                    )}>
                      <div className="overflow-hidden space-y-1 min-h-0 pl-2 border-l-2 border-cyan-100 ml-3">
                        <Link 
                          to="/cockpit/plano-execucao"
                          className={cn(
                            "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 hover:bg-cyan-50 hover:text-cyan-700",
                            activeItemId === 'plano-execucao' ? "text-cyan-700 bg-cyan-50" : "text-slate-600"
                          )}
                        >
                          <Gauge className="w-4 h-4 inline mr-2" />
                          <span>Plano de Execução</span>
                        </Link>
                      </div>
                    </div>
                </div>

                <SectionLabel label="Investimentos" />

                {/* Quero Investir */}
                <NavGroup
                   icon={TrendingUp}
                   label="Quero investir"
                   isOpen={expandedGroups['quero-investir']}
                   onToggle={() => toggleGroup('quero-investir')}
                   isActiveGroup={['investimento-geral', 'melhores-oportunidades'].includes(activeItemId)}
                >
                   <NavItem icon={Star} label="Escolher Melhores Investimentos" path="/investimentos/melhores-oportunidades" isActive={activeItemId === 'melhores-oportunidades'} />
                </NavGroup>

                {/* Renda Variável */}
                <NavGroup
                   icon={Rocket}
                   label="Renda Variável"
                   isOpen={expandedGroups['acelerador-investimentos']}
                   onToggle={() => toggleGroup('acelerador-investimentos')}
                   isActiveGroup={['renda-variavel-bolsa', 'swing-trade', 'mesa-de-operacoes'].includes(activeItemId)}
                >
                   <NavItem icon={Zap} label="Mesa de Operações" path="/mesa-de-operacoes" isActive={activeItemId === 'mesa-de-operacoes'} />
                   <NavItem icon={BarChart3} label="Swing Trade" path="/trade/swing-trade" isActive={activeItemId === 'swing-trade'} />
                </NavGroup>

                <SectionLabel label="Crédito e Empréstimos" />

                {/* Crédito */}
                <NavGroup
                    icon={CreditCard}
                    label="Crédito"
                    isOpen={expandedGroups['credito']}
                    onToggle={() => toggleGroup('credito')}
                    isActiveGroup={activeItemId === 'opcoes-credito'}
                >
                    <NavItem icon={CreditCard} label="Opções de crédito" path="/credito" isActive={activeItemId === 'opcoes-credito'} />
                </NavGroup>
                
                <SectionLabel label="Família" />

                {/* SAÚDE & FAMÍLIA SECTION */}
                <NavGroup
                    icon={Heart}
                    label="Saúde & Família"
                    isOpen={expandedGroups['saude-familia']}
                    onToggle={() => toggleGroup('saude-familia')}
                    isActiveGroup={activeItemId?.startsWith('saude-familia')}
                >
                    <NavItem icon={Eye} label="Visão Geral" path="/saude-familia" isActive={activeItemId === 'saude-familia-overview'} />
                    <NavItem icon={Heart} label="Plano de Saúde" path="/saude-familia/plano-saude" isActive={activeItemId === 'saude-familia-plano'} />
                    <NavItem icon={Shield} label="Seguros" path="/saude-familia/seguros" isActive={activeItemId === 'saude-familia-seguros'} />
                    <NavItem icon={Users} label="Família & Dependentes" path="/saude-familia/familia-dependentes" isActive={activeItemId === 'saude-familia-dependentes'} />
                    <NavItem icon={BookOpen} label="Educação" path="/saude-familia/educacao" isActive={activeItemId === 'saude-familia-educacao'} />
                    <NavItem icon={FileText} label="Sucessão & Documentos" path="/saude-familia/sucessao-documentos" isActive={activeItemId === 'saude-familia-sucessao'} />
                    <NavItem icon={Calendar} label="Calendário de Saúde" path="/saude-familia/calendario" isActive={activeItemId === 'saude-familia-calendario'} />
                </NavGroup>

                 {/* IR Inteligente */}
                <NavItem 
                    icon={Receipt} 
                    label="IR Inteligente" 
                    path="/ir-inteligente" 
                    isActive={activeItemId === 'ir-inteligente'}
                />

                <SectionLabel label="Solidez & Proteção" />
                
                {/* Solidez & Proteção Items Restored */}
                {/* Me ajude a avaliar */}
                <NavGroup
                    icon={Eye}
                    label="Avaliar Portfólio"
                    isOpen={expandedGroups['avaliar']}
                    onToggle={() => toggleGroup('avaliar')}
                    isActiveGroup={activeItemId === 'avaliacao-portfolio'}
                >
                     <NavItem icon={Eye} label="Avaliação de portfólio" path="/validador-investimento" isActive={activeItemId === 'avaliacao-portfolio'} />
                </NavGroup>

                {/* Portfólios recomendados */}
                <NavGroup
                    icon={PieChart}
                    label="Recomendações"
                    isOpen={expandedGroups['portfolios']}
                    onToggle={() => toggleGroup('portfolios')}
                    isActiveGroup={activeItemId === 'recomendacoes'}
                >
                    <NavItem icon={Flag} label="Carteiras Recomendadas" path="/para-carteiras" isActive={activeItemId === 'recomendacoes'} />
                </NavGroup>
                
                <SectionLabel label="Simuladores" />

                {/* SIMULATOR SECTION - Mega Button */}
                <div className="pt-2">
                   <MegaBotaoSimulador />
                </div>
                
                {/* Safra CTA */}
                <div className="px-1 py-2">
                  <MegaBotaoSafra />
                </div>

                {/* Footer Admin - CONSOLIDATED */}
                {isAdmin && (
                  <div className="mt-4 pt-4 pb-8 border-t" style={{ borderColor: 'var(--border)' }}>
                      <SectionLabel label="Administração" />
                      {/* Consolidated Admin Link */}
                      <NavItem icon={LayoutGrid} label="Central de Controle" path="/admin/central-controle" isActive={activeItemId === 'central-controle'} />
                  </div>
                )}
              </div>

              {/* User Profile Footer */}
              <div className="border-t p-4 shrink-0" style={{ backgroundColor: 'var(--bg-2)', borderColor: 'var(--border)' }}>
                 {/* Duplicate Logout Removed - Task 2 */}
                 <div className="flex items-center gap-3 w-full text-left outline-none p-2 rounded-lg transition-colors hover:bg-[var(--surface-hover)]">
                    <Avatar className="h-9 w-9 border-2" style={{ borderColor: 'var(--border)' }}>
                        <AvatarFallback style={{ backgroundColor: 'var(--primary)', color: 'white' }}>
                        {getUserInitials()}
                        </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                        <p className="font-montserrat font-700 text-sm truncate" style={{ color: 'var(--text)' }}>
                        {user?.email?.split('@')[0] || 'Usuário'}
                        </p>
                    </div>
                </div>
              </div>
          </aside>

          <div className="flex-1 min-w-0 flex flex-col w-full lg:pl-[300px]"> 
              <main className={cn(
                "w-full",
                isCockpitRoute ? "flex-1 h-screen overflow-hidden p-0" : "max-w-[1400px] mx-auto p-6 lg:p-8 pt-6 min-h-[calc(100vh-4rem)]"
              )}>
                {!isCockpitRoute && <Breadcrumb />}
                {children}
              </main>
          </div>
        </div>

        {sidebarOpen && (
          <div
            className="lg:hidden fixed inset-0 bg-black/60 z-30 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
        )}
    </div>
  );
}
