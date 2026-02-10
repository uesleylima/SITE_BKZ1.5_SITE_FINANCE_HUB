import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { supabase } from '@/lib/customSupabaseClient';
import { useToast } from '@/components/ui/use-toast';
import { Loader2, TrendingUp, AlertTriangle, ArrowRight } from 'lucide-react';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

const SimulateAllocationModal = ({ opportunity, open, onClose }) => {
  const { user } = useAuth();
  const { toast } = useToast();
  
  const [amount, setAmount] = useState(10000);
  const [horizon, setHorizon] = useState('12m');
  const [isSaving, setIsSaving] = useState(false);
  const [simulatedData, setSimulatedData] = useState(null);
  
  // Mock current portfolio data for simulation context
  // In a real app, this would be fetched from user's actual portfolio
  const currentPortfolioValue = 150000; 

  const calculateSimulation = () => {
    const percentage = (amount / (currentPortfolioValue + amount)) * 100;
    const expectedReturn = parseFloat(opportunity.expected_return || 0);
    const expectedGain = amount * (expectedReturn / 100);
    
    // Simple mock calculation for risk/diversification impact
    const riskImpact = opportunity.risk > 50 ? 5 : -2; 
    const diversImpact = 10;

    return {
      totalValue: currentPortfolioValue + amount,
      allocationPct: percentage.toFixed(1),
      expectedGain: expectedGain.toFixed(2),
      newExpectedReturn: expectedReturn, // simplified
      riskImpact,
      diversImpact
    };
  };

  useEffect(() => {
    if (open && opportunity) {
      setSimulatedData(calculateSimulation());
    }
  }, [amount, opportunity, open]);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const data = calculateSimulation();
      
      const { error } = await supabase.from('user_simulations').insert({
        user_id: user.id,
        opportunity_id: opportunity.id,
        amount_invested: amount,
        percentage_of_portfolio: data.allocationPct,
        expected_return: opportunity.expected_return,
        expected_gain: data.expectedGain,
        risk_impact: data.riskImpact,
        diversification_impact: data.diversImpact
      });

      if (error) throw error;
      
      toast({
        title: "Simulação Salva",
        description: "Os dados da simulação foram salvos com sucesso.",
      });
      onClose();
    } catch (error) {
      console.error(error);
      toast({
        variant: "destructive",
        title: "Erro",
        description: "Falha ao salvar simulação.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  if (!opportunity) return null;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl bg-[#1a1a2e] border-[#0f3460] text-white">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold flex items-center gap-2">
            <TrendingUp className="text-[#e94560]" />
            Simular Alocação: {opportunity.ticker}
          </DialogTitle>
          <DialogDescription className="text-slate-400">
            Simule o impacto deste investimento na sua carteira.
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 py-4">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label className="text-slate-300">Valor do Investimento (R$)</Label>
              <Input 
                type="number" 
                value={amount} 
                onChange={(e) => setAmount(Number(e.target.value))}
                className="bg-[#16213e] border-[#0f3460] text-white"
              />
            </div>
            
            <div className="space-y-2">
              <Label className="text-slate-300">Horizonte Temporal</Label>
              <Tabs value={horizon} onValueChange={setHorizon} className="w-full">
                <TabsList className="grid w-full grid-cols-3 bg-[#16213e]">
                  <TabsTrigger value="1m">1 Mês</TabsTrigger>
                  <TabsTrigger value="3m">3 Meses</TabsTrigger>
                  <TabsTrigger value="12m">12 Meses</TabsTrigger>
                </TabsList>
              </Tabs>
            </div>

            <div className="bg-[#16213e] p-4 rounded-lg border border-[#0f3460]">
               <h4 className="text-sm font-bold text-slate-300 mb-2">Impacto Estimado</h4>
               <div className="space-y-2 text-sm">
                 <div className="flex justify-between">
                   <span className="text-slate-400">Alocação na Carteira</span>
                   <span className="font-bold text-blue-400">{simulatedData?.allocationPct}%</span>
                 </div>
                 <div className="flex justify-between">
                   <span className="text-slate-400">Retorno Esperado</span>
                   <span className="font-bold text-green-400">+{opportunity.expected_return}%</span>
                 </div>
                 <div className="flex justify-between">
                   <span className="text-slate-400">Ganho Potencial</span>
                   <span className="font-bold text-green-400">R$ {simulatedData?.expectedGain}</span>
                 </div>
               </div>
            </div>
          </div>

          <div className="flex flex-col items-center justify-center bg-[#16213e] rounded-lg border border-[#0f3460] p-4">
             <h4 className="text-sm font-bold text-slate-300 mb-4 w-full text-left">Composição Simulada</h4>
             <div className="h-[180px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={[
                        { name: 'Carteira Atual', value: currentPortfolioValue },
                        { name: opportunity.ticker, value: amount }
                      ]}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      fill="#8884d8"
                      paddingAngle={5}
                      dataKey="value"
                    >
                      <Cell fill="#0f3460" />
                      <Cell fill="#e94560" />
                    </Pie>
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#1a1a2e', borderColor: '#0f3460', borderRadius: '8px' }}
                      itemStyle={{ color: '#fff' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
             </div>
             <div className="flex gap-4 text-xs mt-2">
               <div className="flex items-center gap-1">
                 <div className="w-3 h-3 bg-[#0f3460] rounded-full"></div>
                 <span className="text-slate-400">Atual</span>
               </div>
               <div className="flex items-center gap-1">
                 <div className="w-3 h-3 bg-[#e94560] rounded-full"></div>
                 <span className="text-slate-400">{opportunity.ticker}</span>
               </div>
             </div>
          </div>
        </div>

        <DialogFooter className="flex flex-col sm:flex-row gap-2">
          <Button variant="outline" onClick={onClose} className="border-[#0f3460] text-slate-300">
            Cancelar
          </Button>
          <Button onClick={handleSave} disabled={isSaving} className="bg-[#e94560] hover:bg-[#c0394d] text-white">
            {isSaving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <ArrowRight className="w-4 h-4 mr-2" />}
            Salvar Simulação
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default SimulateAllocationModal;