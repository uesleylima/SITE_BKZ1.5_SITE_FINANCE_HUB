import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import DashboardLayout from '@/components/DashboardLayout';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  AlertCircle,
  Clock,
  ChevronRight,
  Youtube,
  ShieldCheck,
  FileText,
  Info
} from 'lucide-react';
import { supabase } from '@/lib/customSupabaseClient';
import { useToast } from '@/components/ui/use-toast';
import TradeGridLayout from '@/components/TradeGridLayout';
import AdminChartWidget from '@/components/admin/AdminChartWidget';

const SwingTrade = () => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [videoConfig, setVideoConfig] = useState(null);
  const [portfolios, setPortfolios] = useState([]);

  useEffect(() => {
    fetchData();
    fetchVideoConfig();
  }, []);

  const fetchVideoConfig = async () => {
    try {
      const { data, error } = await supabase
        .from('video_settings')
        .select('*')
        .eq('page_type', 'swing-trade')
        .maybeSingle(); // Changed from .single() to .maybeSingle() to avoid 406 error

      if (error) throw error;
      
      if (data) {
        setVideoConfig(data);
      }
    } catch (error) {
      console.error('Error fetching video config:', error);
    }
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('carteiras_recomendadas')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setPortfolios(data || []);
    } catch (error) {
      console.error('Error fetching portfolios:', error);
      toast({
        variant: 'destructive',
        title: 'Erro ao carregar carteiras',
        description: 'Não foi possível carregar as carteiras recomendadas.'
      });
    } finally {
      setLoading(false);
    }
  };

  const getEmbedUrl = (url) => {
    if (!url) return null;
    let videoId = null;
    if (url.includes('youtube.com/watch?v=')) {
      videoId = url.split('v=')[1]?.split('&')[0];
    } else if (url.includes('youtu.be/')) {
      videoId = url.split('youtu.be/')[1]?.split('?')[0];
    }
    return videoId ? `https://www.youtube.com/embed/${videoId}` : null;
  };

  const videoEmbedUrl = videoConfig ? getEmbedUrl(videoConfig.video_url) : null;

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-[50vh]">
          <div className="text-center space-y-4">
             <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-slate-900 mx-auto"></div>
             <p className="text-slate-500">Carregando carteiras...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <Helmet>
        <title>Swing Trade & Carteiras - BKZ</title>
      </Helmet>

      <div className="max-w-7xl mx-auto pb-12">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">Swing Trade</h1>
            <p className="text-slate-500 dark:text-slate-400 max-w-2xl">
              Carteiras recomendadas para médio e longo prazo.
            </p>
          </div>
          <div className="flex items-center gap-2 text-sm text-slate-500 bg-slate-100 dark:bg-slate-800 px-4 py-2 rounded-full">
            <Clock className="w-4 h-4" />
            Atualizado em {new Date().toLocaleDateString('pt-BR')}
          </div>
        </div>

        <TradeGridLayout
          chart={<AdminChartWidget defaultSymbol="BMFBOVESPA:IBOV" />}
          video={
            <div className="h-full bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col">
              <div className="flex-1 bg-black relative">
                {videoEmbedUrl ? (
                  <iframe
                    width="100%"
                    height="100%"
                    src={videoEmbedUrl}
                    title="YouTube video player"
                    frameBorder="0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="absolute inset-0 w-full h-full"
                  ></iframe>
                ) : (
                  <div className="flex items-center justify-center h-full text-slate-500">
                    <p>Nenhum vídeo disponível</p>
                  </div>
                )}
              </div>
              {videoConfig && (
                <div className="p-4 flex items-center gap-3 bg-slate-50 dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800">
                   <div className="p-2 bg-red-600 rounded-full text-white">
                      <Youtube className="w-5 h-5" />
                   </div>
                   <div>
                      <h3 className="font-bold text-sm">Canal Oficial</h3>
                      <p className="text-xs text-slate-500">{videoConfig.channel_name || '@LimaWesley'}</p>
                   </div>
                   <Button variant="ghost" size="sm" className="ml-auto text-xs" onClick={() => window.open(videoConfig.video_url, '_blank')}>
                      Assistir no YouTube <ChevronRight className="w-3 h-3 ml-1" />
                   </Button>
                </div>
              )}
            </div>
          }
        >
          {/* Portfolios Content */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {portfolios.map((portfolio) => (
              <Card key={portfolio.id} className="hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-lg text-blue-600">
                      <ShieldCheck className="w-6 h-6" />
                    </div>
                    {portfolio.tipo && (
                      <Badge variant="secondary">{portfolio.tipo}</Badge>
                    )}
                  </div>
                  
                  <h3 className="text-xl font-bold mb-2">{portfolio.nome}</h3>
                  <p className="text-slate-500 text-sm mb-4 line-clamp-3">
                    {portfolio.descricao || 'Carteira recomendada para investidores que buscam diversificação.'}
                  </p>

                  <div className="space-y-3">
                    {portfolio.pdf_url && (
                      <Button 
                        className="w-full justify-start gap-2" 
                        variant="outline"
                        onClick={() => window.open(portfolio.pdf_url, '_blank')}
                      >
                        <FileText className="w-4 h-4 text-red-500" />
                        Baixar Relatório PDF
                      </Button>
                    )}
                    {portfolio.url_externa && (
                      <Button 
                        className="w-full justify-start gap-2" 
                        variant="secondary"
                        onClick={() => window.open(portfolio.url_externa, '_blank')}
                      >
                        <Info className="w-4 h-4 text-blue-500" />
                        Mais Detalhes
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}

            {portfolios.length === 0 && (
              <div className="col-span-full text-center py-12 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-dashed border-slate-200">
                 <AlertCircle className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                 <h3 className="text-lg font-medium text-slate-900 dark:text-white">Nenhuma carteira disponível</h3>
                 <p className="text-slate-500">Novas recomendações em breve.</p>
              </div>
            )}
          </div>
        </TradeGridLayout>
      </div>
    </DashboardLayout>
  );
};

export default SwingTrade;