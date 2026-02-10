import React from 'react';
import CollapsiblePhase from '@/components/sidebar/CollapsiblePhase';
import MinhaCarteiraWidget from '@/components/sidebar/MinhaCarteiraWidget';
import ProximoPassoWidget from '@/components/sidebar/ProximoPassoWidget';
import OportunidadesWidget from '@/components/sidebar/OportunidadesWidget';
import { LayoutDashboard } from 'lucide-react';

const WidgetsBlock = () => {
  return (
    <div className="space-y-0">
      
      {/* 
        RESUMO FINANCEIRO (No change as per the request, the mega button is handled in DashboardLayout)
      */}
      <CollapsiblePhase
        title="RESUMO FINANCEIRO" 
        icon={LayoutDashboard}
        defaultOpen={false} 
        className="pb-0"
        headerColor="bg-transparent hover:bg-blue-100 text-slate-800"
        isLightBackground
      >
        <div className="px-2 pt-2 space-y-4 pb-2">
           <MinhaCarteiraWidget />
           <ProximoPassoWidget />
           <OportunidadesWidget />
        </div>
      </CollapsiblePhase>
    </div>
  );
};

export default WidgetsBlock;