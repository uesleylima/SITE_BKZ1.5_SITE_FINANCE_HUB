
import React, { useState, useEffect, useRef } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { PlayCircle, Loader2, Zap } from 'lucide-react';
import TradeGridLayout from '@/components/TradeGridLayout';

const AdminChartWidget = ({ defaultSymbol = "BMFBOVESPA:WIN1!" }) => {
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
      if (window.TradingView) {
        initWidget();
      } else {
        script.onload = initWidget;
      }
    }

    // eslint-disable-next-line
  }, []);

  const initWidget = () => {
    if (window.TradingView) {
      new window.TradingView.widget({
        autosize: true,
        symbol: defaultSymbol,
        interval: "15",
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

export default function DayTradeGrid() {
  const [loading, setLoading] = useState(true);
  const [assets, setAssets] = useState([]);
  const [videoConfig, setVideoConfig] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch Assets
        const { data: assetsData, error: assetsError } = await supabase
          .from('dt_assets')
          .select('*')
          .order('id');
        
        // Fetch Positions
        // We select 'entry_price' (text) which is native to this table.
        // We also check for 'buy_value' existence in case schema was updated, but prioritize entry_price for display.
        const { data: positionsData, error: positionsError } = await supabase
          .from('dt_positions')
          .select('asset_id, positioning, current_price, entry_price, initial_target, long_target, expected_stop, tip');

        // Fetch Video
        const { data: videoData } = await supabase
          .from('video_settings')
          .select('*')
          .eq('page_type', 'day-trade')
          .maybeSingle();

        if (assetsError) throw assetsError;
        if (positionsError) throw positionsError;

        // Merge assets with positions
        const mergedAssets = assetsData.map(asset => {
          const pos = positionsData.find(p => p.asset_id === asset.id) || {};
          return { ...asset, ...pos };
        });

        setAssets(mergedAssets);
        setVideoConfig(videoData);
      } catch (error) {
        console.error('Error loading Day Trade data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const getPositionBadge = (pos) => {
    switch(pos) {
      case 'buy': return <Badge className="bg-green-500 hover:bg-green-600 uppercase">Compra</Badge>;
      case 'sell': return <Badge className="bg-red-500 hover:bg-red-600 uppercase">Venda</Badge>;
      default: return <Badge variant="secondary" className="uppercase">Neutro</Badge>;
    }
  };

  if (loading) return <div className="p-12 flex justify-center"><Loader2 className="animate-spin h-8 w-8 text-blue-500" /></div>;

  return (
    <TradeGridLayout
      chart={<AdminChartWidget />}
      video={
        <Card className="h-full overflow-hidden flex flex-col border-0 shadow-none bg-transparent">
          <div className="flex-1 bg-black rounded-xl overflow-hidden relative group shadow-md border border-slate-200">
             {videoConfig?.video_url ? (
               <iframe 
                 src={videoConfig.video_url.replace('watch?v=', 'embed/')} 
                 className="w-full h-full absolute inset-0"
                 allowFullScreen
                 title="Day Trade Live"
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
                {videoConfig?.channel_name || 'Sala ao Vivo - Day Trade'}
             </h3>
             <p className="text-sm text-slate-500">
                Acompanhe nossas operações em tempo real com especialistas do mercado.
             </p>
          </div>
        </Card>
      }
    >
      <div className="space-y-6 mt-8">
        <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
           <Zap className="h-5 w-5 text-blue-500" />
           Cenário dos Ativos (3 Possibilidades)
        </h2>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {assets.map((asset) => (
            <Card key={asset.id} className="border-t-4 border-t-blue-500 shadow-md hover:shadow-lg transition-shadow">
              <CardHeader className="bg-slate-50 pb-4 border-b border-slate-100">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <h3 className="text-xl font-black text-slate-800">{asset.symbol}</h3>
                    <span className="text-sm text-slate-500 font-medium">({asset.name})</span>
                  </div>
                  {getPositionBadge(asset.positioning)}
                </div>
              </CardHeader>
              <CardContent className="p-6 space-y-6">
                
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="space-y-1">
                    <p className="text-xs text-slate-400 uppercase font-bold">Entrada</p>
                    <p className="font-mono font-bold text-blue-600 text-lg">{asset.entry_price || asset.buy_value || '--'}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs text-slate-400 uppercase font-bold">Preço Atual</p>
                    <p className="font-mono font-medium text-slate-700 text-lg">{asset.current_price || '--'}</p>
                  </div>
                  <div className="space-y-1">
                     <p className="text-xs text-slate-400 uppercase font-bold">Alvo 1</p>
                     <p className="font-mono font-bold text-green-600">{asset.initial_target || '--'}</p>
                  </div>
                  <div className="space-y-1">
                     <p className="text-xs text-slate-400 uppercase font-bold">Alvo Longo</p>
                     <p className="font-mono font-bold text-green-700">{asset.long_target || '--'}</p>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100">
                   <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold text-red-500 uppercase">Stop Loss</span>
                      <span className="font-mono font-bold text-red-600">{asset.expected_stop || '--'}</span>
                   </div>
                   {asset.tip && (
                     <div className="bg-blue-50 p-3 rounded-lg text-xs text-slate-600 italic border border-blue-100 mt-3">
                       "{asset.tip}"
                     </div>
                   )}
                </div>

                <Button className="w-full bg-slate-900 hover:bg-slate-800">
                   Ver Análise Completa
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </TradeGridLayout>
  );
}
