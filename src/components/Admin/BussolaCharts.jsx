import React, { useEffect, useState } from 'react';
import { BarChart, Bar, PieChart, Pie, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { supabase } from '@/lib/customSupabaseClient';

export default function BussolaCharts() {
  const [productsData, setProductsData] = useState([]);
  const [indicatorsData, setIndicatorsData] = useState([]);
  const [postsData, setPostsData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadChartsData();
  }, []);

  const loadChartsData = async () => {
    try {
      // Buscar produtos
      const { data: products } = await supabase.from('products').select('name, strength');
      if (products) {
        setProductsData(products.map(p => ({
          name: p.name,
          strength: p.strength || 0
        })));
      }

      // Buscar indicadores
      const { data: indicators } = await supabase.from('indicators').select('code, value');
      if (indicators) {
        setIndicatorsData(indicators.map(i => ({
          name: i.code,
          value: Number(i.value) || 0
        })));
      }

      // Buscar posts
      const { data: posts } = await supabase.from('posts').select('status');
      if (posts) {
        const statusCount = {
          draft: posts.filter(p => p.status === 'draft').length,
          scheduled: posts.filter(p => p.status === 'scheduled').length,
          published: posts.filter(p => p.status === 'published').length
        };
        setPostsData([
          { name: 'Rascunho', value: statusCount.draft },
          { name: 'Agendado', value: statusCount.scheduled },
          { name: 'Publicado', value: statusCount.published }
        ]);
      }
    } catch (error) {
      console.error('Erro ao carregar dados dos gráficos:', error);
    } finally {
      setLoading(false);
    }
  };

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];

  if (loading) {
    return <div className="text-center py-8 text-slate-500">Carregando gráficos...</div>;
  }

  return (
    <div className="space-y-8">
      {/* Força dos Produtos */}
      <div className="bg-white dark:bg-slate-900 rounded-lg shadow-md p-6 border border-slate-200 dark:border-slate-800">
        <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-6">Força dos Produtos</h3>
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={productsData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
              <XAxis 
                dataKey="name" 
                angle={-45} 
                textAnchor="end" 
                height={80} 
                tick={{fill: '#64748b'}} 
                axisLine={{stroke: '#cbd5e1'}}
              />
              <YAxis tick={{fill: '#64748b'}} axisLine={{stroke: '#cbd5e1'}} />
              <Tooltip 
                contentStyle={{backgroundColor: '#fff', borderRadius: '8px', border: '1px solid #e2e8f0'}}
                cursor={{fill: '#f1f5f9'}}
              />
              <Bar dataKey="strength" fill="#3b82f6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Posts por Status */}
        <div className="bg-white dark:bg-slate-900 rounded-lg shadow-md p-6 border border-slate-200 dark:border-slate-800">
          <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-6">Posts por Status</h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={postsData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {postsData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-4 mt-4 flex-wrap">
            {postsData.map((entry, index) => (
              <div key={index} className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                <span className="text-sm text-slate-600 dark:text-slate-400">{entry.name}: {entry.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Indicadores Econômicos */}
        <div className="bg-white dark:bg-slate-900 rounded-lg shadow-md p-6 border border-slate-200 dark:border-slate-800">
          <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-6">Indicadores Econômicos</h3>
          <div className="grid grid-cols-2 gap-4">
            {indicatorsData.map((indicator, index) => (
              <div key={index} className="p-4 bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700">
                <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">{indicator.name}</p>
                <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">{indicator.value}%</p>
              </div>
            ))}
            {indicatorsData.length === 0 && (
              <p className="col-span-2 text-center text-slate-500 py-8">Nenhum indicador encontrado.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}