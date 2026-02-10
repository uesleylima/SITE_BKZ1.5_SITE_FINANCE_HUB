
import React, { Suspense, lazy } from 'react';
import { Navigate, Route, BrowserRouter as Router, Routes } from 'react-router-dom';

// ═══ CONTEXT PROVIDERS ═══
import { FabiProvider } from '@/contexts/FabiContext';
import { NotificationProvider } from '@/contexts/NotificationContext';
// Using consolidated contexts path
import { AuthProvider } from '@/contexts/SupabaseAuthContext';
import { ThemeProvider } from '@/contexts/ThemeContext';

// ═══ UI COMPONENTS ═══
import FabiChat from '@/components/fabi/FabiChat';
import FabiWidget from '@/components/fabi/FabiWidget';
import FullScreenLayout from '@/components/FullScreenLayout';
import ProtectedRoute from '@/components/ProtectedRoute';
import Redirect from '@/components/Redirect';
import { Toaster } from '@/components/ui/toaster';
import LoadingSpinner from '@/components/LoadingSpinner';

// ═══ STYLES ═══
import '@/styles/saude-familia-light.css';
import '@/styles/theme-variables.css';
import '@/styles/theme.css';

// ═══ CORE PAGES ═══
import ClienteBKZSafra from '@/pages/ClienteBKZSafra';
import Dashboard from '@/pages/Dashboard';
import FinancasPessoais from '@/pages/FinancasPessoais';
import Login from '@/pages/Login';
import PrimeirosPassos from '@/pages/PrimeirosPassos';
import ResumoFinanceiro from '@/pages/ResumoFinanceiro';

// ═══ R1 JOURNEY PAGES ═══
import JornadaR1Page from '@/pages/JornadaR1Page';
import SeuInvestimentos from '@/pages/SeuInvestimentos';
import UnderstandingYou from '@/pages/UnderstandingYou';

// ═══ PLANEJAMENTO PAGES ═══
import MetasObjetivos from '@/pages/MetasObjetivos';
import ParaCarteiras from '@/pages/ParaCarteiras';
import ParaSuaFamilia from '@/pages/ParaSuaFamilia';
import Planejamento from '@/pages/Planejamento';

// ═══ SAÚDE & FAMÍLIA PAGES ═══
import CalendarioSaudePage from '@/pages/SaudeFamilia/CalendarioSaudePage';
import EducacaoPage from '@/pages/SaudeFamilia/EducacaoPage';
import FamiliaDependentesPage from '@/pages/SaudeFamilia/FamiliaDependentesPage';
import PlanoSaudeWizard from '@/pages/SaudeFamilia/PlanoSaudeWizard';
import SaudeFamiliaOverview from '@/pages/SaudeFamilia/SaudeFamiliaOverview';
import SegurosPage from '@/pages/SaudeFamilia/SegurosPage';
import SucessaoDocumentosPage from '@/pages/SaudeFamilia/SucessaoDocumentosPage';

// ═══ LAZY LOADED PAGES (Code Splitting) ═══

// Admin & Config - UPDATED TO CANONICAL PATH 'admin/'
const AdminCentralControle = lazy(() => import('@/components/admin/AdminCentralControle'));
const NotificationSettings = lazy(() => import('@/pages/Admin/NotificationSettings'));
const SimuladorConfig = lazy(() => import('@/pages/Admin/SimuladorConfig'));
const SystemDiagnostics = lazy(() => import('@/pages/Admin/SystemDiagnostics'));
const TimelineAtividades = lazy(() => import('@/pages/Admin/TimelineAtividades'));

// Full Screen / Heavy Tools
const CockpitPlanoExecucao = lazy(() => import('@/pages/CockpitPlanoExecucao'));
const CreditViabilizer = lazy(() => import('@/pages/CreditViabilizer'));
const IrInteligente = lazy(() => import('@/pages/IrInteligente'));
const SimuladorDecisoes = lazy(() => import('@/pages/SimuladorDecisoes'));

// Investimentos / Bussola / Trade
const Acelerador = lazy(() => import('@/pages/Acelerador'));
const BussolaDoInvestidor = lazy(() => import('@/pages/BussolaDoInvestidor'));
const InvestimentosMelhoresOportunidades = lazy(() => import('@/pages/InvestimentosMelhoresOportunidades'));
const MapaOportunidades = lazy(() => import('@/pages/MapaOportunidades'));
const MesaDeOperacoes = lazy(() => import('@/pages/MesaDeOperacoes'));
const RendaVariavelBolsa = lazy(() => import('@/pages/RendaVariavelBolsa'));
const SwingTrade = lazy(() => import('@/pages/SwingTrade'));
const TradeView = lazy(() => import('@/pages/TradeView'));
const ValidadorInvestimento = lazy(() => import('@/pages/ValidadorInvestimento'));

