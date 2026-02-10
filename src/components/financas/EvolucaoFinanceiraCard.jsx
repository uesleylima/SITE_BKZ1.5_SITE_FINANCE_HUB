
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { TrendingUp, Target, ArrowRight } from 'lucide-react';
import { formatBRL } from '@/utils/currency';
import { useNavigate } from 'react-router-dom';

export default function EvolucaoFinanceiraCard({ dados12Meses, metaAporte, onVerMetas }) {
  const navigate = useNavigate();
  
  const data = dados12Meses.map(d => ({
    name: d.mes,
    receitas: d.receitas,
    gastos: d.gastos,
    caixa: d.receitas - d.gastos,
    meta: metaAporte
  }));

  const ultimoMes = data[data.length - 1] || { caixa: 0 };
  const penultimoMes = data[data.length - 2] || { caixa: 0 };
  const percentualMelhoria = penultimoMes.caixa !== 0 
    ? ((ultimoMes.caixa - penultimoMes.caixa) / Math.abs(penultimoMes.caixa)) * 100 
    : 0;

  const progressoMeta = metaAporte > 0 ? (ultimoMes.caixa / metaAporte) * 100 : 0;
  const clampedProgress = Math.min(Math.max(progressoMeta, 0), 100);

  return (
    <Card className="h-full bg-slate-900/50 backdrop-blur-sm border border-white/10 rounded-2xl shadow-lg hover:shadow-2xl hover:bg-slate-900/70 hover:border-white/20 transition-all duration-300 ring-1 ring-white/5 flex flex-col">
      <CardHeader className="pb-4 pt-6 border-b border-white/5 flex flex-row items-center justify-between">
        <div className="flex items-center gap-3">
             <div className="p-2 bg-blue-500/10 rounded-lg border border-blue-500/20 text-blue-400">
                <TrendingUp className="w-5 h-5" />
             </div>
             <div>
               <CardTitle className="text-lg font-bold text-white tracking-wide">Evolução Financeira</CardTitle>
               <p className="text-[10px] text-blue-400/80 font-mono uppercase tracking-widest mt-0.5">Performance 12 Meses</p>
             </div>
        </div>
        <div className="flex items-center gap-3">
           <div className="text-right hidden sm:block">
              <p className="text-[10px] uppercase font-bold text-slate-500">Tendência</p>
              <div className={`flex items-center justify-end gap-1 font-bold ${percentualMelhoria >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                 {percentualMelhoria >= 0 ? '↑' : '↓'} {Math.abs(percentualMelhoria).toFixed(1)}%
              </div>
           </div>
           <Button variant="outline" size="sm" onClick={() => navigate('/planejamento')} className="hidden sm:flex border-white/10 bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white text-xs h-8">
             Metas <ArrowRight className="w-3 h-3 ml-1" />
           </Button>
        </div>
      </CardHeader>
      
      <CardContent className="p-6 flex-1 min-h-[300px] flex flex-col">
        <div className="flex-1 w-full min-h-[250px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
              <XAxis 
                dataKey="name" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fontSize: 10, fill: '#64748b' }} 
                dy={10}
              />
              <YAxis 
                axisLine={false} 
                tickLine={false} 
                tick={{ fontSize: 10, fill: '#64748b' }} 
                tickFormatter={(value) => `R$${value/1000}k`}
              />
              <Tooltip 
                contentStyle={{ borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)', backgroundColor: '#0f172a', color: '#fff' }}
                itemStyle={{ color: '#cbd5e1' }}
                formatter={(value) => formatBRL(value)}
              />
              <Legend iconType="circle" wrapperStyle={{ fontSize: '10px', paddingTop: '15px', opacity: 0.7 }} />
              
              <Line 
                type="monotone" 
                dataKey="receitas" 
                name="Receitas" 
                stroke="#10b981" 
                strokeWidth={2} 
                dot={{ r: 3, strokeWidth: 1, fill: '#0f172a' }} 
                activeDot={{ r: 5 }}
              />
              <Line 
                type="monotone" 
                dataKey="gastos" 
                name="Gastos" 
                stroke="#ef4444" 
                strokeWidth={2} 
                dot={{ r: 3, strokeWidth: 1, fill: '#0f172a' }} 
                activeDot={{ r: 5 }}
              />
              <Line 
                type="monotone" 
                dataKey="caixa" 
                name="Caixa" 
                stroke="#3b82f6" 
                strokeWidth={3} 
                dot={{ r: 4, strokeWidth: 2, fill: '#0f172a' }} 
                activeDot={{ r: 6 }}
              />
              <Line 
                type="monotone" 
                dataKey="meta" 
                name="Meta" 
                stroke="#f97316" 
                strokeDasharray="5 5" 
                strokeWidth={2} 
                dot={false} 
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="mt-6 pt-4 border-t border-white/5">
           <div className="flex justify-between items-center mb-3">
              <div className="flex items-center gap-2">
                 <Target className="w-4 h-4 text-orange-400" />
                 <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Meta de Aporte</span>
              </div>
              <span className="text-sm font-black text-white">{formatBRL(metaAporte)}</span>
           </div>
           
           <div className="relative h-2 w-full bg-slate-800 rounded-full overflow-hidden">
              <div 
                className="absolute top-0 left-0 h-full bg-gradient-to-r from-orange-500 to-yellow-500 transition-all duration-700 shadow-[0_0_10px_rgba(249,115,22,0.5)]"
                style={{ width: `${clampedProgress}%` }}
              />
           </div>
           <div className="flex justify-between mt-2">
               <span className="text-[10px] font-bold text-slate-500">0%</span>
               <span className="text-[10px] font-bold text-orange-400">{progressoMeta.toFixed(0)}% Atingido</span>
               <span className="text-[10px] font-bold text-slate-500">100%</span>
           </div>
           
           {metaAporte > 0 && ultimoMes.caixa < metaAporte && (
             <p className="text-[10px] text-center mt-3 text-slate-400 bg-white/5 py-2 rounded-lg border border-white/5">
               Faltam <span className="font-bold text-orange-400">{formatBRL(metaAporte - ultimoMes.caixa)}</span> para atingir sua meta.
             </p>
           )}
           {metaAporte > 0 && ultimoMes.caixa >= metaAporte && (
             <p className="text-[10px] text-center mt-3 text-emerald-400 font-bold bg-emerald-500/10 py-2 rounded-lg border border-emerald-500/20">
               Parabéns! Você superou sua meta de aporte! 🚀
             </p>
           )}
        </div>
      </CardContent>
    </Card>
  );
}
