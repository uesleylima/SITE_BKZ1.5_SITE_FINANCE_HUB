import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FileText, Download, PieChart, ArrowRight } from 'lucide-react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";

export default function RecommendedPortfolioGrid() {
  const [profile, setProfile] = useState('Conservadora');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const { data: portfolioData } = await supabase
          .from('portfolio_recommendations')
          .select('*')
          .eq('profile_type', profile)
          .maybeSingle();
        
        setData(portfolioData);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [profile]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Carteiras Recomendadas</h2>
          <p className="text-slate-500">Selecione o perfil para visualizar a alocação ideal.</p>
        </div>
        
        <Tabs value={profile} onValueChange={setProfile} className="w-full md:w-auto">
          <TabsList>
            <TabsTrigger value="Conservadora">Conservadora</TabsTrigger>
            <TabsTrigger value="Moderada">Moderada</TabsTrigger>
            <TabsTrigger value="Agressiva">Agressiva</TabsTrigger>
            <TabsTrigger value="Internacional">Internacional</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Allocation Chart/List */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="border-t-4 border-t-blue-600">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <PieChart className="h-5 w-5 text-blue-600" />
                Alocação Sugerida - {profile}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="h-40 flex items-center justify-center text-slate-400">Carregando...</div>
              ) : data && data.allocation_data ? (
                <div className="space-y-4">
                  {Object.entries(data.allocation_data).map(([asset, percentage], idx) => (
                    <div key={idx} className="flex items-center gap-4">
                      <div className="w-32 font-medium text-slate-700">{asset}</div>
                      <div className="flex-1 bg-slate-100 rounded-full h-3 overflow-hidden">
                        <div 
                          className="bg-blue-600 h-full rounded-full transition-all duration-500" 
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                      <div className="w-12 font-bold text-slate-900 text-right">{percentage}%</div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="h-40 flex items-center justify-center text-slate-400 italic">
                  Nenhuma recomendação disponível para este perfil.
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right: PDF Download */}
        <div>
          <Card className="bg-slate-50 border-dashed border-2 border-slate-300 h-full flex flex-col justify-center items-center text-center p-8">
            <div className="bg-white p-4 rounded-full shadow-sm mb-4">
              <FileText className="h-10 w-10 text-red-500" />
            </div>
            <h3 className="font-bold text-xl mb-2">Relatório Completo</h3>
            <p className="text-slate-500 text-sm mb-6">
              Baixe o PDF com a tese de investimento detalhada e os ativos recomendados para o perfil {profile}.
            </p>
            {data && data.pdf_url ? (
              <Button className="w-full bg-slate-900 hover:bg-slate-800" onClick={() => window.open(data.pdf_url, '_blank')}>
                <Download className="mr-2 h-4 w-4" />
                Baixar PDF
              </Button>
            ) : (
              <Button disabled variant="outline" className="w-full">
                Indisponível
              </Button>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}