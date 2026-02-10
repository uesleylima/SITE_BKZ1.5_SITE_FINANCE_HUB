
import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import AdminDashboard from '@/components/Admin/AdminDashboard';
import PrimeirosPassos from '@/components/Admin/PrimeirosPassos';
import GerenciarJornadasR1 from '@/components/Admin/GerenciarJornadasR1';
import GerenciarClientesSafras from '@/components/Admin/GerenciarClientesSafras';
import IntegracaoPipedrive from '@/components/Admin/IntegracaoPipedrive';
import SystemReports from '@/components/Admin/SystemReports';
import AdminTopBar from '@/components/Admin/AdminTopBar';
import AdminCopilot from '@/components/admin/AdminCopilot';
import BussolaDashboard from '@/components/admin/BussolaDashboard';
import AdminMapaOportunidades from '@/components/admin/AdminMapaOportunidades';
import { useEffectLog } from '@/hooks/useEffectLog';

export default function AdminCentralControle() {
  // Task 6: Add logging to Admin Panel
  useEffectLog('AdminCentralControle', [], 'Mount');

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <AdminTopBar 
        title="Central de Controle" 
        breadcrumbs={[{ label: 'Admin', path: '/admin' }, { label: 'Central de Controle' }]} 
      />
      
      <div className="flex-1 p-6">
        <Tabs defaultValue="controle-principal" className="space-y-6">
          <TabsList className="bg-white border p-1 rounded-xl h-auto flex flex-wrap gap-2">
            <TabsTrigger value="controle-principal" className="data-[state=active]:bg-blue-50 data-[state=active]:text-blue-700">
              Controle Principal
            </TabsTrigger>
            <TabsTrigger value="investimentos-estrategia" className="data-[state=active]:bg-blue-50 data-[state=active]:text-blue-700">
              Investimentos & Estratégia
            </TabsTrigger>
            <TabsTrigger value="analises-ferramentas" className="data-[state=active]:bg-blue-50 data-[state=active]:text-blue-700">
              Análises & Ferramentas
            </TabsTrigger>
             <TabsTrigger value="mapa-oportunidades" className="data-[state=active]:bg-blue-50 data-[state=active]:text-blue-700">
              Mapa de Oportunidades
            </TabsTrigger>
          </TabsList>

          <TabsContent value="controle-principal" className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
             <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                 <div className="bg-white rounded-xl shadow-sm border p-6">
                    <h3 className="text-lg font-bold mb-4">Dashboard Geral</h3>
                    <AdminDashboard />
                 </div>
                 <div className="bg-white rounded-xl shadow-sm border p-6">
                    <h3 className="text-lg font-bold mb-4">Primeiros Passos</h3>
                    <PrimeirosPassos />
                 </div>
             </div>
             <div className="bg-white rounded-xl shadow-sm border p-6">
                 <h3 className="text-lg font-bold mb-4">Gestão de Clientes Safra</h3>
                 <GerenciarClientesSafras />
             </div>
          </TabsContent>

          <TabsContent value="investimentos-estrategia" className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
             <div className="bg-white rounded-xl shadow-sm border p-6">
                 <h3 className="text-lg font-bold mb-4">Gestão de Jornadas R1</h3>
                 <GerenciarJornadasR1 />
             </div>
             <div className="bg-white rounded-xl shadow-sm border p-6">
                 <h3 className="text-lg font-bold mb-4">Relatórios do Sistema</h3>
                 <SystemReports />
             </div>
          </TabsContent>
          
          <TabsContent value="analises-ferramentas" className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
             <div className="bg-white rounded-xl shadow-sm border p-6">
                <h3 className="text-lg font-bold mb-4">Copilot AI Configuration</h3>
                <AdminCopilot />
             </div>
             <div className="bg-white rounded-xl shadow-sm border p-6">
                <h3 className="text-lg font-bold mb-4">Bússola do Investidor</h3>
                <BussolaDashboard />
             </div>
             <div className="bg-white rounded-xl shadow-sm border p-6">
                 <h3 className="text-lg font-bold mb-4">Integração Pipedrive</h3>
                 <IntegracaoPipedrive />
             </div>
          </TabsContent>

           <TabsContent value="mapa-oportunidades" className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
              <div className="bg-white rounded-xl shadow-sm border p-6">
                 <h3 className="text-lg font-bold mb-4">Mapa de Oportunidades</h3>
                 <AdminMapaOportunidades />
              </div>
           </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