// ═══ HELPER FUNCTIONS ═══
const PR = ({ children }) => (
  <ProtectedRoute>
    {children}
  </ProtectedRoute>
);

const PRNav = ({ to }) => (
  <ProtectedRoute>
    <Navigate to={to} replace />
  </ProtectedRoute>
);

// Suspense Wrapper Helper
const Suspended = ({ children }) => (
  <Suspense fallback={<LoadingSpinner fullScreen />}>
    {children}
  </Suspense>
);

function AppContent() {
  // Use generic context here if needed, but AuthProvider handles initialization
  return (
    <Router>
      <ThemeProvider>
        <NotificationProvider>
          <FabiProvider>
            <Routes>
              {/* ═══ LOGIN ═══ */}
              <Route path="/login" element={<Login />} />

              {/* ═══ FULL SCREEN ROUTES ═══ */}
              <Route path="/cockpit/plano-execucao" element={<PR><Suspended><CockpitPlanoExecucao /></Suspended></PR>} />
              <Route path="/simulador-decisoes" element={<PR><Suspended><SimuladorDecisoes /></Suspended></PR>} />
              <Route path="/ir-inteligente" element={<PR><FullScreenLayout><Suspended><IrInteligente /></Suspended></FullScreenLayout></PR>} />
              <Route path="/credito" element={<PR><FullScreenLayout><Suspended><CreditViabilizer /></Suspended></FullScreenLayout></PR>} />

              {/* ═══ MAIN DASHBOARD ROUTES ═══ */}
              <Route path="/primeiros-passos" element={<PR><PrimeirosPassos /></PR>} />
              <Route path="/dashboard" element={<PR><Dashboard /></PR>} />
              <Route path="/financas/dashboard" element={<PR><FinancasPessoais /></PR>} />
              <Route path="/financas/*" element={<Navigate to="/financas/dashboard" replace />} />
              <Route path="/resumo-financeiro" element={<PR><ResumoFinanceiro /></PR>} />
              <Route path="/cliente-bkz-safra" element={<PR><ClienteBKZSafra /></PR>} />

              {/* ═══ R1 JOURNEY ROUTES (CANONICAL) ═══ */}
              <Route path="/jornada-r1/entendendo-voce" element={<PR><UnderstandingYou /></PR>} />
              <Route path="/jornada-r1/investimentos" element={<PR><SeuInvestimentos /></PR>} />
              <Route path="/jornada-r1/:tipo" element={<PR><JornadaR1Page /></PR>} />

              {/* ═══ INVESTIMENTOS (Sidebar: Quero Investir) ═══ */}
              <Route path="/renda-variavel-bolsa" element={<PR><Suspended><RendaVariavelBolsa /></Suspended></PR>} />
              <Route path="/mesa-de-operacoes" element={<PR><Suspended><MesaDeOperacoes /></Suspended></PR>} />
              <Route path="/trade/swing-trade" element={<PR><Suspended><SwingTrade /></Suspended></PR>} />
              <Route path="/trade/:type" element={<PR><Suspended><TradeView /></Suspended></PR>} />
              <Route path="/bussola-investidor" element={<PR><Suspended><BussolaDoInvestidor /></Suspended></PR>} />
              <Route path="/mapa-oportunidades" element={<PR><Suspended><MapaOportunidades /></Suspended></PR>} />
              <Route path="/validador-investimento" element={<PR><Suspended><ValidadorInvestimento /></Suspended></PR>} />
              <Route path="/acelerador" element={<PR><Suspended><Acelerador /></Suspended></PR>} />
              <Route path="/investimentos/melhores-oportunidades" element={<PR><Suspended><InvestimentosMelhoresOportunidades /></Suspended></PR>} />

              {/* ═══ PLANEJAMENTO (Sidebar: Planejamento) ═══ */}
              <Route path="/planejamento" element={<PR><Planejamento /></PR>} />
              <Route path="/planejamento/metas" element={<PR><MetasObjetivos /></PR>} />
              <Route path="/para-sua-familia" element={<PR><ParaSuaFamilia /></PR>} />
              <Route path="/para-carteiras" element={<PR><ParaCarteiras /></PR>} />
              {/* Planejamento Sub-routes */}
              <Route path="/reserva-emergencia" element={<PR><Planejamento /></PR>} />
              <Route path="/realizar-sonho" element={<PR><Planejamento /></PR>} />
              <Route path="/trocar-carro" element={<PR><Planejamento /></PR>} />
              <Route path="/comprar-casa" element={<PR><Planejamento /></PR>} />
              <Route path="/fazer-viagem" element={<PR><Planejamento /></PR>} />
              <Route path="/escola-criancas" element={<PR><Planejamento /></PR>} />

              {/* ═══ SAÚDE & FAMÍLIA ROUTES ═══ */}
              <Route path="/saude-familia" element={<PR><SaudeFamiliaOverview /></PR>} />
              <Route path="/saude-familia/plano-saude" element={<PR><PlanoSaudeWizard /></PR>} />
              <Route path="/saude-familia/seguros" element={<PR><SegurosPage /></PR>} />
              <Route path="/saude-familia/familia-dependentes" element={<PR><FamiliaDependentesPage /></PR>} />
              <Route path="/saude-familia/educacao" element={<PR><EducacaoPage /></PR>} />
              <Route path="/saude-familia/sucessao-documentos" element={<PR><SucessaoDocumentosPage /></PR>} />
              <Route path="/saude-familia/calendario" element={<PR><CalendarioSaudePage /></PR>} />

              {/* ═══ ADMIN ROUTES ═══ */}
              <Route path="/admin/central-controle" element={<PR><Suspended><AdminCentralControle /></Suspended></PR>} />
              <Route path="/admin/simulador-configuracoes" element={<PR><Suspended><SimuladorConfig /></Suspended></PR>} />
              <Route path="/admin/configuracoes/notificacoes" element={<PR><Suspended><NotificationSettings /></Suspended></PR>} />
              <Route path="/admin/timeline-atividades" element={<PR><Suspended><TimelineAtividades /></Suspended></PR>} />
              <Route path="/admin/diagnostico" element={<PR><Suspended><SystemDiagnostics /></Suspended></PR>} />

              {/* ═══ LEGACY REDIRECTS (R1 Journey Consolidation) ═══ */}
              <Route path="/entendendo-voce" element={<PRNav to="/jornada-r1/entendendo-voce" />} />
              
              {/* Direct redirect for /investimentos to canonical route */}
              <Route path="/investimentos" element={<PRNav to="/jornada-r1/investimentos" />} />
              
              {/* Consolidated redirects to Jornada R1 Investimentos using PRNav */}
              {[
                "/investimento",
                "/quero-investir/investimento",
                "/diagnostico-financeiro/seus-investimentos",
                "/fases/investimentos",
              ].map((path) => (
                <Route key={path} path={path} element={<PRNav to="/jornada-r1/investimentos" />} />
              ))}

              {/* ═══ LEGACY REDIRECTS (Financeiro) ═══ */}
              {['/financas-pessoais', '/finanças-pessoais'].map((path) => (
                <Route key={path} path={path} element={<Redirect to="/financas/dashboard" />} />
              ))}

              {['/estrategia', '/estratégia', '/relatorios', '/relatórios'].map((path) => (
                <Route key={path} path={path} element={<Redirect to="/resumo-financeiro" />} />
              ))}

              {/* ═══ LEGACY REDIRECTS (Investimentos) ═══ */}
              {['/imoveis', '/imóveis'].map((path) => (
                <Route key={path} path={path} element={<Redirect to="/jornada-r1/investimentos?tab=imoveis" />} />
              ))}

              {['/negocios', '/negócios'].map((path) => (
                <Route key={path} path={path} element={<Redirect to="/jornada-r1/investimentos?tab=negocios" />} />
              ))}

              {/* ═══ LEGACY REDIRECTS (Plataforma) ═══ */}
              {['/entenda-a-plataforma', '/entenda-plataforma'].map((path) => (
                <Route key={path} path={path} element={<Redirect to="/dashboard" />} />
              ))}

              {['/objetivos'].map((path) => (
                <Route key={path} path={path} element={<Redirect to="/planejamento/metas" />} />
              ))}

              {/* ═══ LEGACY REDIRECTS (Alavancagem/Estratégias) ═══ */}
              {['/alavancagem', '/alavancagem/estrategias', '/alavancagem/estratégia', '/estrategias', '/estratégia'].map((path) => (
                <Route key={path} path={path} element={<Redirect to="/acelerador" />} />
              ))}

              {/* ═══ LEGACY REDIRECTS (Admin) ═══ */}
              <Route path="/admin" element={<PRNav to="/admin/central-controle" />} />
              <Route path="/admin/dashboard" element={<PRNav to="/admin/central-controle" />} />
              <Route path="/admin/configuracoes" element={<PRNav to="/admin/central-controle" />} />
              <Route path="/configuracoes/central-controle" element={<PRNav to="/admin/central-controle" />} />

              {/* ═══ DEFAULT ═══ */}
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
              <Route path="/" element={<Navigate to="/login" replace />} />
            </Routes>

            <FabiWidget />
            <FabiChat />
            <Toaster />
          </FabiProvider>
        </NotificationProvider>
      </ThemeProvider>
    </Router>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
