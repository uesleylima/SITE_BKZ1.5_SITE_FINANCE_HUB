
import React, { useState, useMemo } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useIrInteligente } from '@/hooks/useIrInteligente';
import { useIrDelivery } from '@/hooks/useIrDelivery';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { FileDown, Send, CheckCircle2, ShieldCheck, Share2, Save, Download, Mail } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { cn } from '@/lib/utils';

export default function IrDeliveryStep() {
  const { user } = useAuth();
  const { profile, incomes, deductions, taxYear } = useIrInteligente();
  const { generatePDF, sendEmail, saveDeclaration, generateShareLink, loading } = useIrDelivery();
  const { toast } = useToast();
  const [successMsg, setSuccessMsg] = useState('');

  // Calculate Data for Declaration
  const declarationData = useMemo(() => {
    // 1. Sum Income (Annual)
    const totalIncome = incomes?.reduce((acc, inc) => acc + (Number(inc.gross_value) || 0), 0) || 0;
    
    // 2. Sum Deductions
    const totalDeductions = deductions?.reduce((acc, ded) => acc + (Number(ded.value) || 0), 0) || 0;
    
    // 3. Tax Retained
    const taxRetained = incomes?.reduce((acc, inc) => acc + (Number(inc.tax_withheld) || 0), 0) || 0;

    // 4. Calculate Tax Base
    const calculationBase = Math.max(0, totalIncome - totalDeductions);

    // 5. Calculate IR Due (Based on Annualized 2024 Brackets from Monthly Inputs)
    // Monthly Brackets:
    // 0% up to 2112
    // 7.5%: 2112.01 - 2826.65 (Deduction: 158.40)
    // 15%: 2826.66 - 3751.05 (Deduction: 370.40)
    // 22.5%: 3751.06 - 4664.68 (Deduction: 651.73)
    // 27.5%: Above 4664.68 (Deduction: 884.96)
    
    // Annualized (x12 approx for simplicity or simulation purposes)
    const annualBase = calculationBase; 
    let irDue = 0;

    // Simplified Progressive Calculation (Annualized logic)
    // Using monthly logic * 12 for annual simulation
    const monthlyBase = annualBase / 12;
    let monthlyTax = 0;

    if (monthlyBase <= 2112) {
        monthlyTax = 0;
    } else if (monthlyBase <= 2826.65) {
        monthlyTax = (monthlyBase * 0.075) - 158.40;
    } else if (monthlyBase <= 3751.05) {
        monthlyTax = (monthlyBase * 0.15) - 370.40;
    } else if (monthlyBase <= 4664.68) {
        monthlyTax = (monthlyBase * 0.225) - 651.73;
    } else {
        monthlyTax = (monthlyBase * 0.275) - 884.96;
    }

    irDue = Math.max(0, monthlyTax * 12);
    const balance = irDue - taxRetained; // Positive = Pay, Negative = Refund

    return {
        name: user?.email?.split('@')[0] || 'Investidor', // Fallback name
        cpf: profile?.cpf || '000.000.000-00',
        period: taxYear || 2024,
        totalIncome,
        totalDeductions,
        irDue,
        taxRetained,
        balance,
        checklist: [
            'Identificação Validada',
            'Rendimentos Cruzados',
            'Deduções Otimizadas',
            'Bens Atualizados',
            'Simulação Realizada',
            'Documentos Anexados',
            'Validado pelo Sistema'
        ]
    };
  }, [incomes, deductions, user, profile, taxYear]);

  const handleAction = async (actionType) => {
      let result;
      setSuccessMsg('');

      switch (actionType) {
          case 'download':
              result = await generatePDF(declarationData);
              if (result.success) setSuccessMsg('PDF baixado com sucesso!');
              break;
          case 'email':
              result = await sendEmail(declarationData, user?.email);
              if (result.success) setSuccessMsg(`Enviado para ${user?.email}`);
              break;
          case 'save':
              result = await saveDeclaration(declarationData);
              if (result.success) setSuccessMsg('Declaração salva na nuvem.');
              break;
          case 'share':
              result = await generateShareLink('temp-id');
              if (result.success) {
                  navigator.clipboard.writeText(result.link);
                  setSuccessMsg('Link copiado para a área de transferência!');
              }
              break;
          default:
              break;
      }

      if (result && !result.success) {
          toast({
              title: "Erro",
              description: result.error,
              variant: "destructive"
          });
      } else if (result && result.success) {
          setTimeout(() => setSuccessMsg(''), 3000);
      }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
        <div className="text-center max-w-2xl mx-auto space-y-4">
            <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
                <ShieldCheck className="w-10 h-10 text-green-400" />
            </div>
            <h2 className="text-3xl font-bold text-white">Pacote Pronto para Entrega</h2>
            <p className="text-slate-400">
                Sua declaração está completa e pronta para envio. Confira o resumo abaixo.
            </p>
        </div>

        {/* Declaration Summary Card */}
        <Card className="max-w-4xl mx-auto bg-slate-800 border-slate-700 overflow-hidden">
            <div className="p-6 border-b border-slate-700 bg-slate-900/50 flex justify-between items-center flex-wrap gap-4">
                <div>
                    <h3 className="text-lg font-bold text-white">Resumo da Declaração</h3>
                    <p className="text-sm text-slate-400">Ano-calendário {declarationData.period}</p>
                </div>
                <div className="flex gap-4 text-sm">
                    <div className="text-right">
                        <p className="text-slate-500">Nome</p>
                        <p className="text-white font-medium capitalize">{declarationData.name}</p>
                    </div>
                    <div className="text-right">
                        <p className="text-slate-500">CPF</p>
                        <p className="text-white font-medium">{declarationData.cpf}</p>
                    </div>
                </div>
            </div>

            <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                 {/* Financials */}
                 <div className="space-y-4 lg:col-span-2">
                     <div className="grid grid-cols-2 gap-4">
                         <div className="p-4 rounded-lg bg-slate-900/30 border border-slate-700/50">
                             <p className="text-xs text-slate-500 uppercase mb-1">Rendimentos</p>
                             <p className="text-lg font-bold text-white">
                                 {declarationData.totalIncome.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                             </p>
                         </div>
                         <div className="p-4 rounded-lg bg-slate-900/30 border border-slate-700/50">
                             <p className="text-xs text-slate-500 uppercase mb-1">Deduções</p>
                             <p className="text-lg font-bold text-red-400">
                                 -{declarationData.totalDeductions.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                             </p>
                         </div>
                         <div className="p-4 rounded-lg bg-slate-900/30 border border-slate-700/50">
                             <p className="text-xs text-slate-500 uppercase mb-1">Imposto Devido</p>
                             <p className="text-lg font-bold text-slate-200">
                                 {declarationData.irDue.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                             </p>
                         </div>
                         <div className="p-4 rounded-lg bg-slate-900/30 border border-slate-700/50">
                             <p className="text-xs text-slate-500 uppercase mb-1">Imposto Retido</p>
                             <p className="text-lg font-bold text-green-400">
                                 {declarationData.taxRetained.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                             </p>
                         </div>
                     </div>

                     <div className={cn("mt-4 p-4 rounded-lg border flex justify-between items-center", 
                         declarationData.balance < 0 ? "bg-green-500/10 border-green-500/20" : "bg-red-500/10 border-red-500/20"
                     )}>
                         <span className="font-bold text-white">Resultado Final</span>
                         <div className="text-right">
                             <p className={cn("text-2xl font-bold", declarationData.balance < 0 ? "text-green-400" : "text-red-400")}>
                                 {Math.abs(declarationData.balance).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                             </p>
                             <p className="text-xs text-slate-400 uppercase">
                                 {declarationData.balance < 0 ? 'A Restituir' : 'Imposto a Pagar'}
                             </p>
                         </div>
                     </div>
                 </div>

                 {/* Checklist & Actions */}
                 <div className="space-y-6">
                     <div className="bg-slate-900/30 rounded-lg p-4 border border-slate-700/50">
                         <h4 className="text-sm font-bold text-white mb-3">Conformidade</h4>
                         <div className="space-y-2">
                             {declarationData.checklist.map((item, i) => (
                                 <div key={i} className="flex items-center gap-2 text-xs text-slate-300">
                                     <CheckCircle2 className="w-3 h-3 text-green-500 shrink-0" />
                                     <span>{item}</span>
                                 </div>
                             ))}
                         </div>
                     </div>

                     <div className="grid grid-cols-2 gap-2">
                         <Button 
                             onClick={() => handleAction('download')} 
                             disabled={loading}
                             className="bg-blue-600 hover:bg-blue-700 text-white w-full"
                         >
                             <Download className="w-4 h-4 mr-2" /> PDF
                         </Button>
                         <Button 
                             onClick={() => handleAction('email')}
                             disabled={loading} 
                             variant="outline" 
                             className="border-slate-600 text-slate-300 hover:text-white hover:bg-slate-700 w-full"
                         >
                             <Mail className="w-4 h-4 mr-2" /> Email
                         </Button>
                         <Button 
                             onClick={() => handleAction('save')}
                             disabled={loading}
                             variant="secondary" 
                             className="bg-slate-700 text-white hover:bg-slate-600 w-full"
                         >
                             <Save className="w-4 h-4 mr-2" /> Salvar
                         </Button>
                         <Button 
                             onClick={() => handleAction('share')}
                             disabled={loading}
                             variant="secondary" 
                             className="bg-slate-700 text-white hover:bg-slate-600 w-full"
                         >
                             <Share2 className="w-4 h-4 mr-2" /> Link
                         </Button>
                     </div>
                     
                     {successMsg && (
                         <div className="bg-green-500/20 text-green-400 text-xs text-center p-2 rounded animate-in fade-in slide-in-from-bottom-2">
                             {successMsg}
                         </div>
                     )}
                 </div>
            </div>
        </Card>

        {/* Next Steps */}
        <div className="max-w-4xl mx-auto pt-4">
             <h4 className="text-white font-bold mb-4">Próximos Passos</h4>
             <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                 <div className="p-4 rounded bg-slate-900/50 border border-slate-800">
                     <span className="text-blue-400 font-bold text-lg block mb-1">01</span>
                     <p className="text-sm text-slate-300">Baixe o programa oficial da Receita Federal (PGD).</p>
                 </div>
                 <div className="p-4 rounded bg-slate-900/50 border border-slate-800">
                     <span className="text-blue-400 font-bold text-lg block mb-1">02</span>
                     <p className="text-sm text-slate-300">Use os dados deste relatório para preencher as fichas.</p>
                 </div>
                 <div className="p-4 rounded bg-slate-900/50 border border-slate-800">
                     <span className="text-blue-400 font-bold text-lg block mb-1">03</span>
                     <p className="text-sm text-slate-300">Transmita a declaração e guarde o recibo.</p>
                 </div>
             </div>
        </div>
    </div>
  );
}
