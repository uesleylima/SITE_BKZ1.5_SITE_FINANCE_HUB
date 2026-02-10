
import React from 'react';
import { Routes, Route, useNavigate, Outlet } from 'react-router-dom';
import { Card, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Bot, 
  Compass, 
  Map, 
  Zap, 
  Rocket, 
  ArrowRight, 
  Home,
  PiggyBank,
  TrendingUp,
  CreditCard,
  BarChart3,
  Target,
  LayoutGrid,
  Activity
} from 'lucide-react';
// Updated Imports to Canonical Path 'admin/'
import AdminSidebar from '@/components/admin/AdminSidebar';
import AdminTopBar from '@/components/admin/AdminTopBar';
import AdminPlaceholderPage from '@/components/admin/AdminPlaceholderPage';

// Legacy Components - Now imported from admin/ via bridge
import AdminCopilot from '@/components/admin/AdminCopilot';
import BussolaDashboard from '@/components/admin/BussolaDashboard';
import AdminMapaOportunidades from '@/components/admin/AdminMapaOportunidades';
import SwingTradeAdmin from '@/components/admin/SwingTradeAdmin'; 

// New Admin Components - All consolidated to admin/
import AdminDashboard from '@/components/admin/AdminDashboard';
import PrimeirosPassos from '@/components/admin/PrimeirosPassos';
import GerenciarJornadasR1 from '@/components/admin/GerenciarJornadasR1';
import GerenciarClientesSafras from '@/components/admin/GerenciarClientesSafras';
import IntegracaoPipedrive from '@/components/admin/IntegracaoPipedrive';
import PermissoesAcessos from '@/components/admin/PermissoesAcessos';
import SystemReports from '@/components/admin/SystemReports';
import GerenciarFases from '@/components/admin/GerenciarFases';
import ConfiguracoesAdminPage from '@/pages/Admin/ConfiguracoesAdmin';
import SystemDiagnostics from '@/pages/Admin/SystemDiagnostics';
import Timeline from '@/components/Timeline/Timeline'; 

