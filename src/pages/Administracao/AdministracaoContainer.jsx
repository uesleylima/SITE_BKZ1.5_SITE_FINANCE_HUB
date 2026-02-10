import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import AdminSidebar from '@/components/Admin/AdminSidebar';
import AdminDashboard from '@/components/Admin/AdminDashboard';
import PrimeirosPassos from '@/components/Admin/PrimeirosPassos';
import GerenciarJornadasR1 from '@/components/Admin/GerenciarJornadasR1';
import GerenciarClientesSafras from '@/components/Admin/GerenciarClientesSafras';
import IntegracaoPipedrive from '@/components/Admin/IntegracaoPipedrive';
import { useAuth } from '@/contexts/SupabaseAuthContext';

// Placeholder components for other sections to be implemented fully
const FasesPlaceholder = () => <div className="p-8"><h1 className="text-2xl font-bold">Gerenciar Fases (Em Construção)</h1></div>;
const PermissoesPlaceholder = () => <div className="p-8"><h1 className="text-2xl font-bold">Permissões e Acessos (Em Construção)</h1></div>;
const RelatoriosPlaceholder = () => <div className="p-8"><h1 className="text-2xl font-bold">Relatórios (Em Construção)</h1></div>;
const ConfiguracoesPlaceholder = () => <div className="p-8"><h1 className="text-2xl font-bold">Configurações Gerais (Em Construção)</h1></div>;

export default function AdministracaoContainer() {
  const { user, loading } = useAuth();

  // Basic admin check - In real app, check 'admin_users' table role
  if (loading) return <div className="h-screen w-full flex items-center justify-center">Carregando...</div>;
  if (!user) return <Navigate to="/login" replace />;

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      <AdminSidebar />
      <div className="flex-1 overflow-auto">
        <Routes>
          <Route path="/" element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="primeiros-passos" element={<PrimeirosPassos />} />
          <Route path="jornadas" element={<GerenciarJornadasR1 />} />
          <Route path="clientes" element={<GerenciarClientesSafras />} />
          <Route path="fases" element={<FasesPlaceholder />} />
          <Route path="pipedrive" element={<IntegracaoPipedrive />} />
          <Route path="permissoes" element={<PermissoesPlaceholder />} />
          <Route path="relatorios" element={<RelatoriosPlaceholder />} />
          <Route path="configuracoes" element={<ConfiguracoesPlaceholder />} />
        </Routes>
      </div>
    </div>
  );
}