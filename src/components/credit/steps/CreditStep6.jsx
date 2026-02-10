
import React from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle2, Clock, AlertCircle, FileText, Upload, RefreshCw, Phone, Save, LogOut } from 'lucide-react';
import { useCreditData } from '@/hooks/useCreditData';
import { cn } from '@/lib/utils';
import { useNavigate } from 'react-router-dom';

const DocumentItem = ({ label, status }) => {
    let icon, colorClass, statusText, actionLabel, ActionIcon;
    
    switch(status) {
        case 'done':
            icon = CheckCircle2;
            colorClass = 'text-green-500 bg-green-500/10 border-green-500/20';
            statusText = 'Recebido';
            actionLabel = 'Atualizar';
            ActionIcon = RefreshCw;
            break;
        case 'pending':
            icon = Clock;
            colorClass = 'text-yellow-500 bg-yellow-500/10 border-yellow-500/20';
            statusText = 'Pendente';
            actionLabel = 'Enviar';
            ActionIcon = Upload;
            break;
        case 'expired':
            icon = AlertCircle;
            colorClass = 'text-red-500 bg-red-500/10 border-red-500/20';
            statusText = 'Expirado';
            actionLabel = 'Reenviar';
            ActionIcon = Upload;
            break;
        default:
            icon = FileText;
            colorClass = 'text-slate-500 bg-slate-800 border-slate-700';
            statusText = 'Opcional';
            actionLabel = 'Adicionar';
            ActionIcon = Upload;
    }

    const Icon = icon;

    return (
        <div className="flex items-center justify-between p-4 bg-slate-900/40 rounded-xl border border-white/5 hover:bg-slate-900/60 transition-colors">
            <div className="flex items-center gap-4">
                <div className={cn("p-2 rounded-full border", colorClass)}>
                   <Icon className="w-5 h-5" />
                </div>
                <div>
                    <span className="font-bold text-slate-200 block">{label}</span>
                    <span className={cn("text-[10px] font-bold uppercase tracking-wider inline-block mt-1", colorClass.split(' ')[0])}>
                        {statusText}
                    </span>
                </div>
            </div>
            
            <Button variant="ghost" size="sm" className="text-slate-400 hover:text-white hover:bg-white/5 gap-2">
                <ActionIcon className="w-4 h-4" /> {actionLabel}
            </Button>
        </div>
    );
};

export default function CreditStep6() {
  const navigate = useNavigate();
  const { finances, investments, properties, hasCompleteData } = useCreditData();

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-right-8 duration-500 max-w-5xl mx-auto pb-10">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-white mb-2">Documentos e Próximos Passos</h2>
        <p className="text-slate-400">Regularize sua documentação para a liberação final do crédito.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Column: Checklist */}
          <div className="lg:col-span-2 space-y-6">
              <Card className="bg-slate-800/30 border-slate-700/50 p-6">
                 <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                    <FileText className="w-5 h-5 text-cyan-400" /> Checklist Obrigatório
                 </h3>
                 <div className="space-y-3">
                    <DocumentItem label="Identificação (RG/CNH)" status="done" />
                    <DocumentItem label="Comprovante de Renda" status={hasCompleteData ? "done" : "pending"} />
                    <DocumentItem label="Comprovante de Endereço" status="pending" />
                    <DocumentItem label="Extrato Bancário (90 dias)" status="expired" />
                 </div>
              </Card>

              <div className="bg-blue-900/10 border border-blue-500/20 rounded-xl p-6">
                  <h4 className="font-bold text-blue-200 mb-2 flex items-center gap-2">
                      <Phone className="w-5 h-5" /> Fale com um Especialista
                  </h4>
                  <p className="text-sm text-blue-200/70 mb-4">
                      Seu caso tem particularidades? Nosso time de estruturação de crédito pode ajudar a customizar a operação.
                  </p>
                  <Button className="bg-blue-600 hover:bg-blue-500 text-white w-full sm:w-auto">
                      Agendar Consultoria (Gratuito)
                  </Button>
              </div>
          </div>

          {/* Right Column: Case Summary */}
          <div className="space-y-6">
              <Card className="bg-gradient-to-br from-cyan-950/30 to-slate-900 border border-cyan-500/20 p-6">
                  <h3 className="text-lg font-bold text-white mb-4">Resumo do Caso</h3>
                  
                  <div className="space-y-4">
                      <div>
                          <p className="text-xs text-slate-500 uppercase font-bold">Renda Mensal</p>
                          <p className="text-xl font-bold text-white">
                              {finances.monthlyIncome.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                          </p>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4">
                          <div>
                              <p className="text-xs text-slate-500 uppercase font-bold">Investimentos</p>
                              <p className="text-sm font-medium text-slate-300">
                                  {investments.total.toLocaleString('pt-BR', { compactDisplay: 'short', notation: 'compact', style: 'currency', currency: 'BRL' })}
                              </p>
                          </div>
                          <div>
                              <p className="text-xs text-slate-500 uppercase font-bold">Imóveis</p>
                              <p className="text-sm font-medium text-slate-300">
                                  {properties.total.toLocaleString('pt-BR', { compactDisplay: 'short', notation: 'compact', style: 'currency', currency: 'BRL' })}
                              </p>
                          </div>
                      </div>

                      <div className="pt-4 border-t border-white/10">
                          <p className="text-xs text-slate-500 uppercase font-bold mb-2">Status da Análise</p>
                          <div className="w-full bg-slate-800 rounded-full h-2.5 mb-1">
                              <div className="bg-yellow-500 h-2.5 rounded-full" style={{ width: '70%' }}></div>
                          </div>
                          <p className="text-right text-xs text-yellow-500 font-bold">70% Completo</p>
                      </div>
                  </div>
              </Card>

              <div className="flex flex-col gap-3">
                  <Button 
                    variant="outline" 
                    className="w-full border-slate-700 hover:bg-slate-800 text-slate-300 gap-2"
                    onClick={() => navigate('/dashboard')}
                  >
                      <Save className="w-4 h-4" /> Salvar Progresso e Sair
                  </Button>
              </div>
          </div>

      </div>
    </div>
  );
}
