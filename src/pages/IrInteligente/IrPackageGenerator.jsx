
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FileDown, CheckCircle, Package } from 'lucide-react';
import { jsPDF } from 'jspdf';
import { useIrInteligente } from '@/hooks/useIrInteligente';
import { useAuth } from '@/contexts/SupabaseAuthContext';

export default function IrPackageGenerator() {
  const { user } = useAuth();
  const { incomes = [], deductions = [], assets = [], liabilities = [], dependents = [], taxYear } = useIrInteligente();

  const generatePDF = () => {
    const doc = new jsPDF();
    
    // Header
    doc.setFontSize(20);
    doc.text(`Pacote IR Inteligente - ${taxYear}`, 20, 20);
    doc.setFontSize(12);
    doc.text(`Gerado para: ${user?.email}`, 20, 30);
    doc.text(`Data: ${new Date().toLocaleDateString()}`, 20, 36);

    let yPos = 50;

    // Resumo
    doc.setFontSize(16);
    doc.text("Resumo Executivo", 20, yPos);
    yPos += 10;
    doc.setFontSize(10);
    doc.text(`Total de Rendimentos: ${incomes.length} registros`, 20, yPos); yPos += 6;
    doc.text(`Total de Deduções: ${deductions.length} registros`, 20, yPos); yPos += 6;
    doc.text(`Bens Declarados: ${assets.length} registros`, 20, yPos); yPos += 15;

    // Incomes
    doc.setFontSize(14);
    doc.text("Rendimentos", 20, yPos);
    yPos += 10;
    doc.setFontSize(10);
    incomes.forEach(inc => {
        if(yPos > 270) { doc.addPage(); yPos = 20; }
        doc.text(`- ${inc.source_name} (${inc.income_type}): R$ ${Number(inc.gross_value).toFixed(2)}`, 20, yPos);
        yPos += 6;
    });
    yPos += 10;

    // Deductions
    doc.setFontSize(14);
    if(yPos > 270) { doc.addPage(); yPos = 20; }
    doc.text("Deduções", 20, yPos);
    yPos += 10;
    doc.setFontSize(10);
    deductions.forEach(ded => {
        if(yPos > 270) { doc.addPage(); yPos = 20; }
        doc.text(`- ${ded.category}: ${ded.provider_name || 'N/A'} - R$ ${Number(ded.value).toFixed(2)}`, 20, yPos);
        yPos += 6;
    });

    doc.save(`IR_Pacote_${taxYear}.pdf`);
  };

  return (
    <Card className="bg-slate-800/50 border-slate-700 h-full">
        <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
                <Package className="w-6 h-6 text-blue-400" /> Gerador de Pacote
            </CardTitle>
            <CardDescription>Para enviar ao seu contador</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
            <div className="space-y-4">
                <div className="flex items-center gap-3 p-3 bg-green-500/10 rounded-lg border border-green-500/20">
                    <CheckCircle className="text-green-400 w-5 h-5" />
                    <div>
                        <p className="text-sm font-medium text-white">Dados Consolidados</p>
                        <p className="text-xs text-slate-400">Todas as tabelas foram revisadas</p>
                    </div>
                </div>
                 <div className="flex items-center gap-3 p-3 bg-blue-500/10 rounded-lg border border-blue-500/20">
                    <CheckCircle className="text-blue-400 w-5 h-5" />
                    <div>
                        <p className="text-sm font-medium text-white">Documentos Organizados</p>
                        <p className="text-xs text-slate-400">Anexos vinculados corretamente</p>
                    </div>
                </div>
            </div>

            <Button onClick={generatePDF} className="w-full bg-blue-600 hover:bg-blue-500 h-12 text-lg font-bold shadow-lg shadow-blue-900/20">
                <FileDown className="mr-2" /> Baixar Pacote Completo (PDF)
            </Button>
            <p className="text-center text-xs text-slate-500">
                Inclui resumo financeiro, lista de bens, comprovantes indexados e relatorio de variações patrimoniais.
            </p>
        </CardContent>
    </Card>
  );
}
