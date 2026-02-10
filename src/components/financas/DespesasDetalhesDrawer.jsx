
import React from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet';
import { ScrollArea } from '@/components/ui/scroll-area';
import { formatBRL } from '@/utils/currency';
import { CATEGORIAS_GASTOS } from '@/utils/financasConstants';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, Legend } from 'recharts';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d'];

export default function DespesasDetalhesDrawer({ isOpen, onClose, dados, onAddQuick }) {
  
  // Calculate category totals for chart
  const chartData = Object.entries(CATEGORIAS_GASTOS).map(([catId, catInfo]) => {
     let total = 0;
     // Sum subcategories
     Object.keys(catInfo.subcategorias).forEach(subId => {
        total += (dados[catId]?.[subId] || 0);
     });
     // Sum custom
     const customKey = `${catId}_customizados`;
     if (dados[customKey]) {
        dados[customKey].forEach(item => total += (item.valor || 0));
     }
     
     return { name: catInfo.nome, value: total };
  }).filter(d => d.value > 0);

  const totalGeral = chartData.reduce((acc, curr) => acc + curr.value, 0);

  // Top 5 Expenses logic (simplified for demo, would need granular items in real app)
  const topExpenses = chartData.sort((a, b) => b.value - a.value).slice(0, 5);

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent className="w-[400px] sm:w-[540px] bg-slate-900 border-l border-white/10 text-white overflow-y-auto">
         <SheetHeader className="mb-6">
            <SheetTitle className="text-2xl font-bold text-white">Detalhamento de Despesas</SheetTitle>
            <SheetDescription className="text-slate-400">
               Análise completa dos seus gastos neste mês.
            </SheetDescription>
         </SheetHeader>

         <div className="space-y-8">
            {/* Chart Section */}
            <div className="h-[300px] w-full bg-slate-950/50 rounded-xl border border-white/5 p-4">
               <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                     <Pie
                        data={chartData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                     >
                        {chartData.map((entry, index) => (
                           <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                     </Pie>
                     <RechartsTooltip 
                        formatter={(value) => formatBRL(value)}
                        contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#fff' }}
                     />
                     <Legend verticalAlign="bottom" height={36} iconType="circle" />
                  </PieChart>
               </ResponsiveContainer>
            </div>

            {/* Quick Actions */}
            <Button onClick={onAddQuick} className="w-full bg-rose-600 hover:bg-rose-700 text-white font-bold h-12">
               <Plus className="mr-2 h-5 w-5" /> Novo Lançamento Rápido
            </Button>

            {/* Top Expenses List */}
            <div>
               <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">Maiores Ofensores</h3>
               <div className="space-y-3">
                  {topExpenses.map((expense, idx) => (
                     <div key={idx} className="flex items-center justify-between p-3 bg-white/5 rounded-lg border border-white/5">
                        <div className="flex items-center gap-3">
                           <span className="text-xs font-bold text-slate-500 w-6">#{idx + 1}</span>
                           <span className="font-medium text-slate-200">{expense.name}</span>
                        </div>
                        <div className="text-right">
                           <span className="block font-bold text-white">{formatBRL(expense.value)}</span>
                           <span className="text-xs text-slate-500">{((expense.value / totalGeral) * 100).toFixed(1)}% do total</span>
                        </div>
                     </div>
                  ))}
               </div>
            </div>

            {/* Complete List by Category */}
            <div>
               <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">Lista Completa</h3>
               <div className="space-y-6">
                  {Object.entries(CATEGORIAS_GASTOS).map(([catId, catInfo]) => {
                     const catTotal = chartData.find(c => c.name === catInfo.nome)?.value || 0;
                     if (catTotal === 0) return null;

                     return (
                        <div key={catId} className="space-y-2">
                           <div className="flex justify-between items-center text-sm font-bold text-slate-300 border-b border-white/10 pb-1">
                              <span>{catInfo.nome}</span>
                              <span>{formatBRL(catTotal)}</span>
                           </div>
                           {/* List subitems logic here similar to GastosPanel but read-only list */}
                           <div className="pl-4 space-y-1">
                              {Object.entries(catInfo.subcategorias).map(([subId, subData]) => {
                                 const val = dados[catId]?.[subId];
                                 if (!val) return null;
                                 return (
                                    <div key={subId} className="flex justify-between text-xs text-slate-500">
                                       <span>{subData.label}</span>
                                       <span>{formatBRL(val)}</span>
                                    </div>
                                 )
                              })}
                           </div>
                        </div>
                     );
                  })}
               </div>
            </div>
         </div>
      </SheetContent>
    </Sheet>
  );
}
