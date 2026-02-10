
import React from 'react';
import { Helmet } from 'react-helmet';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '@/components/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  LayoutDashboard, 
  TrendingUp, 
  PieChart, 
  Target, 
  Heart, 
  ArrowRight, 
  Wallet,
  ShieldCheck
} from 'lucide-react';
import { useAuth } from '@/contexts/SupabaseAuthContext';

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const modules = [
    {
      title: "Primeiros Passos",
      description: "Comece sua jornada financeira por aqui.",
      icon: LayoutDashboard,
      path: "/primeiros-passos",
      color: "text-blue-500",
      bg: "bg-blue-500/10"
    },
    {
      title: "Resumo Financeiro",
      description: "Visão consolidada do seu patrimônio e metas.",
      icon: PieChart,
      path: "/resumo-financeiro",
      color: "text-cyan-500",
      bg: "bg-cyan-500/10"
    },
    {
      title: "Meus Investimentos",
      description: "Gerencie sua carteira e ativos (Jornada R1).",
      icon: TrendingUp,
      path: "/jornada-r1/investimentos",
      color: "text-green-500",
      bg: "bg-green-500/10"
    },
    {
      title: "Planejamento",
      description: "Orçamento, metas e controle de despesas.",
      icon: Target,
      path: "/planejamento",
      color: "text-purple-500",
      bg: "bg-purple-500/10"
    },
    {
      title: "Saúde & Família",
      description: "Proteção familiar, seguros e sucessão.",
      icon: Heart,
      path: "/saude-familia",
      color: "text-red-500",
      bg: "bg-red-500/10"
    },
    {
      title: "Para Carteiras",
      description: "Análises e recomendações de portfólio.",
      icon: Wallet,
      path: "/para-carteiras",
      color: "text-amber-500",
      bg: "bg-amber-500/10"
    }
  ];

  return (
    <DashboardLayout>
      <Helmet>
        <title>Dashboard | Finance Hub</title>
      </Helmet>

      <div className="p-6 max-w-[1600px] mx-auto space-y-8">
        {/* Welcome Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
              Olá, {user?.user_metadata?.full_name?.split(' ')[0] || 'Investidor'}
            </h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1">
              Bem-vindo ao seu hub de inteligência financeira.
            </p>
          </div>
          <div className="flex gap-3">
            <Button onClick={() => navigate('/primeiros-passos')} className="bg-blue-600 hover:bg-blue-700">
              Começar Agora
            </Button>
          </div>
        </div>

        {/* Modules Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {modules.map((module, index) => (
            <Card 
              key={index} 
              className="hover:shadow-lg transition-all duration-300 cursor-pointer border-slate-200 dark:border-slate-800 group"
              onClick={() => navigate(module.path)}
            >
              <CardHeader className="flex flex-row items-center gap-4 pb-2">
                <div className={`p-3 rounded-xl ${module.bg} ${module.color} group-hover:scale-110 transition-transform duration-300`}>
                  <module.icon size={24} />
                </div>
                <div>
                  <CardTitle className="text-lg font-bold text-slate-900 dark:text-white">
                    {module.title}
                  </CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-slate-500 dark:text-slate-400 mb-4">
                  {module.description}
                </CardDescription>
                <div className="flex items-center text-sm font-medium text-blue-600 dark:text-blue-400 group-hover:translate-x-1 transition-transform">
                  Acessar <ArrowRight size={16} className="ml-1" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Quick Stats Placeholder */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="bg-gradient-to-br from-slate-900 to-slate-800 text-white border-none">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ShieldCheck className="text-green-400" /> Status da Conta
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between items-center border-b border-white/10 pb-2">
                  <span className="text-slate-300">Perfil de Investidor</span>
                  <span className="font-bold text-white">Moderado</span>
                </div>
                <div className="flex justify-between items-center border-b border-white/10 pb-2">
                  <span className="text-slate-300">Jornada R1</span>
                  <span className="font-bold text-yellow-400">Em andamento</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-300">Último Acesso</span>
                  <span className="font-mono text-sm text-slate-400">{new Date().toLocaleDateString()}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-dashed border-2 border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 flex items-center justify-center min-h-[200px]">
            <CardContent className="text-center">
              <p className="text-slate-400 font-medium">Mais widgets em breve...</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
