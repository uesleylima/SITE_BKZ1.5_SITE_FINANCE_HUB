import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { getOpportunities } from '@/utils/adminOportunidades';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Loader2 } from 'lucide-react';

const OportunidadesAnalytics = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
       const { data } = await getOpportunities();
       if (data) setData(data);
       setLoading(false);
    };
    load();
  }, []);

  if (loading) return <div className="flex justify-center p-12"><Loader2 className="animate-spin w-8 h-8 text-blue-500" /></div>;

  // Compute Stats
  const total = data.length;
  const active = data.filter(i => i.is_active).length;
  const avgScore = total ? (data.reduce((a, b) => a + (Number(b.bkz_score) || 0), 0) / total).toFixed(1) : 0;
  
  // Group by House
  const byHouse = data.reduce((acc, curr) => {
     const h = curr.house || 'Outros';
     acc[h] = (acc[h] || 0) + 1;
     return acc;
  }, {});
  const houseData = Object.entries(byHouse).map(([name, count]) => ({ name, count })).sort((a,b) => b.count - a.count).slice(0, 8);

  // Group by Sector
  const bySector = data.reduce((acc, curr) => {
     const s = curr.sector || 'N/A';
     acc[s] = (acc[s] || 0) + 1;
     return acc;
  }, {});
  const sectorData = Object.entries(bySector).map(([name, count]) => ({ name, count })).sort((a,b) => b.count - a.count).slice(0, 8);

  return (
    <div className="space-y-6">
       {/* KPIs */}
       <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card>
             <CardContent className="pt-6 text-center">
                <div className="text-3xl font-bold text-slate-800 dark:text-white">{total}</div>
                <div className="text-xs text-slate-500 uppercase font-bold mt-1">Total Oportunidades</div>
             </CardContent>
          </Card>
          <Card>
             <CardContent className="pt-6 text-center">
                <div className="text-3xl font-bold text-green-600">{active}</div>
                <div className="text-xs text-slate-500 uppercase font-bold mt-1">Ativas</div>
             </CardContent>
          </Card>
          <Card>
             <CardContent className="pt-6 text-center">
                <div className="text-3xl font-bold text-blue-600">{avgScore}</div>
                <div className="text-xs text-slate-500 uppercase font-bold mt-1">Score BKZ Médio</div>
             </CardContent>
          </Card>
          <Card>
             <CardContent className="pt-6 text-center">
                <div className="text-3xl font-bold text-purple-600">{data.filter(i => i.is_featured).length}</div>
                <div className="text-xs text-slate-500 uppercase font-bold mt-1">Destaques</div>
             </CardContent>
          </Card>
       </div>

       {/* Charts */}
       <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
             <CardHeader><CardTitle className="text-sm">Por Casa de Análise</CardTitle></CardHeader>
             <CardContent className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                   <BarChart data={houseData} layout="vertical" margin={{ left: 20 }}>
                      <XAxis type="number" hide />
                      <YAxis dataKey="name" type="category" width={80} tick={{fontSize: 10}} interval={0} />
                      <Tooltip />
                      <Bar dataKey="count" fill="#3b82f6" radius={[0, 4, 4, 0]} barSize={20}>
                         {houseData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={index % 2 === 0 ? '#3b82f6' : '#60a5fa'} />
                         ))}
                      </Bar>
                   </BarChart>
                </ResponsiveContainer>
             </CardContent>
          </Card>

          <Card>
             <CardHeader><CardTitle className="text-sm">Por Setor</CardTitle></CardHeader>
             <CardContent className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                   <BarChart data={sectorData} margin={{ bottom: 20 }}>
                      <XAxis dataKey="name" tick={{fontSize: 10}} interval={0} angle={-45} textAnchor="end" height={60} />
                      <YAxis hide />
                      <Tooltip />
                      <Bar dataKey="count" fill="#10b981" radius={[4, 4, 0, 0]} barSize={30} />
                   </BarChart>
                </ResponsiveContainer>
             </CardContent>
          </Card>
       </div>
    </div>
  );
};

export default OportunidadesAnalytics;