import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import DashboardLayout from '@/components/DashboardLayout';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Construction } from 'lucide-react';

export default function JornadaR1Page() {
  const { tipo } = useParams();
  const navigate = useNavigate();

  const formatTitle = (str) => {
    if (!str) return 'Jornada R1';
    return str.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
  };

  return (
    <DashboardLayout>
      <Helmet>
        <title>{formatTitle(tipo)} | Jornada R1</title>
      </Helmet>

      <div className="p-8 max-w-5xl mx-auto text-center space-y-8">
        <div className="flex justify-start">
          <Button variant="ghost" onClick={() => navigate('/dashboard')}>
            <ArrowLeft className="mr-2 h-4 w-4" /> Voltar ao Dashboard
          </Button>
        </div>

        <div className="py-16 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
          <div className="w-20 h-20 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-full flex items-center justify-center mx-auto mb-6">
            <Construction size={40} />
          </div>
          
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-4">
            {formatTitle(tipo)}
          </h1>
          
          <p className="text-slate-500 dark:text-slate-400 max-w-md mx-auto mb-8">
            Esta etapa da Jornada R1 está sendo preparada para você. 
            Em breve você terá acesso a ferramentas exclusivas para este módulo.
          </p>

          <div className="flex justify-center gap-4">
            <Button onClick={() => navigate('/jornada-r1/investimentos')} variant="outline">
              Ir para Meus Investimentos
            </Button>
            <Button onClick={() => navigate('/jornada-r1/entendendo-voce')}>
              Ir para Entendendo Você
            </Button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}