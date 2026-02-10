import React, { useState, useEffect, useRef } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { PlayCircle, Loader2, Sparkles, Calendar } from 'lucide-react';
import TradeGridLayout from '@/components/TradeGridLayout';

const AdminChartWidget = ({ defaultSymbol }) => {
  const containerId = useRef(`tv_chart_${Math.random().toString(36).substring(7)}`);

  useEffect(() => {
    let script = document.getElementById('tradingview-widget-script');
    if (!script) {
      script = document.createElement('script');
      script.id = 'tradingview-widget-script';
      script.src = 'https://s3.tradingview.com/tv.js';
      script.async = true;
      script.onload = initWidget;
      document.head.appendChild(script);
    } else {
      if (window.TradingView) initWidget();
      else script.onload = initWidget;
    }
    // eslint-disable-next-line
  }, [defaultSymbol]);

  const initWidget = () => {
    if (window.TradingView) {
      new window.TradingView.widget({
        autosize: true,
        symbol: defaultSymbol,
        interval: "D",
        timezone: "America/Sao_Paulo",
        theme: "light",
        style: "1",
        locale: "br",
        toolbar_bg: "#f1f3f6",
        enable_publishing: false,
        allow_symbol_change: true,
        container_id: containerId.current.id,
        hide_side_toolbar: false
      });
    }
  };

  return (
    <div className="w-full h-full bg-slate-50 border border-slate-200 rounded-xl overflow-hidden shadow-sm">
      <div className="w-full h-full" id={containerId.current} ref={containerId} />
    </div>
  );
};

export default function OpportunityGrid({ type = "dia" }) {
  const [loading, setLoading] = useState(true);
  const [opportunities, setOpportunities] = useState([]);
  const [videoConfig, setVideoConfig] = useState(null);
  const table = type === 'dia' ? 'odd_opportunities' : 'osw_opportunities';
  const pageType = type === 'dia' ? 'oportunidade-dia' : 'oportunidade-semana';
  const title = type === 'dia' ? 'Oportunidades do Dia' : 'Oportunidades da Semana';
  const Icon = type === 'dia' ? Sparkles : Calendar;
  const colorClass = type === 'dia' ? 'border-t-amber-500' : 'border-t-purple-500';

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch Opportunities
        const { data: oppsData, error: oppsError } = await supabase
          .from(table)
          .select('*')
          .order('id');
        
        // Fetch Video
        const { data: videoData } = await supabase
          .from('video_settings')
          .select('*')
          .eq('page_type', pageType)
          .maybeSingle();

        if (oppsError) throw oppsError;

        setOpportunities(oppsData);
        setVideoConfig(videoData);
      } catch (error) {
        console.error('Error loading Opportunity data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [table, pageType]);

  const getPositionBadge = (pos) => {
    switch(pos) {
      case 'buy': return <Badge className="bg-green-500 hover:bg-green-600 uppercase">Compra</Badge>;
      case 'sell': return <Badge className="bg-red-500 hover:bg-red-600 uppercase">Venda</Badge>;
      default: return <Badge variant="secondary" className="uppercase">Neutro</Badge>;
    }
  };

  if (loading) return <div className="p-12 flex justify-center"><Loader2 className="animate-spin h-8 w-8 text-blue-500" /></div>;

  const chartSymbol = opportunities.length > 0 && opportunities[0].asset_name 
    ? `BMFBOVESPA:${opportunities[0].asset_name}` 
    : "BMFBOVESPA:IBOV";

  return (
    <TradeGridLayout
      chart={<AdminChartWidget defaultSymbol={chartSymbol} />}
      video={
        <Card className="h-full overflow-hidden flex flex-col border-0 shadow-none bg-transparent">
          <div className="flex-1 bg-black rounded-xl overflow-hidden relative group shadow-md border border-slate-200">
             {videoConfig?.video_url ? (
               <iframe 
                 src={videoConfig.video_url.replace('watch?v=', 'embed/')} 
                 className="w-full h-full absolute inset-0"
                 allowFullScreen
                 title="Live Video"
               />
             ) : (
               <div className="flex flex-col items-center justify-center h-full text-white bg-slate-900">
                 <PlayCircle className="h-16 w-16 mb-4 text-slate-700" />
                 <p className="text-slate-500">Nenhum vídeo configurado</p>
               </div>
             )}
          </div>
          <div className="mt-4">
             <h3 className="font-bold text-lg text-slate-800">
                {videoConfig?.channel_name || `Análise - ${title}`}
             </h3>
             <p className="text-sm text-slate-500">
                Confira a análise detalhada das oportunidades selecionadas.
             </p>
          </div>
        </Card>
      }
    >
      <div className="space-y-6 mt-8">
        <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
           <Icon className="h-5 w-5 text-blue-500" />
           {title} (Destaques)
        </h2>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {opportunities.map((opp) => (
            <Card key={opp.id} className={`border-t-4 ${colorClass} shadow-md hover:shadow-lg transition-shadow`}>
              <CardHeader className="bg-slate-50 pb-4 border-b border-slate-100">
                <div className="flex items-center justify-between">
                  <div className="flex flex-col">
                    <h3 className="text-xl font-black text-slate-800">{opp.asset_name}</h3>
                    <span className="text-xs text-slate-500 font-medium uppercase">{opp.action_type}</span>
                  </div>
                  {getPositionBadge(opp.positioning)}
                </div>
              </CardHeader>
              <CardContent className="p-6 space-y-6">
                
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="space-y-1">
                    <p className="text-xs text-slate-400 uppercase font-bold">Entrada</p>
                    <p className="font-mono font-bold text-blue-600 text-lg">{opp.entry_price || '--'}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs text-slate-400 uppercase font-bold">Preço Atual</p>
                    <p className="font-mono font-medium text-slate-700 text-lg">{opp.current_price || '--'}</p>
                  </div>
                  <div className="space-y-1">
                     <p className="text-xs text-slate-400 uppercase font-bold">Alvo 1</p>
                     <p className="font-mono font-bold text-green-600">{opp.target_initial || '--'}</p>
                  </div>
                  <div className="space-y-1">
                     <p className="text-xs text-slate-400 uppercase font-bold">Alvo Longo</p>
                     <p className="font-mono font-bold text-green-700">{opp.target_long || '--'}</p>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100">
                   <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold text-red-500 uppercase">Stop Loss</span>
                      <span className="font-mono font-bold text-red-600">{opp.stop || '--'}</span>
                   </div>
                   {opp.tip && (
                     <div className="bg-slate-50 p-3 rounded-lg text-xs text-slate-600 italic border border-slate-200 mt-3">
                       "{opp.tip}"
                     </div>
                   )}
                </div>

                <Button className="w-full bg-slate-900 hover:bg-slate-800">
                   Detalhes
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </TradeGridLayout>
  );
}