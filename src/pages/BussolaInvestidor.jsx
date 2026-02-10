import React, { useState, useEffect, useRef, memo } from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import DashboardLayout from '@/components/DashboardLayout';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { supabase } from '@/lib/customSupabaseClient';
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  BarChart3, 
  Globe, 
  Building, 
  Flame, 
  Newspaper, 
  Eye, 
  ExternalLink, 
  User,
  Clock,
  ChevronRight
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { ScrollArea } from "@/components/ui/scroll-area";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';

// --- Components ---

// Memoized TradingView Widget
const TradingViewWidget = memo(({ tabs, height = 400, containerId }) => {
  const containerRef = useRef(null);
  const scriptRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current) return;
    if (scriptRef.current) return;

    const widgetDiv = document.createElement("div");
    widgetDiv.className = "tradingview-widget-container__widget";
    widgetDiv.style.height = "100%";
    widgetDiv.style.width = "100%";
    
    containerRef.current.innerHTML = '';
    containerRef.current.appendChild(widgetDiv);

    const script = document.createElement("script");
    script.src = "https://s3.tradingview.com/external-embedding/embed-widget-market-overview.js";
    script.type = "text/javascript";
    script.async = true;

    const config = {
      colorTheme: "light",
      dateRange: "12M",
      showChart: true,
      locale: "br",
      largeChartUrl: "",
      isTransparent: true,
      showSymbolLogo: true,
      showFloatingTooltip: false,
      width: "100%",
      height: height,
      plotLineColorGrowing: "rgba(41, 98, 255, 1)",
      plotLineColorFalling: "rgba(41, 98, 255, 1)",
      gridLineColor: "rgba(240, 243, 250, 0)",
      scaleFontColor: "rgba(106, 109, 120, 1)",
      belowLineFillColorGrowing: "rgba(41, 98, 255, 0.12)",
      belowLineFillColorFalling: "rgba(41, 98, 255, 0.12)",
      belowLineFillColorGrowingBottom: "rgba(41, 98, 255, 0)",
      belowLineFillColorFallingBottom: "rgba(41, 98, 255, 0)",
      symbolActiveColor: "rgba(41, 98, 255, 0.12)",
      tabs: tabs || []
    };

    if (document.documentElement.classList.contains('dark') || document.documentElement.getAttribute('data-theme') === 'dark') {
      config.colorTheme = "dark";
      config.gridLineColor = "rgba(255, 255, 255, 0.05)";
      config.scaleFontColor = "rgba(200, 200, 200, 1)";
    }

    script.innerHTML = JSON.stringify(config);
    containerRef.current.appendChild(script);
    scriptRef.current = script;

  }, [tabs, height, containerId]);

  return (
    <div className="tradingview-widget-container w-full h-full" ref={containerRef} style={{ height: height }}>
    </div>
  );
});
TradingViewWidget.displayName = "TradingViewWidget";

// TradingView Hotlists Widget
const TradingViewHotlistsWidget = memo(({ height = 400, containerId, exchange = "BMFBOVESPA" }) => {
  const containerRef = useRef(null);
  const scriptRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current) return;
    if (scriptRef.current) return;

    const widgetDiv = document.createElement("div");
    widgetDiv.className = "tradingview-widget-container__widget";
    widgetDiv.style.height = "100%";
    widgetDiv.style.width = "100%";
    
    containerRef.current.innerHTML = '';
    containerRef.current.appendChild(widgetDiv);

    const script = document.createElement("script");
    script.src = "https://s3.tradingview.com/external-embedding/embed-widget-hotlists.js";
    script.type = "text/javascript";
    script.async = true;

    const config = {
      colorTheme: "light",
      dateRange: "12M",
      exchange: exchange,
      showChart: true,
      locale: "br",
      largeChartUrl: "",
      isTransparent: true,
      showSymbolLogo: true,
      showFloatingTooltip: false,
      width: "100%",
      height: height,
      plotLineColorGrowing: "rgba(41, 98, 255, 1)",
      plotLineColorFalling: "rgba(41, 98, 255, 1)",
      gridLineColor: "rgba(240, 243, 250, 0)",
      scaleFontColor: "rgba(106, 109, 120, 1)",
      belowLineFillColorGrowing: "rgba(41, 98, 255, 0.12)",
      belowLineFillColorFalling: "rgba(41, 98, 255, 0.12)",
      belowLineFillColorGrowingBottom: "rgba(41, 98, 255, 0)",
      belowLineFillColorFallingBottom: "rgba(41, 98, 255, 0)",
      symbolActiveColor: "rgba(41, 98, 255, 0.12)"
    };

    if (document.documentElement.classList.contains('dark') || document.documentElement.getAttribute('data-theme') === 'dark') {
      config.colorTheme = "dark";
      config.gridLineColor = "rgba(255, 255, 255, 0.05)";
      config.scaleFontColor = "rgba(200, 200, 200, 1)";
    }

    script.innerHTML = JSON.stringify(config);
    containerRef.current.appendChild(script);
    scriptRef.current = script;

  }, [height, containerId, exchange]);

  return (
    <div className="tradingview-widget-container w-full h-full" ref={containerRef} style={{ height: height }}>
    </div>
  );
});
TradingViewHotlistsWidget.displayName = "TradingViewHotlistsWidget";

