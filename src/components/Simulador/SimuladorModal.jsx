
import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { SimulatorEngineFactory, calculateSimulation } from './engines/SimuladorEngines';
import { Loader2, Save, Calculator, HelpCircle } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { simuladorService } from '@/services/simuladorService';

export default function SimuladorModal({ isOpen, onClose, simulator }) {
  const [inputData, setInputData] = useState({});
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  const handleCalculate = () => {
    if (!simulator?.engine_key) {
        toast({ title: "Erro", description: "Simulador sem motor de cálculo configurado.", variant: "destructive" });
        return;
    }
    
    setLoading(true);
    // Simulate calculation delay for UX
    setTimeout(() => {
      try {
        const res = calculateSimulation(simulator.engine_key, inputData);
        setResult(res);
        // Toast for feedback
        toast({ title: "Cálculo Realizado", description: "Veja o resultado abaixo.", className: "bg-green-600 text-white" });
      } catch (err) {
        console.error(err);
        toast({ title: "Erro no cálculo", description: "Verifique os dados inseridos.", variant: "destructive" });
      } finally {
        setLoading(false);
      }
    }, 500);
  };

  const handleSave = async () => {
    if (!result) return;
    setSaving(true);
    try {
        await simuladorService.saveSimulation(simulator.id, inputData, result);
        toast({ title: "Simulação Salva", description: "Sua simulação foi registrada com sucesso." });
        onClose();
    } catch (err) {
        console.error(err);
        toast({ title: "Erro ao salvar", description: "Tente novamente mais tarde.", variant: "destructive" });
    } finally {
        setSaving(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl bg-slate-900 border-slate-800 text-white max-h-[90vh] flex flex-col p-0 overflow-hidden">
        <DialogHeader className="p-6 pb-2 bg-slate-900 z-10">
          <DialogTitle className="text-2xl font-bold flex items-center gap-2">
             <span className="bg-blue-600/20 text-blue-400 p-2 rounded-lg">
                <Calculator className="w-5 h-5" />
             </span>
             {simulator?.name}
          </DialogTitle>
          <DialogDescription className="text-slate-400 text-base mt-1">
             {simulator?.description}
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="flex-grow p-6 pt-2">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pb-4">
               {/* Left: Inputs */}
               <div className="space-y-6">
                  <div className="flex items-center gap-2 pb-2 border-b border-white/5">
                     <h4 className="text-sm font-bold uppercase text-blue-400 tracking-wider">Parâmetros</h4>
                  </div>
                  
                  <div className="bg-slate-950/50 p-4 rounded-xl border border-white/5">
                      <SimulatorEngineFactory 
                         engineKey={simulator?.engine_key} 
                         inputData={inputData} 
                         setInputData={setInputData} 
                      />
                  </div>

                  <Button 
                    onClick={handleCalculate} 
                    disabled={loading} 
                    className="w-full bg-blue-600 hover:bg-blue-500 h-12 text-base font-semibold shadow-lg shadow-blue-900/20"
                  >
                    {loading ? <Loader2 className="animate-spin mr-2" /> : 'Calcular Cenário'}
                  </Button>
               </div>

               {/* Right: Results */}
               <div className="flex flex-col h-full">
                  <div className="flex items-center gap-2 pb-2 border-b border-white/5 mb-4">
                     <h4 className="text-sm font-bold uppercase text-green-400 tracking-wider">Análise & Resultado</h4>
                  </div>
                  
                  <div className="bg-slate-800/50 rounded-xl p-6 border border-slate-700 flex-grow relative overflow-hidden">
                     {result ? (
                         <div className="space-y-4 animate-in fade-in zoom-in duration-300 relative z-10">
                            <div className="p-4 bg-green-500/10 border border-green-500/30 rounded-lg shadow-inner">
                               <p className="font-bold text-xl text-green-300 text-center">{result.verdict}</p>
                            </div>
                            
                            <div className="prose prose-invert prose-sm">
                                <p className="text-slate-300 leading-relaxed text-base">{result.details}</p>
                            </div>

                            {/* Optional: Visual Chart Placeholder */}
                            {result.numericValue && (
                                <div className="mt-4 pt-4 border-t border-white/5">
                                    <div className="flex justify-between text-sm text-slate-400 mb-1">
                                        <span>Projeção</span>
                                        <span className="text-white font-bold">{result.numericValue}</span>
                                    </div>
                                    <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                                        <div className="h-full bg-green-500 w-[70%]" />
                                    </div>
                                </div>
                            )}
                         </div>
                      ) : (
                         <div className="h-full min-h-[200px] flex flex-col items-center justify-center text-slate-500 text-center p-4">
                            <HelpCircle className="w-12 h-12 mb-3 opacity-20" />
                            <p className="text-sm">Preencha os dados ao lado e clique em calcular para ver a análise completa da nossa IA.</p>
                         </div>
                      )}
                      
                      {/* Decoration */}
                      <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-green-500/5 rounded-full blur-2xl pointer-events-none" />
                  </div>
               </div>
            </div>
        </ScrollArea>

        <DialogFooter className="p-6 border-t border-slate-800 bg-slate-900 z-10 gap-2 sm:gap-0">
           <Button variant="ghost" onClick={onClose} className="text-slate-400 hover:text-white mr-auto">Cancelar</Button>
           <Button variant="outline" className="border-slate-600 text-slate-300 hover:bg-slate-800" disabled={!result || saving}>
              Ajustar Dados
           </Button>
           <Button onClick={handleSave} disabled={!result || saving} className="bg-green-600 hover:bg-green-500 min-w-[140px]">
              {saving ? <Loader2 className="animate-spin w-4 h-4 mr-2" /> : <Save className="w-4 h-4 mr-2" />}
              Salvar Resultado
           </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
