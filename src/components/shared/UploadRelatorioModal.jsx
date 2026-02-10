import React, { useState, useRef } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2, UploadCloud, FileText, CheckCircle, AlertTriangle } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { 
    extractTextFromPDF, 
    extractDataFromExcel, 
    extractTextFromImage, 
    analyzeInvestmentData 
} from '@/services/fileParserService';
import { investimentoService } from '@/services/investimentoService';
import { safeReplace } from '@/utils/stringUtils';

export default function UploadRelatorioModal({ 
    isOpen, 
    onClose, 
    institution, 
    carteiraId, 
    onUploadSuccess 
}) {
    const { toast } = useToast();
    const fileInputRef = useRef(null);
    
    const [step, setStep] = useState('upload'); // upload, processing, review, success
    const [file, setFile] = useState(null);
    const [reportType, setReportType] = useState('');
    const [reportDate, setReportDate] = useState('');
    const [extractedData, setExtractedData] = useState([]);
    
    const handleFileSelect = (e) => {
        const selected = e.target.files[0];
        if (selected) {
            if (selected.size > 10 * 1024 * 1024) {
                toast({ variant: 'destructive', title: 'Arquivo muito grande (Máx 10MB)' });
                return;
            }
            setFile(selected);
        }
    };

    const handleProcess = async () => {
        if (!file || !reportType || !reportDate) {
            toast({ variant: 'destructive', title: 'Preencha todos os campos' });
            return;
        }

        setStep('processing');
        try {
            // 1. Upload File
            const uploadResult = await investimentoService.uploadPDF(carteiraId, file, reportType);
            
            // 2. Parse File Content
            let textContent = '';
            if (file.type === 'application/pdf') {
                textContent = await extractTextFromPDF(file);
            } else if (file.type.includes('sheet') || file.type.includes('excel')) {
                textContent = await extractDataFromExcel(file);
            } else if (file.type.includes('image')) {
                textContent = await extractTextFromImage(file);
            } else {
                throw new Error("Formato não suportado para leitura inteligente.");
            }

            // 3. Analyze Data
            const investments = analyzeInvestmentData(textContent);
            setExtractedData(investments);
            
            // 4. Move to Review Step
            setStep('review');
            toast({ title: 'Leitura concluída!', description: `${investments.length} investimentos identificados.` });

        } catch (error) {
            console.error(error);
            toast({ variant: 'destructive', title: 'Erro ao processar', description: error.message });
            setStep('upload');
        }
    };

    const handleConfirmImport = async () => {
        setStep('processing');
        try {
            for (const item of extractedData) {
                await investimentoService.adicionarItem(item.category, {
                    ...item.data,
                    observacoes: 'Importado via Leitura Inteligente',
                    instituicao_id: institution?.id
                }, carteiraId);
            }

            onUploadSuccess();
            setStep('success');
            setTimeout(() => {
                onClose();
                setStep('upload');
                setFile(null);
                setExtractedData([]);
            }, 2000);

        } catch (error) {
            console.error(error);
            toast({ variant: 'destructive', title: 'Erro ao salvar dados' });
            setStep('review');
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-[600px]">
                <DialogHeader>
                    <DialogTitle>Upload Inteligente - {institution?.nome}</DialogTitle>
                </DialogHeader>

                {step === 'upload' && (
                    <div className="space-y-6 py-4">
                        <div 
                            className="border-2 border-dashed border-slate-300 rounded-xl p-8 flex flex-col items-center justify-center bg-slate-50 cursor-pointer hover:bg-slate-100 transition-colors"
                            onClick={() => fileInputRef.current?.click()}
                        >
                            <input 
                                type="file" 
                                className="hidden" 
                                ref={fileInputRef}
                                accept=".pdf,.xlsx,.xls,.jpg,.png"
                                onChange={handleFileSelect}
                            />
                            {file ? (
                                <div className="text-center">
                                    <FileText className="w-12 h-12 text-blue-600 mx-auto mb-2" />
                                    <p className="font-semibold text-slate-700">{file.name}</p>
                                    <p className="text-xs text-slate-500">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                                </div>
                            ) : (
                                <div className="text-center">
                                    <UploadCloud className="w-12 h-12 text-slate-400 mx-auto mb-2" />
                                    <p className="font-medium text-slate-700">Clique para selecionar arquivo</p>
                                    <p className="text-xs text-slate-500 mt-1">PDF, Excel ou Imagem (Máx 10MB)</p>
                                </div>
                            )}
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Tipo de Relatório</Label>
                                <Select onValueChange={setReportType}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Selecione..." />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="Extrato de Conta">Extrato de Conta</SelectItem>
                                        <SelectItem value="Relatório de Performance">Relatório de Performance</SelectItem>
                                        <SelectItem value="Nota de Corretagem">Nota de Corretagem</SelectItem>
                                        <SelectItem value="Outro">Outro</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label>Data do Documento</Label>
                                <Input type="date" onChange={(e) => setReportDate(e.target.value)} />
                            </div>
                        </div>

                        <div className="flex justify-end gap-2">
                            <Button variant="ghost" onClick={onClose}>Cancelar</Button>
                            <Button onClick={handleProcess} disabled={!file || !reportType || !reportDate}>
                                Processar Arquivo
                            </Button>
                        </div>
                    </div>
                )}

                {step === 'processing' && (
                    <div className="py-12 flex flex-col items-center justify-center text-center">
                        <Loader2 className="w-12 h-12 text-blue-600 animate-spin mb-4" />
                        <h3 className="font-bold text-lg text-slate-800">Analisando Documento...</h3>
                        <p className="text-slate-500 text-sm max-w-xs mx-auto">
                            Estamos usando inteligência para identificar seus investimentos automaticamente.
                        </p>
                    </div>
                )}

                {step === 'review' && (
                    <div className="py-4 space-y-4">
                        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 flex gap-3 items-start">
                            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                            <div className="text-sm text-amber-800">
                                <p className="font-bold">Revise os dados encontrados</p>
                                <p>A leitura automática pode conter erros. Verifique os valores após a importação.</p>
                            </div>
                        </div>

                        <div className="max-h-[300px] overflow-y-auto border border-slate-200 rounded-lg">
                            {extractedData.length === 0 ? (
                                <div className="p-8 text-center text-slate-500">
                                    Nenhum investimento identificado com clareza. Tente adicionar manualmente.
                                </div>
                            ) : (
                                <table className="w-full text-sm text-left">
                                    <thead className="bg-slate-50 text-slate-600 font-medium">
                                        <tr>
                                            <th className="p-3">Produto</th>
                                            <th className="p-3">Categoria</th>
                                            <th className="p-3 text-right">Valor Aprox.</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {extractedData.map((item, idx) => (
                                            <tr key={idx}>
                                                <td className="p-3 text-slate-800 font-medium">{item.data.nome_produto || item.data.nome_fundo || item.data.ativo}</td>
                                                <td className="p-3 text-slate-500 text-xs uppercase">{safeReplace(item.category, 'investimentos_', '').replace('_', ' ')}</td>
                                                <td className="p-3 text-right font-bold text-slate-700">
                                                    {item.data.valor_atual?.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                        </div>

                        <div className="flex justify-end gap-2">
                            <Button variant="outline" onClick={() => setStep('upload')}>Voltar</Button>
                            <Button 
                                onClick={handleConfirmImport} 
                                className="bg-green-600 hover:bg-green-700 text-white"
                                disabled={extractedData.length === 0}
                            >
                                Confirmar Importação
                            </Button>
                        </div>
                    </div>
                )}

                {step === 'success' && (
                    <div className="py-12 flex flex-col items-center justify-center text-center animate-in zoom-in">
                        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
                            <CheckCircle className="w-8 h-8 text-green-600" />
                        </div>
                        <h3 className="font-bold text-2xl text-slate-800">Sucesso!</h3>
                        <p className="text-slate-500">Os dados foram importados para sua carteira.</p>
                    </div>
                )}
            </DialogContent>
        </Dialog>
    );
}