// Enhanced News Item Component with Dialog
const NewsItem = ({ item }) => {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <div 
          className="group relative p-4 rounded-xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 hover:shadow-md hover:border-blue-200 dark:hover:border-blue-800 transition-all cursor-pointer"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1">
              <h4 className="font-semibold text-slate-800 dark:text-slate-100 text-sm leading-snug group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors line-clamp-2 mb-2">
                {item.title}
              </h4>
              <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                <span className="flex items-center gap-1 font-medium text-slate-600 dark:text-slate-300">
                  <User className="w-3 h-3" />
                  {item.author}
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {new Date(item.pubDate).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            </div>
            <div className="bg-slate-100 dark:bg-slate-700 rounded-full p-1.5 opacity-0 group-hover:opacity-100 transition-opacity -mr-1">
              <ChevronRight className="w-4 h-4 text-blue-500" />
            </div>
          </div>
        </div>
      </DialogTrigger>
      
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center gap-2 mb-2">
             <Badge variant="outline" className="text-blue-600 border-blue-200 bg-blue-50 dark:bg-blue-900/20 dark:text-blue-300 dark:border-blue-800">
               Notícia
             </Badge>
             <span className="text-xs text-slate-500 dark:text-slate-400">
               {new Date(item.pubDate).toLocaleString('pt-BR')}
             </span>
          </div>
          <DialogTitle className="text-xl sm:text-2xl leading-tight mb-2">
            {item.title}
          </DialogTitle>
          <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400 pb-4 border-b border-slate-100 dark:border-slate-800">
             <User className="w-4 h-4" />
             <span>Por {item.author}</span>
             <span>•</span>
             <span>Investing.com</span>
          </div>
        </DialogHeader>
        
        <div className="py-4 space-y-4">
          {item.imageUrl && (
            <div className="w-full h-48 sm:h-64 rounded-xl overflow-hidden mb-4 bg-slate-100 dark:bg-slate-800">
              <img 
                src={item.imageUrl} 
                alt={item.title} 
                className="w-full h-full object-cover"
                onError={(e) => { e.target.style.display = 'none'; }}
              />
            </div>
          )}
          
          <div className="text-slate-700 dark:text-slate-300 leading-relaxed text-base whitespace-pre-line">
            {item.description}
          </div>
          
          <div className="pt-6 mt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end">
            <Button asChild className="gap-2 bg-blue-600 hover:bg-blue-700 text-white">
              <a href={item.link} target="_blank" rel="noopener noreferrer">
                Ler matéria completa no Investing.com
                <ExternalLink className="w-4 h-4" />
              </a>
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

// Refined RSS News Widget
const RSSNewsWidget = () => {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchRSS = async () => {
      setLoading(true);
      setError(null);
      
      try {
        // Updated RSS URL
        const RSS_URL = 'https://br.investing.com/rss/news_285.rss';
        const PROXY_URL = `https://api.allorigins.win/get?url=${encodeURIComponent(RSS_URL)}`;
        
        const response = await fetch(PROXY_URL);
        
        if (!response.ok) {
          throw new Error(`Failed to fetch: ${response.status}`);
        }

        const json = await response.json();
        const str = json.contents;
        
        if (!str) {
          throw new Error('Empty response from proxy');
        }

        const parser = new DOMParser();
        const xmlDoc = parser.parseFromString(str, "text/xml");
        
        const items = xmlDoc.querySelectorAll("item");
        const newsItems = [];
        
        // Process max 5 items
        for (let i = 0; i < Math.min(items.length, 5); i++) {
          const item = items[i];
          
          // Helper to safely get text content
          const getText = (tag) => item.querySelector(tag)?.textContent || "";
          
          // Image extraction logic
          let imageUrl = null;
          const mediaContent = item.getElementsByTagName("media:content")[0];
          const enclosure = item.querySelector("enclosure");
          
          if (mediaContent) {
            imageUrl = mediaContent.getAttribute("url");
          } else if (enclosure && enclosure.getAttribute("type")?.startsWith("image")) {
            imageUrl = enclosure.getAttribute("url");
          } else {
            // Try to find img tag in description
            const descriptionHtml = getText("description");
            const imgMatch = descriptionHtml.match(/<img[^>]+src="([^">]+)"/);
            if (imgMatch) imageUrl = imgMatch[1];
          }

          // Clean description
          let cleanDescription = getText("description")
            .replace(/<[^>]*>?/gm, '') // Remove HTML tags
            .replace(/&nbsp;/g, ' ')
            .trim();

          // If description is too short, sometimes the content is better
          const contentEncoded = item.getElementsByTagName("content:encoded")[0]?.textContent;
          if (contentEncoded) {
             const cleanContent = contentEncoded.replace(/<[^>]*>?/gm, '').trim();
             if (cleanContent.length > cleanDescription.length) {
               cleanDescription = cleanContent;
             }
          }

          // Fallback author
          let author = getText("dc:creator") || getText("author") || "Investing.com";

          newsItems.push({
            title: getText("title") || "Sem título",
            link: getText("link") || "#",
            pubDate: getText("pubDate") || new Date().toISOString(),
            author: author,
            imageUrl: imageUrl,
            description: cleanDescription || "Clique para ler a matéria completa."
          });
        }

        if (newsItems.length === 0) {
           throw new Error("Nenhuma notícia encontrada no feed.");
        }

        setNews(newsItems);
      } catch (err) {
        console.error("News fetch error:", err);
        setError("Não foi possível carregar as notícias. Tente novamente mais tarde.");
      } finally {
        setLoading(false);
      }
    };

    fetchRSS();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[400px] text-slate-400 gap-3">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-amber-500"></div>
        <p className="text-sm">Carregando últimas notícias...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-[400px] text-center p-6 text-slate-500 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
        <Newspaper className="w-10 h-10 mb-2 opacity-50" />
        <p className="text-sm font-medium">{error}</p>
        <Button variant="link" onClick={() => window.location.reload()} className="mt-2 text-blue-500">
          Tentar novamente
        </Button>
      </div>
    );
  }

  return (
    <ScrollArea className="h-[400px] w-full pr-4">
      <div className="space-y-3 pb-2">
        {news.map((item, index) => (
          <NewsItem key={index} item={item} />
        ))}
      </div>
    </ScrollArea>
  );
};

