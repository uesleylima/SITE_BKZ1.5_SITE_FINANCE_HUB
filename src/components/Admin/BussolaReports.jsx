import React, { useState } from 'react';
import { FileText, Download, Mail, Calendar, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';

export default function BussolaReports() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  const reports = [
    {
      id: 'weekly',
      title: 'Relatório Semanal',
      description: 'Análise completa da semana com KPIs, gráficos e recomendações',
      frequency: 'Toda segunda-feira',
      lastGenerated: '2024-01-15'
    },
    {
      id: 'monthly',
      title: 'Relatório Mensal',
      description: 'Análise detalhada do mês com comparações e insights',
      frequency: 'Primeiro dia do mês',
      lastGenerated: '2024-01-01'
    },
    {
      id: 'portfolio',
      title: 'Análise de Portfólio',
      description: 'Recomendações de alocação e ajustes de investimento',
      frequency: 'Sob demanda',
      lastGenerated: '2024-01-10'
    },
    {
      id: 'social',
      title: 'Análise de Redes Sociais',
      description: 'Performance de posts, engajamento e tendências',
      frequency: 'Semanalmente',
      lastGenerated: '2024-01-14'
    }
  ];

  const handleGenerateReport = (reportId) => {
    setLoading(true);
    setTimeout(() => {
        setLoading(false);
        toast({
            title: "Relatório gerado!",
            description: `O relatório ${reportId} foi gerado com sucesso.`,
            variant: "success"
        });
    }, 1500);
  };

  const handleExportReport = (format) => {
    toast({
        title: "Exportação iniciada",
        description: `Exportando dados em formato ${format}. Aguarde o download.`,
    });
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Gerar Relatórios */}
      <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 p-6">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
            <FileText className="w-5 h-5 text-blue-500" />
            Gerar Relatórios
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {reports.map(report => (
            <div key={report.id} className="p-6 border border-slate-200 dark:border-slate-700 rounded-lg hover:shadow-md transition bg-slate-50 dark:bg-slate-800/50">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="font-bold text-slate-900 dark:text-white">{report.title}</h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{report.description}</p>
                </div>
              </div>
              
              <div className="space-y-3 mb-6">
                <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                  <Calendar className="w-4 h-4 text-slate-400" />
                  <span>Frequência: <span className="font-medium">{report.frequency}</span></span>
                </div>
                <div className="text-xs text-slate-500">
                  Último gerado: {new Date(report.lastGenerated).toLocaleDateString('pt-BR')}
                </div>
              </div>

              <Button
                onClick={() => handleGenerateReport(report.id)}
                className="w-full"
                disabled={loading}
              >
                {loading ? 'Gerando...' : 'Gerar Agora'}
              </Button>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Exportar Dados */}
        <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 p-6">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6">Exportar Dados</h2>
            
            <div className="grid grid-cols-2 gap-4">
            {['PDF', 'Excel', 'CSV', 'JSON'].map(format => (
                <button
                key={format}
                onClick={() => handleExportReport(format)}
                className="p-4 border border-slate-200 dark:border-slate-700 rounded-lg hover:border-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 dark:hover:border-blue-500 transition flex flex-col items-center justify-center gap-2 text-slate-700 dark:text-slate-300"
                >
                <Download className="w-5 h-5 text-slate-400" />
                <span className="font-semibold">{format}</span>
                </button>
            ))}
            </div>
        </div>

        {/* Agendar Envio */}
        <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 p-6">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6">Agendar Envio por Email</h2>
            
            <div className="space-y-4">
            <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Email</label>
                <input
                type="email"
                placeholder="seu@email.com"
                className="w-full px-4 py-2 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
            </div>

            <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Frequência</label>
                <select className="w-full px-4 py-2 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white">
                <option>Semanal</option>
                <option>Mensal</option>
                <option>Sob demanda</option>
                </select>
            </div>

            <Button className="w-full gap-2">
                <Mail className="w-4 h-4" />
                Agendar Envio
            </Button>
            </div>
        </div>
      </div>
    </div>
  );
}