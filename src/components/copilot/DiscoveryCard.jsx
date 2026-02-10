import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Loader2, Trash2, AlertCircle, ScanLine, CheckCircle2, Sparkles, ShieldCheck } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { Badge } from '@/components/ui/badge';

export default function DiscoveryCard({ discovery, onExtract, onPublish, onDelete }) {
  const [loading, setLoading] = useState(false);
  const [cardError, setCardError] = useState(null);
  const { toast } = useToast();

  // Robust extraction data access
  let extraction = null;
  if (Array.isArray(discovery.copilot_extractions) && discovery.copilot_extractions.length > 0) {
      extraction = discovery.copilot_extractions[0];
  } else if (discovery.copilot_extractions && !Array.isArray(discovery.copilot_extractions)) {
      extraction = discovery.copilot_extractions;
  }
  
  // Prioritize normalized data if available, else use extracted_data
  const normalized = extraction?.normalized_data;
  const bkzScore = extraction?.bkz_score;
  const validationResult = extraction?.validation_result;
  const data = normalized || extraction?.extracted_data || extraction;

  // Log component state for debugging
  console.log('[DiscoveryCard] Rendering card:', {
    id: discovery.id,
    status: discovery.status,
    ticker: data?.ticker || discovery.ticker,
    hasExtraction: !!extraction,
    hasNormalized: !!normalized,
    hasValidation: !!validationResult,
    extractionData: data
  });

  const handleExtract = async () => {
    try {
      setLoading(true);
      setCardError(null);
      console.log('[DiscoveryCard] Extract clicked for:', discovery.id);
      
      await onExtract(discovery.id);
      
      console.log('[DiscoveryCard] Extraction action completed');
      toast({
        title: 'Extração Concluída',
        description: 'Os dados foram processados com sucesso.',
        className: 'bg-green-50 border-green-200'
      });
    } catch (err) {
      console.error('[DiscoveryCard] Extract error:', err);
      setCardError(err.message);
      toast({
        title: 'Erro na Extração',
        description: err.message,
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handlePublish = async () => {
    try {
      setLoading(true);
      setCardError(null);
      console.log('[DiscoveryCard] Publish clicked for:', discovery.id);
      
      if (!extraction) {
        throw new Error("Dados de extração não encontrados. Tente extrair novamente.");
      }

      await onPublish(discovery.id);
      
      console.log('[DiscoveryCard] Publish action completed');
      toast({
        title: 'Publicado com Sucesso',
        description: 'A oportunidade foi adicionada ao Mapa.',
        className: 'bg-green-50 border-green-200'
      });
    } catch (err) {
      console.error('[DiscoveryCard] Publish error:', err);
      setCardError(err.message);
      toast({
        title: 'Erro na Publicação',
        description: err.message,
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Tem certeza que deseja deletar permanentemente esta descoberta?')) return;
    
    try {
      setLoading(true);
      setCardError(null);
      console.log('[DiscoveryCard] Delete clicked for:', discovery.id);
      
      await onDelete(discovery.id);
      
      toast({
        title: 'Item Deletado',
        description: 'A descoberta foi removida do sistema.',
      });
    } catch (err) {
      console.error('[DiscoveryCard] Delete error:', err);
      setCardError(err.message);
      toast({
        title: 'Erro ao Deletar',
        description: err.message,
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const isDiscovered = discovery.status === 'discovered' || discovery.status === 'pending';
  const isExtracted = discovery.status === 'extracted';
  const isNormalized = discovery.status === 'normalized';
  const isValidated = discovery.status === 'validated';
  const isPublished = discovery.status === 'published';

  // Helper to get border color based on validation status
  const getBorderClass = () => {
    if (isPublished) return 'bg-green-50/50 border-green-200';
    if (cardError) return 'border-red-300 bg-red-50';
    
    if (isValidated && validationResult) {
       if (validationResult.status === 'valid') return 'border-blue-300 ring-1 ring-blue-100 bg-white';
       if (validationResult.status === 'warning') return 'border-yellow-300 ring-1 ring-yellow-100 bg-white';
       if (validationResult.status === 'invalid') return 'border-red-300 ring-1 ring-red-100 bg-white';
    }
    
    if (isNormalized) return 'border-purple-300 ring-1 ring-purple-100 bg-white';
    
    return 'bg-white border-slate-200';
  };

  return (
    <div className={`
      rounded-lg border p-4 transition-all shadow-sm
      ${getBorderClass()}
    `}>
      {/* Error Alert */}
      {cardError && (
        <div className="mb-3 bg-red-100 border border-red-200 rounded p-2 flex gap-2 items-center animate-in fade-in slide-in-from-top-1">
          <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0" />
          <p className="text-xs text-red-700 font-medium">{cardError}</p>
        </div>
      )}

      {/* Header */}
      <div className="mb-3">
        <div className="flex justify-between items-start">
             <div className="font-bold text-slate-800 truncate pr-2">
                {data?.ticker || discovery.ticker || '???'}
                <span className="font-normal text-slate-500 text-sm ml-2">
                    {data?.company_name || discovery.company || 'Empresa'}
                </span>
             </div>
             <Badge variant="outline" className="text-xs">
                {Math.round((discovery.confidence || 0) * 100)}%
             </Badge>
        </div>
        
        <div className="text-xs text-slate-500 mt-1 flex items-center gap-1">
            <span className="uppercase font-bold text-[10px] bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200">
                {discovery.source || 'FONTE'}
            </span>
            <span>•</span>
            <span>{new Date(discovery.created_at).toLocaleDateString('pt-BR')}</span>
        </div>
      </div>

      {/* Normalized Info */}
      {normalized && (
        <div className="mb-2 p-2 bg-purple-50 rounded border border-purple-200">
            <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-bold text-purple-900 uppercase">Score BKZ</span>
            <span className="text-sm font-bold text-purple-600">{bkzScore}/10</span>
            </div>
            {extraction.compatibility?.level && (
                 <div className="flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-purple-500" />
                    <span className="text-xs text-purple-700">Compatibilidade: <b>{extraction.compatibility.level}</b></span>
                 </div>
            )}
        </div>
      )}

      {/* Validation Info (New) */}
      {validationResult && (
        <div className={`mb-3 p-2 rounded border ${
            validationResult.status === 'valid' ? 'bg-blue-50 border-blue-200' :
            validationResult.status === 'warning' ? 'bg-yellow-50 border-yellow-200' :
            'bg-red-50 border-red-200'
        }`}>
            <div className="flex items-center justify-between">
            <span className={`text-xs font-bold uppercase flex items-center gap-1 ${
                validationResult.status === 'valid' ? 'text-blue-900' :
                validationResult.status === 'warning' ? 'text-yellow-900' :
                'text-red-900'
            }`}>
                <ShieldCheck className="w-3 h-3" /> Validação
            </span>
            <span className={`text-xs font-bold ${
                validationResult.status === 'valid' ? 'text-green-600' :
                validationResult.status === 'warning' ? 'text-yellow-600' :
                'text-red-600'
            }`}>
                {validationResult.status === 'valid' ? '✅ Válido' :
                validationResult.status === 'warning' ? '⚠️ Avisos' :
                '❌ Inválido'}
            </span>
            </div>
            {validationResult.issueCount > 0 && (
                <p className="text-[10px] text-red-700 mt-1 font-medium pl-4">• {validationResult.issueCount} problema(s)</p>
            )}
            {validationResult.warningCount > 0 && (
                <p className="text-[10px] text-yellow-700 mt-0.5 font-medium pl-4">• {validationResult.warningCount} aviso(s)</p>
            )}
        </div>
      )}

      {/* Content Preview / Extraction Data */}
      <div className="text-sm text-slate-600 mb-4 bg-slate-50 p-2 rounded border border-slate-100">
         {isExtracted || isNormalized || isValidated || isPublished ? (
            <div className="space-y-1">
                <div className="flex justify-between border-b border-slate-200 pb-1 mb-1">
                    <span className="text-xs uppercase text-slate-400 font-bold">Recomendação</span>
                    <span className={`font-bold ${
                        data?.recommendation?.toLowerCase().includes('compra') ? 'text-green-600' : 
                        data?.recommendation?.toLowerCase().includes('venda') ? 'text-red-600' : 'text-slate-700'
                    }`}>
                        {data?.recommendation || 'N/A'}
                    </span>
                </div>
                <div className="flex justify-between items-center">
                    <span className="text-xs uppercase text-slate-400 font-bold">Preço Alvo</span>
                    <span className="font-bold text-green-600">
                        {data?.price_target || data?.target_price ? 
                         `R$ ${Number(data?.price_target || data?.target_price).toFixed(2)}` : 'N/A'}
                    </span>
                </div>
                <div className="flex justify-between items-center">
                    <span className="text-xs uppercase text-slate-400 font-bold">Entrada</span>
                    <span className="font-medium text-slate-900">
                        {data?.entry_price ? 
                         `R$ ${Number(data?.entry_price).toFixed(2)}` : '-'}
                    </span>
                </div>
            </div>
         ) : (
            <p className="italic text-slate-500 text-xs line-clamp-2">
                "{discovery.report_title || 'Sem título'}"
            </p>
         )}
      </div>

      {/* Actions */}
      <div className="flex gap-2">
        {isDiscovered && onExtract && (
          <Button
            type="button"
            size="sm"
            className="flex-1 bg-purple-600 hover:bg-purple-700 text-white h-8 text-xs font-medium"
            onClick={handleExtract}
            disabled={loading}
          >
            {loading ? <Loader2 className="w-3 h-3 animate-spin mr-1" /> : <ScanLine className="w-3 h-3 mr-1" />}
            Extrair
          </Button>
        )}

        {/* Allow publish from Extracted, Normalized OR Validated states */}
        {(isExtracted || isNormalized || isValidated) && onPublish && (
          <Button
            type="button"
            size="sm"
            className="flex-1 bg-green-600 hover:bg-green-700 text-white h-8 text-xs font-medium shadow-sm"
            onClick={handlePublish}
            disabled={loading}
          >
            {loading ? <Loader2 className="w-3 h-3 animate-spin mr-1" /> : <CheckCircle2 className="w-3 h-3 mr-1" />}
            Publicar
          </Button>
        )}

        {isPublished && (
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="flex-1 text-green-700 bg-green-50 border-green-200 h-8 text-xs opacity-90 cursor-default hover:bg-green-100"
            disabled
          >
            <CheckCircle2 className="w-3 h-3 mr-1" /> Publicado
          </Button>
        )}

        <Button
          type="button"
          size="sm"
          variant="ghost"
          className="h-8 w-8 p-0 text-slate-400 hover:text-red-600 hover:bg-red-50"
          onClick={handleDelete}
          disabled={loading}
        >
          <Trash2 className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}