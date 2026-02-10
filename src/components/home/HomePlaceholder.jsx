
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import { 
  TrendingUp, 
  UserCircle, 
  FileText, 
  Wallet, 
  LayoutDashboard, 
  GitBranch, 
  Construction,
  ArrowRight,
  ShieldCheck
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export default function HomePlaceholder() {
  const navigate = useNavigate();

  const menuItems = [
    {
      title: "Jornada R1 • Investimentos",
      path: "/jornada-r1/investimentos",
      icon: TrendingUp,
      desc: "Gestão, alocação e evolução do seu patrimônio",
      color: "text-blue-600",
      bg: "bg-blue-50",
      border: "border-blue-100"
    },
    {
      title: "Jornada R1 • Entendendo Você",
      path: "/jornada-r1/entendendo-voce",
      icon: UserCircle,
      desc: "Perfil de investidor e preferências",
      color: "text-indigo-600",
      bg: "bg-indigo-50",
      border: "border-indigo-100"
    },
    {
      title: "Resumo Financeiro",
      path: "/resumo-financeiro",
      icon: FileText,
      desc: "Visão consolidada e métricas chave",
      color: "text-emerald-600",
      bg: "bg-emerald-50",
      border: "border-emerald-100"
    },
    {
      title: "Finanças Pessoais",
      path: "/financas/dashboard",
      icon: Wallet,
      desc: "Fluxo de caixa, receitas e despesas",
      color: "text-slate-600",
      bg: "bg-slate-50",
      border: "border-slate-100"
    },
    {
      title: "Cockpit • Plano de Execução",
      path: "/cockpit/plano-execucao",
      icon: LayoutDashboard,
      desc: "Gerenciamento tático de objetivos",
      color: "text-purple-600",
      bg: "bg-purple-50",
      border: "border-purple-100"
    },
    {
      title: "Simulador de Decisões",
      path: "/simulador-decisoes",
      icon: GitBranch,
      desc: "Projeção de cenários e trade-offs",
      color: "text-amber-600",
      bg: "bg-amber-50",
      border: "border-amber-100"
    }
  ];

  return (
    <div className="container mx-auto p-4 md:p-8 max-w-6xl space-y-8 animate-in fade-in duration-500">
      <Helmet>
        <title>Dashboard - BKZ Capital</title>
      </Helmet>
      
      {/* Construction Notice */}
      <Card className="border-amber-200 bg-amber-50/50 shadow-sm rounded-xl">
        <CardContent className="flex items-center gap-4 p-6">
          <div className="h-12 w-12 rounded-full bg-amber-100 flex items-center justify-center shrink-0">
            <Construction className="h-6 w-6 text-amber-600" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-amber-900">Estamos reconstruindo seu painel inicial</h2>
            <p className="text-sm text-amber-700 mt-1">
              O RG Financeiro e os widgets antigos foram desativados. 
              Utilize os atalhos abaixo para acessar as funcionalidades principais da nova arquitetura.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Main Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {menuItems.map((item, index) => {
          const Icon = item.icon;
          return (
            <Card 
              key={index}
              className={cn(
                "group hover:shadow-lg transition-all duration-300 cursor-pointer border-2 rounded-xl", 
                item.border
              )}
              onClick={() => navigate(item.path)}
            >
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className={cn("p-3 rounded-xl transition-colors group-hover:bg-white", item.bg)}>
                    <Icon className={cn("w-8 h-8", item.color)} />
                  </div>
                  <Button variant="outline" size="icon" className="opacity-0 group-hover:opacity-100 transition-opacity border-slate-200">
                    <ArrowRight className="w-4 h-4 text-slate-500" />
                  </Button>
                </div>
                
                <h3 className="text-lg font-bold text-slate-900 mb-2 group-hover:text-primary transition-colors">
                  {item.title}
                </h3>
                <p className="text-sm text-slate-500 leading-relaxed">
                  {item.desc}
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Quick Help / Info */}
      <div className="flex justify-center mt-12">
        <div className="flex items-center gap-2 text-sm text-slate-400 bg-slate-50 px-4 py-2 rounded-full">
          <ShieldCheck className="w-4 h-4" />
          <span>Ambiente Seguro • BKZ Capital</span>
        </div>
      </div>

    </div>
  );
}