const EconomicIndicator = ({ title, value, subvalue, trend, icon: Icon, color }) => (
  <div className="flex items-center justify-between p-4 bg-white/50 dark:bg-slate-800/50 rounded-lg border border-slate-100 dark:border-slate-700 hover:shadow-md transition-all duration-300">
    <div className="flex items-center gap-3">
      <div className={`p-2 rounded-lg ${color}`}>
        <Icon className="w-5 h-5 text-white" />
      </div>
      <div>
        <h3 className="text-sm font-medium text-slate-500 dark:text-slate-400">{title}</h3>
        <p className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
          {value}
          {trend === 'up' && <TrendingUp className="w-4 h-4 text-green-500" />}
          {trend === 'down' && <TrendingDown className="w-4 h-4 text-red-500" />}
        </p>
      </div>
    </div>
    <div className="text-right">
       <span className={cn(
         "text-xs font-medium px-2 py-1 rounded-full",
         trend === 'up' ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400" :
         trend === 'down' ? "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400" :
         "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-400"
       )}>
         {subvalue}
       </span>
    </div>
  </div>
);

const VisaoSafraList = () => {
  const [visions, setVisions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchVisions = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from('visao_safra')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(5); // Last 5 visions

      if (!error && data) {
        setVisions(data);
      }
      setLoading(false);
    };

    fetchVisions();
  }, []);

  if (loading) return <div className="p-4 text-center text-sm text-slate-400">Carregando visão...</div>;
  if (visions.length === 0) return <div className="p-4 text-center text-sm text-slate-400">Nenhuma análise disponível.</div>;

  return (
    <ScrollArea className="h-[400px] w-full pr-4">
      <div className="space-y-4">
        {visions.map((vision) => (
          <div key={vision.id} className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700">
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-semibold text-slate-900 dark:text-white text-sm">{vision.title}</h4>
              <span className="text-xs text-slate-400">{new Date(vision.created_at).toLocaleDateString('pt-BR')}</span>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300 whitespace-pre-wrap leading-relaxed">
              {vision.content}
            </p>
          </div>
        ))}
      </div>
    </ScrollArea>
  );
};

