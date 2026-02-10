import React from 'react';
import { 
  LayoutDashboard, 
  Map, 
  Compass, 
  Rocket, 
  FileText, 
  Users, 
  Briefcase, 
  Link as LinkIcon, 
  Shield, 
  BarChart3, 
  Settings 
} from 'lucide-react';
import AdminModuleCard from './AdminModuleCard';

export default function AdminGrid() {
  const modules = [
    // Existing Modules (Simulated based on requirements)
    {
      title: "Dashboard Piloto",
      description: "Visão geral e métricas principais do sistema.",
      icon: LayoutDashboard,
      path: "/admin/dashboard",
      variant: "highlight"
    },
    {
      title: "Mapa de Oportunidades",
      description: "Gerencie e visualize as oportunidades ativas.",
      icon: Map,
      path: "/admin/mapa"
    },
    {
      title: "Bússola do Investidor",
      description: "Administre as diretrizes da bússola.",
      icon: Compass,
      path: "/admin/bussola"
    },
    
    // New Modules
    {
      title: "Primeiros Passos (Admin)",
      description: "Checklist e configuração inicial da plataforma.",
      icon: Rocket,
      path: "/admin/primeiros-passos"
    },
    {
      title: "Entendendo Você",
      description: "Visualize e gerencie as respostas da Jornada R1.",
      icon: FileText,
      path: "/admin/jornadas" // Linking to Jornadas manager which covers this
    },
    {
      title: "Gerenciar Jornadas R1",
      description: "Controle completo de todas as jornadas de clientes.",
      icon: Users,
      path: "/admin/jornadas",
      variant: "highlight"
    },
    {
      title: "Gerenciar Clientes Safras",
      description: "Base de dados e gestão de clientes safras.",
      icon: Briefcase,
      path: "/admin/clientes"
    },
    {
      title: "Integração Pipedrive",
      description: "Configuração e sync com CRM Pipedrive.",
      icon: LinkIcon,
      path: "/admin/pipedrive"
    },
    {
      title: "Permissões e Acessos",
      description: "Controle de usuários e níveis de acesso.",
      icon: Shield,
      path: "/admin/permissoes"
    },
    {
      title: "Relatórios Gerenciais",
      description: "Relatórios detalhados de performance e uso.",
      icon: BarChart3,
      path: "/admin/relatorios"
    },
    {
      title: "Configurar Fases",
      description: "Ajuste as etapas e campos das jornadas.",
      icon: Settings,
      path: "/admin/fases"
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {modules.map((module, index) => (
        <AdminModuleCard key={index} {...module} />
      ))}
    </div>
  );
}