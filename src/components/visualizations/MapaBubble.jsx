import React from 'react';
import { 
  ResponsiveContainer, 
  ScatterChart, 
  Scatter, 
  XAxis, 
  YAxis, 
  ZAxis, 
  Tooltip, 
  Legend,
  CartesianGrid
} from 'recharts';
import { getHouseColor } from '@/utils/chartHelpers';
import { Card } from '@/components/ui/card';
import { useToast } from '@/components/ui/use-toast';

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-[#1a1a2e] border border-[#0f3460] p-3 rounded shadow-xl text-white z-50">
        <p className="font-bold text-[#e94560] mb-1">{data.ticker}</p>
        <p className="text-xs text-slate-300 mb-2">{data.name}</p>
        <div className="space-y-1 text-xs">
          <div className="flex justify-between gap-4">
            <span className="text-slate-400">Retorno Esp.:</span>
            <span className="text-[#2ecc71] font-bold">{data.expected_return}%</span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-slate-400">Risco:</span>
            <span className="text-[#f39c12] font-bold">{data.risk}/100</span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-slate-400">Liquidez:</span>
            <span className="text-blue-400 font-bold">{data.liquidity}/100</span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-slate-400">Casa:</span>
            <span style={{ color: getHouseColor(data.house) }} className="font-bold">{data.house}</span>
          </div>
          <div className="pt-2 mt-1 border-t border-white/10 flex justify-between gap-4">
             <span className="text-slate-400">Score BKZ:</span>
             <span className="text-white font-bold bg-[#e94560] px-1.5 rounded">{data.bkz_score}</span>
          </div>
        </div>
      </div>
    );
  }
  return null;
};

const MapaBubble = ({ opportunities, onSelectOpportunity }) => {
  const { toast } = useToast();

  // Group by House to create multiple series (allows different colors easily in Recharts)
  const groupedData = React.useMemo(() => {
    const groups = {};
    opportunities.forEach(opp => {
      if (!groups[opp.house]) groups[opp.house] = [];
      groups[opp.house].push(opp);
    });
    return groups;
  }, [opportunities]);

  if (opportunities.length === 0) {
      return (
          <div className="h-full flex items-center justify-center text-slate-500">
              Sem dados para exibir no mapa.
          </div>
      );
  }

  return (
    <div className="w-full h-full min-h-[500px] bg-[#16213e] rounded-xl border border-[#0f3460] p-4 relative overflow-hidden">
      <div className="absolute top-4 right-4 z-10 bg-[#1a1a2e]/80 p-2 rounded text-xs text-slate-400 pointer-events-none border border-white/5">
         <div className="flex items-center gap-2 mb-1"><span className="w-2 h-2 rounded-full bg-slate-400"></span> Eixo X: Retorno Esperado (%)</div>
         <div className="flex items-center gap-2 mb-1"><span className="w-2 h-2 rounded-full bg-slate-400"></span> Eixo Y: Risco (0-100)</div>
         <div className="flex items-center gap-2"><span className="w-2 h-2 rounded-full border border-slate-400"></span> Tamanho: Liquidez</div>
      </div>

      <ResponsiveContainer width="100%" height="100%">
        <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#2c3e50" />
          <XAxis 
            type="number" 
            dataKey="expected_return" 
            name="Retorno Esperado" 
            unit="%" 
            stroke="#64748b" 
            tick={{ fill: '#94a3b8', fontSize: 10 }}
            label={{ value: 'Retorno Esperado (%)', position: 'bottom', fill: '#94a3b8', fontSize: 12 }}
          />
          <YAxis 
            type="number" 
            dataKey="risk" 
            name="Risco" 
            stroke="#64748b"
            tick={{ fill: '#94a3b8', fontSize: 10 }} 
            label={{ value: 'Risco (0-100)', angle: -90, position: 'insideLeft', fill: '#94a3b8', fontSize: 12 }}
          />
          <ZAxis type="number" dataKey="liquidity" range={[60, 400]} name="Liquidez" />
          <Tooltip content={<CustomTooltip />} cursor={{ strokeDasharray: '3 3' }} />
          <Legend wrapperStyle={{ paddingTop: '20px' }} />
          
          {Object.keys(groupedData).map((house) => (
            <Scatter 
              key={house} 
              name={house} 
              data={groupedData[house]} 
              fill={getHouseColor(house)}
              stroke="#fff"
              strokeWidth={1}
              fillOpacity={0.7}
              onClick={(data) => {
                 // Recharts onclick passes data object sometimes wrapped
                 const opp = data.payload || data;
                 if(opp) onSelectOpportunity(opp);
              }}
              style={{ cursor: 'pointer' }}
            />
          ))}
        </ScatterChart>
      </ResponsiveContainer>
    </div>
  );
};

export default MapaBubble;