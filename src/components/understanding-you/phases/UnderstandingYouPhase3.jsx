
import React from 'react';
import { Card } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Calculator, Wallet, FileText } from 'lucide-react';
import CurrencyInput from '../CurrencyInput';
import DocumentUpload from '../DocumentUpload';
import { useCalculosEntendendoVoce } from '@/hooks/useCalculosEntendendoVoce';
import { cn } from '@/lib/utils';
import { Textarea } from '@/components/ui/textarea';

export default function UnderstandingYouPhase3({ 
    formData, 
    onUpdate,
    documents = [],
    onUploadDocument,
    onDeleteDocument 
}) {
    const safeData = formData || {};
    
    const { 
        calcularSaldoPatrimonial, 
        determinarStatusSaude,
        formatarMoeda 
    } = useCalculosEntendendoVoce(safeData);

    const statusSaude = determinarStatusSaude();
    const StatusIcon = statusSaude.icon;

    const inputClasses = "bg-slate-800 border-slate-600 text-white placeholder:text-slate-400 focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition-all";
    const labelClasses = "text-slate-300 text-xs uppercase tracking-wide font-semibold";

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-500">
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Panorama Financeiro */}
                <Card className="bg-slate-900 border-slate-800 p-6 space-y-6 shadow-sm">
                    <div className="flex items-center gap-3 mb-2 border-b border-slate-800 pb-4">
                        <div className="p-2 bg-cyan-500/10 rounded-lg">
                            <Calculator className="w-5 h-5 text-cyan-400" />
                        </div>
                        <div>
                            <h3 className="text-lg font-bold text-white">Panorama Financeiro</h3>
                            <p className="text-xs text-slate-400">Visão geral do seu patrimônio</p>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <div className="space-y-2">
                            <CurrencyInput 
                                label="Dívidas Atuais (Total)"
                                value={safeData.dividas_atuais_total}
                                onChange={(val) => onUpdate('dividas_atuais_total', val)}
                                className={inputClasses}
                            />
                            <p className="text-xs text-slate-500">Cartões, empréstimos, financiamentos.</p>
                        </div>
                        <div className="space-y-2">
                            <CurrencyInput 
                                label="Patrimônio Estimado (Total)"
                                value={safeData.patrimonio_estimado_total}
                                onChange={(val) => onUpdate('patrimonio_estimado_total', val)}
                                className={inputClasses}
                            />
                            <p className="text-xs text-slate-500">Imóveis, veículos, investimentos, saldo em conta.</p>
                        </div>
                    </div>

                    <div className={cn("p-4 rounded-xl border flex items-start gap-3 transition-colors duration-300", statusSaude.bgColor, "border-opacity-30")}>
                        <div className={cn("p-2 rounded-full bg-slate-950/30 shrink-0", statusSaude.color)}>
                            <StatusIcon className="w-5 h-5" />
                        </div>
                        <div>
                            <h4 className={cn("font-bold text-sm uppercase tracking-wide", statusSaude.color)}>{statusSaude.label}</h4>
                            <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                                {statusSaude.message}
                            </p>
                            <div className="mt-3 pt-3 border-t border-white/10">
                                <p className="text-xs text-slate-400 uppercase tracking-wider mb-1">Saldo Patrimonial</p>
                                <p className="text-xl font-bold font-mono text-white">
                                    {formatarMoeda(calcularSaldoPatrimonial)}
                                </p>
                            </div>
                        </div>
                    </div>
                </Card>

                {/* Objetivos */}
                <Card className="bg-slate-900 border-slate-800 p-6 space-y-6 shadow-sm">
                    <div className="flex items-center gap-3 mb-2 border-b border-slate-800 pb-4">
                        <div className="p-2 bg-purple-500/10 rounded-lg">
                            <Wallet className="w-5 h-5 text-purple-400" />
                        </div>
                        <div>
                            <h3 className="text-lg font-bold text-white">Objetivos</h3>
                            <p className="text-xs text-slate-400">O que você busca alcançar</p>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <div className="space-y-2">
                            <Label className={labelClasses}>Objetivo Principal no Momento</Label>
                            <select 
                                value={safeData.objetivo_principal || ''}
                                onChange={(e) => onUpdate('objetivo_principal', e.target.value)}
                                className={`w-full h-10 px-3 py-2 rounded-md outline-none ${inputClasses}`}
                            >
                                <option value="">Selecione...</option>
                                <option value="construcao_patrimonio">Construção de Patrimônio</option>
                                <option value="aposentadoria">Aposentadoria / Independência Financeira</option>
                                <option value="compra_imovel">Compra de Imóvel</option>
                                <option value="saneamento_dividas">Saneamento de Dívidas</option>
                                <option value="protecao_familiar">Proteção Familiar</option>
                                <option value="outro">Outro</option>
                            </select>
                        </div>

                        {safeData.objetivo_principal === 'outro' && (
                             <div className="space-y-2 animate-in fade-in slide-in-from-top-2">
                                 <Label className={labelClasses}>Descreva seu objetivo</Label>
                                 <Textarea 
                                    value={safeData.objetivo_descricao || ''}
                                    onChange={(e) => onUpdate('objetivo_descricao', e.target.value)}
                                    className={`${inputClasses} min-h-[100px] resize-none`}
                                    placeholder="Conte-nos mais sobre seu objetivo financeiro..."
                                 />
                             </div>
                        )}
                    </div>
                </Card>
            </div>

            {/* Documentos */}
            <Card className="bg-slate-900 border-slate-800 p-6 shadow-sm">
                <div className="flex items-center gap-3 mb-6 border-b border-slate-800 pb-4">
                    <div className="p-2 bg-blue-500/10 rounded-lg">
                        <FileText className="w-5 h-5 text-blue-400" />
                    </div>
                    <div>
                        <h3 className="text-lg font-bold text-white">Documentação</h3>
                        <p className="text-xs text-slate-400">Envie os documentos para validação da sua análise financeira.</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <DocumentUpload 
                        tipoDocumento="comprovante_renda"
                        label="Comprovante de Renda (Obrigatório)"
                        descricao="Holerite, Pró-labore ou Extrato"
                        documentos={documents}
                        onUpload={onUploadDocument}
                        onDelete={onDeleteDocument}
                        maxFiles={5}
                    />
                     <DocumentUpload 
                        tipoDocumento="extrato_bancario"
                        label="Extratos Bancários"
                        descricao="Últimos 3 meses (Recomendado)"
                        documentos={documents}
                        onUpload={onUploadDocument}
                        onDelete={onDeleteDocument}
                        maxFiles={5}
                    />
                     <DocumentUpload 
                        tipoDocumento="comprovante_patrimonio"
                        label="Comprovantes de Patrimônio"
                        descricao="IPTU, IPVA, Escrituras"
                        documentos={documents}
                        onUpload={onUploadDocument}
                        onDelete={onDeleteDocument}
                        maxFiles={5}
                    />
                     <DocumentUpload 
                        tipoDocumento="outros_documentos"
                        label="Outros Documentos"
                        descricao="Documentos complementares"
                        documentos={documents}
                        onUpload={onUploadDocument}
                        onDelete={onDeleteDocument}
                        maxFiles={10}
                    />
                </div>
            </Card>

        </div>
    );
}
