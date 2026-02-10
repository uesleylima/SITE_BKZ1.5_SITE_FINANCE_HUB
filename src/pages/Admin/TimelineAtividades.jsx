import React from 'react';
import AdminTopBar from '@/components/Admin/AdminTopBar';
import Timeline from '@/components/Timeline/Timeline';

export default function TimelineAtividades() {
  return (
    <div className="flex flex-col min-h-screen bg-slate-50">
      <AdminTopBar 
        title="Timeline de Atividades" 
        breadcrumbs={[{ label: 'Admin', path: '/admin' }, { label: 'Timeline' }]} 
      />
      
      <div className="p-8 admin-container-lg">
         <div className="mb-6">
           <h1 className="text-3xl font-bold text-slate-900">Histórico do Sistema</h1>
           <p className="text-slate-500 mt-2">Acompanhe todas as ações, atualizações e eventos da plataforma.</p>
         </div>
         
         <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <Timeline />
         </div>
      </div>
    </div>
  );
}