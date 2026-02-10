import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Building2, Globe, Landmark, TrendingUp, Link as LinkIcon } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';

const IntegrationCard = ({ name, type, icon: Icon, colorClass }) => {
  const { toast } = useToast();

  const handleConnect = () => {
    toast({
      title: "Solicitação enviada",
      description: `Iniciando conexão segura com ${name}...`,
    });
  };

  return (
    <Card className="hover:shadow-md transition-all border-slate-200 dark:border-slate-800">
       <CardContent className="p-5 flex flex-col items-center text-center gap-4">
          <div className={`w-16 h-16 rounded-full flex items-center justify-center ${colorClass} mb-2`}>
             <Icon className="w-8 h-8" />
          </div>
          <div>
             <h3 className="font-bold text-slate-900 dark:text-white">{name}</h3>
             <p className="text-xs text-slate-500 uppercase tracking-wide">{type}</p>
          </div>
          <Button 
            variant="outline" 
            size="sm" 
            className="w-full mt-2 gap-2 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200"
            onClick={handleConnect}
          >
             <LinkIcon className="w-3 h-3" /> CONECTAR
          </Button>
       </CardContent>
    </Card>
  );
};

const IntegrationsPanel = () => {
  const integrations = [
    { name: 'Nubank', type: 'Banco Digital', icon: SmartphoneIcon, color: 'bg-purple-100 text-purple-600' },
    { name: 'Banco Inter', type: 'Banco Digital', icon: Globe, color: 'bg-orange-100 text-orange-600' },
    { name: 'Google Sheets', type: 'Planilhas', icon: SpreadsheetIcon, color: 'bg-green-100 text-green-600' },
    { name: 'Banco Safra', type: 'Private Bank', icon: Landmark, color: 'bg-yellow-100 text-yellow-700' },
    { name: 'BTG Pactual', type: 'Investimentos', icon: Building2, color: 'bg-blue-100 text-blue-800' },
    { name: 'XP Investimentos', type: 'Corretora', icon: TrendingUp, color: 'bg-slate-100 text-slate-800' },
  ];

  return (
    <div className="space-y-6">
       <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold">Integrações</h2>
          <span className="text-sm text-slate-500">Conecte suas contas para sincronização automática</span>
       </div>
       
       <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {integrations.map((item, idx) => (
             <IntegrationCard key={idx} {...item} />
          ))}
       </div>
    </div>
  );
};

// Simple icon placeholders
const SmartphoneIcon = ({className}) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><rect width="14" height="20" x="5" y="2" rx="2" ry="2"/><path d="M12 18h.01"/></svg>
);
const SpreadsheetIcon = ({className}) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M3 9h18"/><path d="M9 21V9"/></svg>
);

export default IntegrationsPanel;