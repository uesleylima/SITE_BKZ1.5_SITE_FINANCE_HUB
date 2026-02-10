import React from 'react';
import { Helmet } from 'react-helmet';
import DashboardLayout from '@/components/DashboardLayout';
import TimelineAtividades from '@/components/ClienteBKZSafra/TimelineAtividades';
import AgendamentoReunioes from '@/components/ClienteBKZSafra/AgendamentoReunioes';
import SolicitacoesRapidas from '@/components/ClienteBKZSafra/SolicitacoesRapidas';
import PreferenciasAtendimento from '@/components/ClienteBKZSafra/PreferenciasAtendimento';
import EventosExperiencias from '@/components/ClienteBKZSafra/EventosExperiencias';
import Networking from '@/components/ClienteBKZSafra/Networking';
import AssessorFinal from '@/components/ClienteBKZSafra/AssessorFinal';
import { Shield, ExternalLink, Headphones as Headset } from 'lucide-react';
import { Button } from '@/components/ui/button';
import '@/styles/clienteBKZSafra.css';

export default function ClienteBKZSafra() {
  return (
    <DashboardLayout>
      <Helmet>
        <title>Área Cliente Safra | BKZ Capital</title>
      </Helmet>

      <div className="max-w-[1400px] mx-auto p-4 md:p-8 space-y-8 flex flex-col">
        
        {/* 1️⃣ TopBar Compact */}
        <div className="flex items-center justify-between bg-white p-5 rounded-xl border border-slate-200 shadow-sm w-full">
           <div className="flex items-center gap-4">
              <div className="bg-[#0B2859] p-2.5 rounded-lg shadow-sm">
                 <Shield className="w-6 h-6 text-[#C5A059]" />
              </div>
              <div>
                 <h1 className="text-xl font-bold text-slate-900 leading-none">Área do Cliente Safra</h1>
                 <p className="text-xs text-slate-500 mt-1 font-medium tracking-wide">GESTÃO PATRIMONIAL EXCLUSIVA</p>
              </div>
           </div>
           
           <div className="hidden md:flex gap-3">
             <Button variant="outline" size="sm" className="h-10 border-slate-200 hover:bg-slate-50">
                <Headset className="w-4 h-4 mr-2 text-slate-500" />
                Suporte
             </Button>
             <Button size="sm" className="bg-[#0B2859] text-white hover:bg-[#0f3460] h-10 shadow-lg shadow-blue-900/10">
                <ExternalLink className="w-4 h-4 mr-2" />
                Internet Banking
             </Button>
           </div>
        </div>

        {/* 2️⃣ Mega Botão "ATENDIMENTO PRIME" */}
        <PreferenciasAtendimento />

        {/* 3️⃣ SOLICITAÇÕES RÁPIDAS (Full Width) */}
        <SolicitacoesRapidas />

        {/* 4️⃣ AGENDAR REUNIÃO (Full Width) */}
        <AgendamentoReunioes />

        {/* 5️⃣ TIMELINE & ATIVIDADES (Full Width) */}
        <TimelineAtividades />

        {/* 6️⃣ EVENTOS & EXPERIÊNCIAS (Full Width) */}
        <EventosExperiencias />

        {/* 7️⃣ NETWORKING (Full Width) */}
        <Networking />

        {/* 8️⃣ FINAL: SEU ASSESSOR & AVALIAÇÃO (Lado a Lado) */}
        <AssessorFinal />

      </div>
    </DashboardLayout>
  );
}