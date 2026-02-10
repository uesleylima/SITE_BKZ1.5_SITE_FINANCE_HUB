import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const PatrimonyChart = ({ history }) => {
  if (!history || history.length === 0) return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Evolução Patrimonial</CardTitle>
      </CardHeader>
      <CardContent className="h-[350px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={history} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.8}/>
                <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <XAxis 
              dataKey="snapshot_date" 
              tickFormatter={(val) => new Date(val).toLocaleDateString(undefined, { month: 'short', year: '2-digit' })}
            />
            <YAxis tickFormatter={(val) => `R$${val/1000}k`} />
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
            <Tooltip formatter={(val) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val)} />
            <Legend />
            <Area 
              type="monotone" 
              dataKey="patrimonio_total" 
              stroke="#4f46e5" 
              fillOpacity={1} 
              fill="url(#colorTotal)" 
              name="Patrimônio Total"
            />
            <Area 
              type="monotone" 
              dataKey="investimentos_financeiros" 
              stackId="1" 
              stroke="#2563eb" 
              fill="transparent" 
              name="Investimentos"
            />
            <Area 
              type="monotone" 
              dataKey="ativos_manuais" 
              stackId="1" 
              stroke="#10b981" 
              fill="transparent" 
              name="Ativos Físicos"
            />
          </AreaChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
};

export default PatrimonyChart;