const MainAdminGrid = () => {
  const navigate = useNavigate();

  const megaModules = [
    {
      category: "Controle Principal",
      items: [
        {
          title: "Home",
          description: "Página inicial da plataforma e visão geral.",
          icon: Home,
          path: "/admin/home",
          color: "text-slate-600",
          bg: "bg-slate-100",
          status: "Pronto"
        },
        {
          title: "Primeiros Passos",
          description: "Guia de início rápido e administração.",
          icon: Rocket,
          path: "/admin/primeiros-passos",
          color: "text-indigo-600",
          bg: "bg-indigo-100",
          status: "Ativo",
          highlight: true
        },
        {
          title: "Timeline e Atividades",
          description: "Visualize todas as atividades do sistema.",
          icon: Activity,
          path: "/admin/configuracoes/timeline",
          color: "text-blue-600",
          bg: "bg-blue-100",
          status: "Novo"
        }
      ]
    },
    {
      category: "Investimentos & Estratégia",
      items: [
        {
          title: "Quero Investir",
          description: "Guia para começar a investir e alocação.",
          icon: PiggyBank,
          path: "/admin/quero-investir",
          color: "text-emerald-600",
          bg: "bg-emerald-100",
          status: "Pronto"
        },
        {
          title: "Acelerador de Invest.",
          description: "Acelere seu crescimento financeiro.",
          icon: Zap,
          path: "/admin/acelerador-investimentos",
          color: "text-amber-600",
          bg: "bg-amber-100",
          status: "Pronto"
        },
        {
          title: "Alavancando Invest.",
          description: "Estratégias avançadas de alavancagem.",
          icon: TrendingUp,
          path: "/admin/alavancando-investimentos",
          color: "text-rose-600",
          bg: "bg-rose-100",
          status: "Pronto"
        },
        {
          title: "Portfólio Recomendado",
          description: "Recomendações personalizadas de carteira.",
          icon: Target,
          path: "/admin/portfolio-recomendado",
          color: "text-cyan-600",
          bg: "bg-cyan-100",
          status: "Pronto"
        }
      ]
    },
    {
      category: "Análise & Ferramentas",
      items: [
        {
          title: "Me Ajude a Avaliar",
          description: "Ferramentas de avaliação de ativos.",
          icon: BarChart3,
          path: "/admin/me-ajude-avaliar",
          color: "text-violet-600",
          bg: "bg-violet-100",
          status: "Pronto"
        },
        {
          title: "Conseguir Crédito",
          description: "Soluções e análise de crédito.",
          icon: CreditCard,
          path: "/admin/conseguir-credito",
          color: "text-blue-600",
          bg: "bg-blue-100",
          status: "Pronto"
        },
        {
          title: "Copilote",
          description: "Assistente IA e configurações de descoberta.",
          icon: Bot,
          path: "/admin/copilot",
          color: "text-purple-600",
          bg: "bg-purple-100",
          status: "Ativo"
        },
        {
          title: "Bússola do Investidor",
          description: "Diretrizes de mercado e macroeconomia.",
          icon: Compass,
          path: "/admin/bussola",
          color: "text-blue-600",
          bg: "bg-blue-100",
          status: "Ativo"
        },
        {
          title: "Mapa de Oportunidades",
          description: "Gestão das oportunidades ativas.",
          icon: Map,
          path: "/admin/mapa",
          color: "text-green-600",
          bg: "bg-green-100",
          status: "Ativo"
        }
      ]
    }
  ];

  return (
    <div className="p-8 min-h-screen bg-slate-50">
      <div className="admin-container-lg">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Configurações - Central de Controle</h1>
            <p className="text-slate-500">Gerencie todos os módulos da plataforma em um só lugar</p>
          </div>
          <div className="bg-white p-2 rounded-lg border shadow-sm flex items-center gap-2 text-sm text-slate-500">
            <LayoutGrid className="w-4 h-4" />
            <span>Visão Geral</span>
          </div>
        </div>

        <div className="space-y-10">
          {megaModules.map((section, idx) => (
            <div key={idx}>
              <h2 className="text-lg font-semibold text-slate-700 mb-4 flex items-center gap-2">
                <span className="w-1 h-6 bg-blue-500 rounded-full"></span>
                {section.category}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {section.items.map((module, mIdx) => (
                  <Card 
                    key={mIdx} 
                    className={`flex flex-col justify-between transition-all hover:shadow-lg hover:-translate-y-1 duration-300 ${module.highlight ? 'border-indigo-200 ring-1 ring-indigo-100 shadow-md' : 'border-slate-200'}`}
                  >
                    <CardHeader className="pb-2">
                      <div className="flex justify-between items-start mb-4">
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${module.bg} shadow-inner`}>
                          <module.icon className={`w-6 h-6 ${module.color}`} />
                        </div>
                        {module.status === "Pronto" && (
                          <Badge variant="outline" className="bg-slate-50 text-slate-500 border-slate-200 text-[10px] uppercase tracking-wide">
                            Pronto
                          </Badge>
                        )}
                        {module.status === "Ativo" && (
                          <Badge variant="outline" className="bg-green-50 text-green-600 border-green-200 text-[10px] uppercase tracking-wide">
                            Ativo
                          </Badge>
                        )}
                        {module.status === "Novo" && (
                          <Badge variant="outline" className="bg-blue-50 text-blue-600 border-blue-200 text-[10px] uppercase tracking-wide">
                            Novo
                          </Badge>
                        )}
                      </div>
                      <CardTitle className="text-lg font-bold text-slate-800">{module.title}</CardTitle>
                      <CardDescription className="text-sm mt-1 min-h-[40px]">{module.description}</CardDescription>
                    </CardHeader>
                    <CardFooter className="pt-4">
                      <Button 
                        onClick={() => navigate(module.path)} 
                        variant={module.highlight ? "default" : "outline"}
                        className={`w-full justify-between group ${module.highlight ? 'bg-indigo-600 hover:bg-indigo-700' : 'hover:bg-slate-50'}`}
                      >
                        Acessar
                        <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                      </Button>
                    </CardFooter>
                  </Card>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const NewAdminLayout = () => {
  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      <AdminSidebar />
      <div className="flex-1 overflow-auto flex flex-col lg:ml-64 transition-all duration-300">
        <Outlet />
      </div>
    </div>
  );
};

const GenericWrapper = ({ children, title, breadcrumbs }) => {
    return (
        <div className="min-h-screen bg-slate-50 flex flex-col">
            <AdminTopBar 
               title={title} 
               breadcrumbs={breadcrumbs || [{ label: 'Admin', path: '/admin' }, { label: title }]} 
            />
            <div className="flex-1 overflow-auto">
                {children}
            </div>
        </div>
    );
}

const TimelinePage = () => {
  return (
    <div className="flex flex-col min-h-screen">
       <AdminTopBar 
         title="Timeline" 
         breadcrumbs={[{ label: 'Admin', path: '/admin' }, { label: 'Configurações', path: '/admin/configuracoes' }, { label: 'Timeline' }]} 
       />
       <div className="p-8 admin-container-lg">
         <div>
           <h2 className="text-2xl font-bold text-slate-900">Timeline de Atividades</h2>
           <p className="text-slate-500">Histórico completo de eventos e ações do sistema.</p>
         </div>
         <Timeline />
       </div>
    </div>
  );
}

export default function AdminPanel() {
  return (
    <Routes>
      <Route index element={<MainAdminGrid />} />
      
      {/* Existing Functional Modules wrapped with new TopBar */}
      <Route path="copilot" element={<GenericWrapper title="Copilote"><AdminCopilot /></GenericWrapper>} />
      <Route path="bussola" element={<GenericWrapper title="Bússola do Investidor"><BussolaDashboard /></GenericWrapper>} />
      <Route path="mapa" element={<GenericWrapper title="Mapa de Oportunidades"><AdminMapaOportunidades /></GenericWrapper>} />
      <Route path="acelerador" element={<GenericWrapper title="Acelerador"><SwingTradeAdmin /></GenericWrapper>} />
      
      {/* New Placeholder Modules */}
      <Route path="home" element={<AdminPlaceholderPage title="Home" description="Página inicial e visão geral da plataforma" icon={Home} />} />
      <Route path="quero-investir" element={<AdminPlaceholderPage title="Quero Investir" description="Módulo de guia inicial e educação" icon={PiggyBank} />} />
      <Route path="acelerador-investimentos" element={<AdminPlaceholderPage title="Acelerador de Investimentos" description="Estratégias para acelerar o crescimento" icon={Zap} />} />
      <Route path="alavancando-investimentos" element={<AdminPlaceholderPage title="Alavancando Investimentos" description="Estratégias avançadas de alavancagem" icon={TrendingUp} />} />
      <Route path="conseguir-credito" element={<AdminPlaceholderPage title="Conseguir Crédito" description="Soluções de crédito e análise" icon={CreditCard} />} />
      <Route path="me-ajude-avaliar" element={<AdminPlaceholderPage title="Me Ajude a Avaliar" description="Ferramentas de valuation e análise de ativos" icon={BarChart3} />} />
      <Route path="portfolio-recomendado" element={<AdminPlaceholderPage title="Portfólio Recomendado" description="Gestão de carteiras recomendadas" icon={Target} />} />

      {/* New Admin Panel Routes - Uses new Sidebar Layout */}
      <Route element={<NewAdminLayout />}>
         <Route path="dashboard" element={<AdminDashboard />} />
         <Route path="primeiros-passos" element={<PrimeirosPassos />} />
         <Route path="jornadas" element={<GerenciarJornadasR1 />} />
         <Route path="clientes" element={<GerenciarClientesSafras />} />
         <Route path="pipedrive" element={<IntegracaoPipedrive />} />
         <Route path="fases" element={<GerenciarFases />} />
         <Route path="permissoes" element={<PermissoesAcessos />} />
         <Route path="relatorios" element={<SystemReports />} />
         <Route path="diagnostico" element={<SystemDiagnostics />} />
         
         {/* Updated Route for Configs */}
         <Route path="configuracoes" element={<ConfiguracoesAdminPage />} />
         <Route path="configuracoes/timeline" element={<TimelinePage />} />
      </Route>
    </Routes>
  );
}
