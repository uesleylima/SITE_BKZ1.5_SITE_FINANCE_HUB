import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Upload, FileSpreadsheet, Download, FileText } from 'lucide-react';

const TemplateCard = ({ title, desc }) => (
  <div className="flex items-center justify-between p-4 border rounded-lg hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors">
     <div className="flex items-center gap-3">
        <div className="p-2 bg-green-100 text-green-700 rounded">
           <FileSpreadsheet className="w-5 h-5" />
        </div>
        <div>
           <h4 className="font-bold text-sm text-slate-900 dark:text-white">{title}</h4>
           <p className="text-xs text-slate-500">{desc}</p>
        </div>
     </div>
     <Button size="icon" variant="ghost" className="h-8 w-8 text-slate-400 hover:text-blue-600">
        <Download className="w-4 h-4" />
     </Button>
  </div>
);

const UploadSection = () => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
       {/* Upload Area */}
       <div className="lg:col-span-2">
          <h2 className="text-2xl font-bold mb-4">Importar Dados</h2>
          <div className="border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-xl p-10 flex flex-col items-center justify-center text-center hover:bg-slate-50 dark:hover:bg-slate-900/50 transition-colors cursor-pointer group">
             <div className="w-20 h-20 bg-blue-50 dark:bg-blue-900/20 text-blue-600 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Upload className="w-10 h-10" />
             </div>
             <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-2">Arraste seu arquivo aqui</h3>
             <p className="text-slate-500 mb-6 max-w-sm">
                Suportamos arquivos Excel (.xlsx), CSV ou extratos bancários OFX.
             </p>
             <Button>Selecionar Arquivo</Button>
          </div>
       </div>

       {/* Templates List */}
       <div className="lg:col-span-1">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
             <FileText className="w-5 h-5 text-slate-400" /> Templates
          </h2>
          <div className="space-y-3">
             <TemplateCard title="Controle Mensal" desc="Fluxo de caixa simples e direto." />
             <TemplateCard title="Controle Detalhado" desc="Categorias avançadas e gráficos." />
             <TemplateCard title="Gestão de Dívidas" desc="Calculadora de juros e amortização." />
             <TemplateCard title="Planejamento Anual" desc="Projeção de 12 meses." />
          </div>
       </div>
    </div>
  );
};

export default UploadSection;