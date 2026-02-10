import React from 'react';
import { ResponsiveContainer, Treemap, Tooltip } from 'recharts';
import { getAssetColor } from '@/utils/chartHelpers';

const CustomTreemapContent = (props) => {
    const { root, depth, x, y, width, height, index, payload, colors, rank, name, value, avgScore } = props;

    return (
      <g>
        <rect
          x={x}
          y={y}
          width={width}
          height={height}
          style={{
            fill: getAssetColor(name) || '#64748b',
            stroke: '#16213e',
            strokeWidth: 2 / (depth + 1e-10),
            strokeOpacity: 1 / (depth + 1e-10),
          }}
        />
        {width > 50 && height > 30 && (
          <text
            x={x + width / 2}
            y={y + height / 2}
            textAnchor="middle"
            fill="#fff"
            fontSize={12}
            fontWeight="bold"
            className="drop-shadow-md"
          >
            {name}
          </text>
        )}
        {width > 50 && height > 50 && (
          <text
            x={x + width / 2}
            y={y + height / 2 + 16}
            textAnchor="middle"
            fill="rgba(255,255,255,0.7)"
            fontSize={10}
          >
            {value} opps
          </text>
        )}
      </g>
    );
};

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-[#1a1a2e] border border-[#0f3460] p-3 rounded shadow-xl text-white z-50">
        <p className="font-bold text-[#e94560] mb-1">{data.name}</p>
        <div className="space-y-1 text-xs">
           <div className="flex justify-between gap-4">
              <span className="text-slate-400">Total Oportunidades:</span>
              <span className="text-white font-bold">{data.value}</span>
           </div>
           <div className="flex justify-between gap-4">
              <span className="text-slate-400">Score BKZ Médio:</span>
              <span className="text-[#2ecc71] font-bold">{data.avgScore}</span>
           </div>
        </div>
      </div>
    );
  }
  return null;
};

const MapaTreemap = ({ opportunities, onSelectOpportunity }) => {
  
  // Aggregate data by Asset Class
  const data = React.useMemo(() => {
     const agg = {};
     opportunities.forEach(opp => {
        if (!agg[opp.asset_class]) {
            agg[opp.asset_class] = { name: opp.asset_class, size: 0, scoreSum: 0, count: 0 };
        }
        // Size weight: Basic count, could be weighted by score
        agg[opp.asset_class].size += 10; 
        agg[opp.asset_class].count += 1; 
        agg[opp.asset_class].scoreSum += parseFloat(opp.bkz_score || 0);
     });

     return Object.values(agg).map(item => ({
         name: item.name,
         value: item.count, // Using count for block size for clarity
         avgScore: (item.scoreSum / item.count).toFixed(1)
     })).sort((a,b) => b.value - a.value);
  }, [opportunities]);

  if (opportunities.length === 0) {
      return (
          <div className="h-full flex items-center justify-center text-slate-500">
              Sem dados para exibir no treemap.
          </div>
      );
  }

  return (
    <div className="w-full h-full min-h-[500px] bg-[#16213e] rounded-xl border border-[#0f3460] p-4 relative overflow-hidden flex flex-col">
       <div className="flex justify-between items-center mb-4 px-2">
           <h3 className="text-sm font-bold text-slate-300">Distribuição por Classe de Ativo</h3>
       </div>
       
       <div className="flex-1 min-h-0">
         <ResponsiveContainer width="100%" height="100%">
            <Treemap
                data={data}
                dataKey="value"
                aspectRatio={4 / 3}
                stroke="#fff"
                fill="#8884d8"
                content={<CustomTreemapContent />}
            >
                <Tooltip content={<CustomTooltip />} />
            </Treemap>
         </ResponsiveContainer>
       </div>
    </div>
  );
};

export default MapaTreemap;