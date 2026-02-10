
import React from 'react';
// Updated Imports to Canonical Path 'admin/'
import AdminTopBar from '@/components/admin/AdminTopBar';
import ConfiguracoesConsolidadas from '@/components/admin/ConfiguracoesConsolidadas';

export default function ConfiguracoesAdminPage() {
  return (
    <div className="flex flex-col min-h-screen bg-slate-50">
      <AdminTopBar 
        title="Configurações & Gestão" 
        breadcrumbs={[
          { label: 'Admin', path: '/admin' }, 
          { label: 'Central de Controle' }
        ]} 
      />
      
      <div className="p-8 admin-container-md w-full max-w-[1600px] mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Central de Controle</h1>
          <p className="text-slate-500 mt-2">Gerencie oportunidades, configurações do sistema, identidade visual e operações em um único lugar.</p>
        </div>

        <ConfiguracoesConsolidadas />
      </div>
    </div>
  );
}