const BussolaInvestidor = () => {
  const [selectedPeriod, setSelectedPeriod] = useState('all');
  const [indicators, setIndicators] = useState({
    selic: { value: '11.25%', trend: 'neutral' },
    ipca: { value: '4.50%', trend: 'up' },
    dolar: { value: '5.85', trend: 'up' },
    pib: { value: '2.9%', trend: 'up' },
    cdi: { value: '11.15%', trend: 'neutral' }
  });

  // Effect to simulate live updates for Dollar
  useEffect(() => {
    const interval = setInterval(() => {
      setIndicators(prev => {
        const variation = (Math.random() * 0.02) - 0.01;
        const currentVal = parseFloat(prev.dolar.value.replace(',', '.'));
        const newVal = (currentVal + variation).toFixed(2);
        return {
          ...prev,
          dolar: { 
            value: newVal, 
            trend: variation > 0 ? 'up' : 'down' 
          }
        };
      });
    }, 5000); // Update every 5 seconds

    return () => clearInterval(interval);
  }, []);

  return (
    <DashboardLayout>
      <Helmet>
        <title>Bússola do Investidor - BKZ Capital Hub</title>
      </Helmet>

      <div className="space-y-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4"
        >
          <div>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <span className="text-amber-500">Bússola</span> do Investidor
            </h1>
            <p className="text-slate-500 dark:text-slate-400">Monitoramento global e orientação estratégica em tempo real.</p>
          </div>

          <Tabs defaultValue="all" onValueChange={setSelectedPeriod} className="w-[300px]">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="all">Geral</TabsTrigger>
              <TabsTrigger value="today">Hoje</TabsTrigger>
              <TabsTrigger value="week">Semana</TabsTrigger>
              <TabsTrigger value="month">Mês</TabsTrigger>
            </TabsList>
          </Tabs>
        </motion.div>

        {/* TOP GRID: 3 TradingView Widgets */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg flex items-center gap-2">
                <Globe className="w-5 h-5 text-blue-500" />
                Principais Índices
              </CardTitle>
            </CardHeader>
            <CardContent className="h-[600px] p-0 overflow-hidden rounded-b-xl">
              <TradingViewWidget 
                height={600}
                containerId="indices"
                tabs={[
                  {
                    title: "Índices",
                    symbols: [
                      { s: "FOREXCOM:SPXUSD", d: "S&P 500" },
                      { s: "FOREXCOM:NSXUSD", d: "Nasdaq 100" },
                      { s: "FOREXCOM:DJI", d: "Dow 30" },
                      { s: "INDEX:NKY", d: "Nikkei 225" },
                      { s: "INDEX:DEU40", d: "DAX Index" },
                      { s: "FOREXCOM:UKXGBP", d: "UK 100" }
                    ]
                  },
                  {
                    title: "Futures",
                    symbols: [
                      { s: "CME_MINI:ES1!", d: "S&P 500" },
                      { s: "CME_MINI:NQ1!", d: "Nasdaq 100" },
                      { s: "CBOT_MINI:YM1!", d: "Dow 30" },
                      { s: "COMEX:GC1!", d: "Gold" },
                      { s: "NYMEX:CL1!", d: "Crude Oil" }
                    ]
                  },
                  {
                    title: "Bonds",
                    symbols: [
                      { s: "CME:GE1!", d: "Eurodollar" },
                      { s: "CBOT:ZB1!", d: "T-Bond" },
                      { s: "CBOT:UB1!", d: "Ultra T-Bond" },
                      { s: "EUREX:FGBL1!", d: "Euro Bund" },
                      { s: "EUREX:FBTP1!", d: "Euro BTP" },
                      { s: "EUREX:FGBM1!", d: "Euro BOBL" }
                    ]
                  },
                  {
                    title: "Forex",
                    symbols: [
                      { s: "FX:EURUSD", d: "EUR to USD" },
                      { s: "FX:GBPUSD", d: "GBP to USD" },
                      { s: "FX:USDJPY", d: "USD to JPY" },
                      { s: "FX:USDCHF", d: "USD to CHF" },
                      { s: "FX:AUDUSD", d: "AUD to USD" },
                      { s: "FX:USDCAD", d: "USD to CAD" }
                    ]
                  }
                ]} 
              />
            </CardContent>
          </Card>

          <Card className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg flex items-center gap-2">
                <Flame className="w-5 h-5 text-amber-500" />
                Ações em Alta
              </CardTitle>
            </CardHeader>
            <CardContent className="h-[600px] p-0 overflow-hidden rounded-b-xl">
              <TradingViewHotlistsWidget height={600} containerId="acoes_hotlist" exchange="BMFBOVESPA" />
            </CardContent>
          </Card>

          <Card className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg flex items-center gap-2">
                <Globe className="w-5 h-5 text-purple-500" />
                Destaques EUA
              </CardTitle>
            </CardHeader>
            <CardContent className="h-[600px] p-0 overflow-hidden rounded-b-xl">
               <TradingViewHotlistsWidget height={600} containerId="acoes_internacionais_hotlist" exchange="US" />
            </CardContent>
          </Card>
        </div>

        {/* BOTTOM GRID: 3 Columns - Indicators, News, Visao Safra */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Card 1: Economic Indicators */}
          <Card className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 h-full">
             <CardHeader className="pb-4">
                <CardTitle className="flex items-center gap-2 text-lg">
                   <BarChart3 className="w-5 h-5 text-amber-500" />
                   Indicadores Econômicos
                </CardTitle>
                <CardDescription>Banco Central & Mercado</CardDescription>
             </CardHeader>
             <CardContent className="space-y-3">
                <EconomicIndicator 
                   title="Taxa SELIC" 
                   value={indicators.selic.value} 
                   subvalue="Meta Anual" 
                   trend={indicators.selic.trend}
                   icon={Target}
                   color="bg-blue-500"
                />
                <EconomicIndicator 
                   title="Inflação (IPCA)" 
                   value={indicators.ipca.value} 
                   subvalue="Acumulado 12m" 
                   trend={indicators.ipca.trend}
                   icon={TrendingUp}
                   color="bg-red-500"
                />
                <EconomicIndicator 
                   title="Dólar (USD/BRL)" 
                   value={`R$ ${indicators.dolar.value}`} 
                   subvalue="Cotação Comercial" 
                   trend={indicators.dolar.trend}
                   icon={DollarSign}
                   color="bg-green-500"
                />
                <EconomicIndicator 
                   title="PIB Projetado" 
                   value={indicators.pib.value} 
                   subvalue="Relatório Focus" 
                   trend={indicators.pib.trend}
                   icon={BarChart3}
                   color="bg-purple-500"
                />
                <EconomicIndicator 
                   title="Taxa CDI" 
                   value={indicators.cdi.value} 
                   subvalue="Mensal" 
                   trend={indicators.cdi.trend}
                   icon={Building}
                   color="bg-amber-500"
                />
             </CardContent>
          </Card>

          {/* Card 2: Notícias Principais (RSS Feed) */}
          <Card className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800">
             <CardHeader className="pb-2">
                <CardTitle className="text-lg flex items-center gap-2">
                   <Newspaper className="w-5 h-5 text-blue-500" />
                   Notícias Principais
                </CardTitle>
                <CardDescription>O que está movendo o mercado</CardDescription>
             </CardHeader>
             <CardContent>
                <RSSNewsWidget />
             </CardContent>
          </Card>

          {/* Card 3: Visão Safra */}
          <Card className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800">
             <CardHeader className="pb-4">
                <CardTitle className="text-lg flex items-center gap-2">
                   <Eye className="w-5 h-5 text-amber-500" />
                   Visão Safra sobre o Mercado
                </CardTitle>
                <CardDescription>Análises exclusivas e pontos de atenção da nossa equipe</CardDescription>
             </CardHeader>
             <CardContent>
                <VisaoSafraList />
             </CardContent>
          </Card>

        </div>
      </div>
    </DashboardLayout>
  );
};

// Simple icon wrapper to avoid import errors if not available in top import
const Target = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>
);

export default BussolaInvestidor;