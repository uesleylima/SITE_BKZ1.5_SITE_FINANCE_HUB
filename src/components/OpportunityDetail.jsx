import React, { useState } from 'react';
import { 
  X, Shield, TrendingUp, AlertTriangle, Zap, CheckCircle2, 
  BarChart3, Activity, Target, Calendar, ArrowRight, ExternalLink,
  BookOpen, Bell, Search, PlayCircle
} from 'lucide-react';
import { 
  Sheet, 
  SheetContent, 
  SheetHeader, 
  SheetTitle,
  SheetDescription,
  SheetClose,
  SheetFooter
} from "@/components/ui/sheet"; 
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';
import { getHouseColor } from '@/utils/chartHelpers';

// Sub-components
import NotesSection from '@/components/NotesSection';
import SimulateAllocationModal from '@/components/modals/SimulateAllocationModal';
import OriginViewerModal from '@/components/modals/OriginViewerModal';
import ComparisonModal from '@/components/modals/ComparisonModal';
import AlertsManager from '@/components/AlertsManager';

const OpportunityDetail = ({ opportunity, open, onClose, onToggleWatchlist, isWatched, similarOpportunities = [] }) => {
  
  // Modal States
  const [showSimulate, setShowSimulate] = useState(false);
  const [showOrigin, setShowOrigin] = useState(false);
  const [showCompare, setShowCompare] = useState(false);
  const [showAlerts, setShowAlerts] = useState(false);

  if (!opportunity) return null;

  return (
    <>
      <Sheet open={open} onOpenChange={onClose}>
        <SheetContent className="w-full sm:max-w-xl md:max-w-2xl bg-[#1a1a2e] border-l border-[#0f3460] text-white p-0 flex flex-col">
          
          {/* Header */}
          <div className="p-6 border-b border-[#0f3460] bg-[#16213e]">
             <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-3">
                   <div className="w-12 h-12 rounded-lg bg-[#0f3460] flex items-center justify-center text-xl font-black text-white shadow-inner">
                      {opportunity.ticker?.substring(0, 2)}
                   </div>
                   <div>
                      <h2 className="text-2xl font-black tracking-tight flex items-center gap-2">
                         {opportunity.ticker}
                         <Badge className="bg-[#e94560] hover:bg-[#c0394d] text-white border-0 text-[10px] h-5">
                            BKZ {opportunity.bkz_score}
                         </Badge>
                      </h2>
                      <p className="text-slate-400 text-sm">{opportunity.name}</p>
                   </div>
                </div>
                <div className="flex gap-2">
                   <Button variant="ghost" size="icon" onClick={() => setShowAlerts(true)} className="text-slate-400 hover:text-white hover:bg-white/10">
                      <Bell className="w-5 h-5" />
                   </Button>
                   <SheetClose asChild>
                      <Button variant="ghost" size="icon" className="text-slate-400 hover:text-white">
                         <X className="w-5 h-5" />
                      </Button>
                   </SheetClose>
                </div>
             </div>
             
             <div className="flex flex-wrap gap-2">
                <Badge variant="outline" className="border-slate-600 text-slate-300 bg-slate-800/50">{opportunity.type}</Badge>
                <Badge variant="outline" className="border-slate-600 text-slate-300 bg-slate-800/50">{opportunity.horizon}</Badge>
                <Badge variant="outline" className="border-slate-600 text-slate-300 bg-slate-800/50">{opportunity.asset_class}</Badge>
                <Badge 
                  className="text-white border-0" 
                  style={{ backgroundColor: getHouseColor(opportunity.house) }}
                >
                  {opportunity.house}
                </Badge>
             </div>
          </div>

          <ScrollArea className="flex-1">
             <div className="p-6 space-y-8">
                
                {/* Action Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                   <Button variant="outline" onClick={() => setShowOrigin(true)} className="border-[#0f3460] bg-[#16213e] hover:bg-[#1a1a2e] text-xs h-9">
                      <BookOpen className="w-3 h-3 mr-2 text-blue-400" /> Ver Origem
                   </Button>
                   <Button variant="outline" onClick={() => setShowCompare(true)} className="border-[#0f3460] bg-[#16213e] hover:bg-[#1a1a2e] text-xs h-9">
                      <Search className="w-3 h-3 mr-2 text-purple-400" /> Comparar
                   </Button>
                   <Button variant="outline" onClick={() => setShowSimulate(true)} className="border-[#0f3460] bg-[#16213e] hover:bg-[#1a1a2e] text-xs h-9">
                      <PlayCircle className="w-3 h-3 mr-2 text-green-400" /> Simular
                   </Button>
                   <Button variant="outline" onClick={(e) => onToggleWatchlist(e, opportunity.id)} className={cn("border-[#0f3460] bg-[#16213e] hover:bg-[#1a1a2e] text-xs h-9", isWatched ? "text-[#e94560]" : "")}>
                      {isWatched ? "Salvo" : "Salvar"}
                   </Button>
                </div>

                {/* Thesis Section */}
                <section>
                   <h3 className="text-sm font-bold text-[#e94560] uppercase tracking-wider mb-3 flex items-center gap-2">
                      <Zap className="w-4 h-4" /> Tese de Investimento
                   </h3>
                   <div className="bg-[#16213e] p-4 rounded-lg border border-[#0f3460]">
                      <p className="text-slate-300 leading-relaxed text-sm whitespace-pre-wrap">
                         {opportunity.thesis || "Tese detalhada não disponível no momento."}
                      </p>
                   </div>
                </section>

                {/* Levels Grid */}
                <section>
                   <h3 className="text-sm font-bold text-[#e94560] uppercase tracking-wider mb-3 flex items-center gap-2">
                      <Target className="w-4 h-4" /> Níveis de Preço
                   </h3>
                   <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      <div className="bg-[#16213e] p-3 rounded border border-[#0f3460] flex flex-col items-center text-center">
                         <span className="text-[10px] text-slate-500 uppercase font-bold">Entrada</span>
                         <span className="text-lg font-bold text-white">R$ {opportunity.entry_level || '-'}</span>
                      </div>
                      <div className="bg-[#16213e] p-3 rounded border border-[#0f3460] flex flex-col items-center text-center">
                         <span className="text-[10px] text-slate-500 uppercase font-bold">Alvo</span>
                         <span className="text-lg font-bold text-[#2ecc71]">R$ {opportunity.target_level || '-'}</span>
                      </div>
                      <div className="bg-[#16213e] p-3 rounded border border-[#0f3460] flex flex-col items-center text-center">
                         <span className="text-[10px] text-slate-500 uppercase font-bold">Stop</span>
                         <span className="text-lg font-bold text-[#e74c3c]">R$ {opportunity.stop_loss_level || '-'}</span>
                      </div>
                      <div className="bg-[#16213e] p-3 rounded border border-[#0f3460] flex flex-col items-center text-center">
                         <span className="text-[10px] text-slate-500 uppercase font-bold">Potencial</span>
                         <span className="text-lg font-bold text-[#f39c12]">+{opportunity.expected_return}%</span>
                      </div>
                   </div>
                </section>

                {/* BKZ Score Breakdown */}
                <section>
                   <h3 className="text-sm font-bold text-[#e94560] uppercase tracking-wider mb-3 flex items-center gap-2">
                      <Activity className="w-4 h-4" /> Score BKZ Breakdown
                   </h3>
                   <div className="bg-[#16213e] p-4 rounded-lg border border-[#0f3460] space-y-3">
                      {['Valuation / Risco', 'Margem de Segurança', 'Qualidade', 'Catalisadores', 'Liquidez'].map((label, idx) => {
                         const keys = ['valuation', 'safety', 'quality', 'catalyst', 'liquidity'];
                         const score = opportunity.bkz_score_details?.[keys[idx]] || 0;
                         return (
                            <div key={idx} className="flex justify-between items-center border-b border-white/5 pb-2 last:border-0 last:pb-0">
                               <span className="text-sm text-slate-300">{label}</span>
                               <div className="flex gap-1">
                                  {[1, 2].map(i => <div key={i} className={cn("w-3 h-3 rounded-full", score >= i ? "bg-[#e94560]" : "bg-slate-700")} />)}
                               </div>
                            </div>
                         );
                      })}
                   </div>
                   <p className="mt-2 text-xs text-slate-500 italic">{opportunity.bkz_explanation}</p>
                </section>

                {/* Compatibility & Risks */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                   <section>
                      <h3 className="text-sm font-bold text-[#e94560] uppercase tracking-wider mb-3 flex items-center gap-2">
                         <Shield className="w-4 h-4" /> Compatibilidade
                      </h3>
                      <div className={cn("p-4 rounded-lg border", 
                         opportunity.compatibility_status === 'Compatível' ? "bg-green-900/20 border-green-800" :
                         opportunity.compatibility_status === 'Atenção' ? "bg-orange-900/20 border-orange-800" :
                         "bg-red-900/20 border-red-800"
                      )}>
                         <div className="flex items-center gap-2 font-bold mb-1">
                            {opportunity.compatibility_status === 'Compatível' ? <CheckCircle2 className="w-4 h-4 text-green-500" /> : <AlertTriangle className="w-4 h-4 text-orange-500" />}
                            <span className={cn(
                               opportunity.compatibility_status === 'Compatível' ? "text-green-500" :
                               opportunity.compatibility_status === 'Atenção' ? "text-orange-500" : "text-red-500"
                            )}>{opportunity.compatibility_status}</span>
                         </div>
                         <p className="text-xs text-slate-300">{opportunity.compatibility_explanation}</p>
                      </div>
                   </section>

                   <section>
                      <h3 className="text-sm font-bold text-[#e94560] uppercase tracking-wider mb-3 flex items-center gap-2">
                         <AlertTriangle className="w-4 h-4" /> Principais Riscos
                      </h3>
                      <ul className="space-y-2">
                         {(opportunity.risks?.length > 0 ? opportunity.risks : ['Volatilidade de mercado', 'Risco de execução']).map((risk, idx) => (
                            <li key={idx} className="flex items-start gap-2 text-sm text-slate-400">
                               <span className="text-[#e94560] mt-1">•</span> {risk}
                            </li>
                         ))}
                      </ul>
                   </section>
                </div>

                {/* Notes Section */}
                <NotesSection opportunity={opportunity} />

             </div>
          </ScrollArea>

          {/* Footer Actions */}
          <SheetFooter className="p-6 border-t border-[#0f3460] bg-[#16213e] flex-col sm:flex-row gap-3">
             <Button 
               variant="outline" 
               className="flex-1 border-[#0f3460] text-slate-300 hover:text-white hover:bg-white/5"
               onClick={(e) => onToggleWatchlist(e, opportunity.id)}
             >
               {isWatched ? "Remover da Watchlist" : "Adicionar à Watchlist"}
             </Button>
             <Button 
               onClick={() => setShowSimulate(true)}
               className="flex-1 bg-[#e94560] hover:bg-[#c0394d] text-white font-bold"
             >
               Simular Alocação <ArrowRight className="w-4 h-4 ml-2" />
             </Button>
          </SheetFooter>

        </SheetContent>
      </Sheet>

      {/* Modals */}
      <SimulateAllocationModal 
         opportunity={opportunity} 
         open={showSimulate} 
         onClose={() => setShowSimulate(false)} 
      />
      <OriginViewerModal 
         opportunity={opportunity} 
         open={showOrigin} 
         onClose={() => setShowOrigin(false)} 
      />
      <ComparisonModal 
         opportunity={opportunity} 
         similarOpportunities={similarOpportunities} // Pass filtered list from parent usually
         open={showCompare} 
         onClose={() => setShowCompare(false)} 
      />
      <AlertsManager
         opportunity={opportunity}
         open={showAlerts}
         onClose={() => setShowAlerts(false)}
      />
    </>
  );
};

export default OpportunityDetail;