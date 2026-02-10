import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { ExternalLink, FileText, Download, Copy, Quote } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';

const OriginViewerModal = ({ opportunity, open, onClose }) => {
  const { toast } = useToast();

  if (!opportunity) return null;

  const handleCopyLink = () => {
    if (opportunity.report_url) {
       navigator.clipboard.writeText(opportunity.report_url);
       toast({ title: "Link copiado", description: "Link do relatório copiado para a área de transferência." });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl bg-[#1a1a2e] border-[#0f3460] text-white">
        <DialogHeader>
          <div className="flex items-center gap-2 mb-2">
             <Badge className="bg-[#e94560]">{opportunity.house}</Badge>
             <span className="text-xs text-slate-400">
               {opportunity.report_date ? new Date(opportunity.report_date).toLocaleDateString() : 'Data desconhecida'}
             </span>
          </div>
          <DialogTitle className="text-xl font-bold">Origem da Oportunidade: {opportunity.ticker}</DialogTitle>
          <DialogDescription className="text-slate-400">
            Detalhes da fonte e relatório original desta análise.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-6 py-4">
           {/* Report Summary */}
           <div className="bg-[#16213e] p-4 rounded-lg border border-[#0f3460]">
              <h4 className="text-sm font-bold text-slate-300 mb-3 flex items-center gap-2">
                 <Quote className="w-4 h-4 text-[#e94560]" /> Resumo do Relatório
              </h4>
              <ScrollArea className="h-[150px] w-full pr-4">
                 <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-wrap">
                    {opportunity.thesis_summary || opportunity.thesis || "Resumo não disponível."}
                 </p>
              </ScrollArea>
           </div>

           {/* Source Info */}
           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-[#16213e] p-4 rounded-lg border border-[#0f3460]">
                 <h4 className="text-xs uppercase font-bold text-slate-500 mb-2">Casa de Análise</h4>
                 <p className="font-bold text-lg">{opportunity.house}</p>
                 <p className="text-xs text-slate-400 mt-1">Fonte primária da recomendação</p>
              </div>
              
              <div className="bg-[#16213e] p-4 rounded-lg border border-[#0f3460]">
                 <h4 className="text-xs uppercase font-bold text-slate-500 mb-2">Consenso de Mercado</h4>
                 <div className="flex items-center gap-2">
                    <Badge variant="outline" className="border-green-500 text-green-500">{opportunity.consensus_buy_count || 0} Compra</Badge>
                    <Badge variant="outline" className="border-yellow-500 text-yellow-500">{opportunity.consensus_neutral_count || 0} Neutro</Badge>
                    <Badge variant="outline" className="border-red-500 text-red-500">{opportunity.consensus_sell_count || 0} Venda</Badge>
                 </div>
                 <p className="text-xs text-slate-400 mt-2">{opportunity.consensus_summary || "Sem dados de consenso."}</p>
              </div>
           </div>
        </div>

        <DialogFooter className="flex flex-col sm:flex-row gap-2 border-t border-[#0f3460] pt-4">
          <Button variant="outline" onClick={onClose} className="border-[#0f3460] text-slate-300">
            Fechar
          </Button>
          
          <div className="flex gap-2 flex-1 justify-end">
             {opportunity.report_url && (
               <>
                 <Button variant="outline" onClick={handleCopyLink} className="border-[#0f3460] text-slate-300 hover:text-white">
                   <Copy className="w-4 h-4 mr-2" /> Copiar Link
                 </Button>
                 <Button className="bg-[#e94560] hover:bg-[#c0394d] text-white" asChild>
                   <a href={opportunity.report_url} target="_blank" rel="noopener noreferrer">
                     <ExternalLink className="w-4 h-4 mr-2" /> Abrir Relatório
                   </a>
                 </Button>
               </>
             )}
             {!opportunity.report_url && (
               <Button disabled variant="secondary" className="bg-slate-700 text-slate-400 cursor-not-allowed">
                  Link Indisponível
               </Button>
             )}
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default OriginViewerModal;