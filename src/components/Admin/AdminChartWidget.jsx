import React, { useEffect, useRef, useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from '@/components/ui/label';
import { LineChart, Search, RefreshCw } from 'lucide-react';

const AdminChartWidget = ({ defaultSymbol = "BMFBOVESPA:IBOV" }) => {
  const containerId = useRef(`tv_chart_${Math.random().toString(36).substring(7)}`);
  const [symbol, setSymbol] = useState(defaultSymbol);
  const [inputSymbol, setInputSymbol] = useState(defaultSymbol);
  const [chartStyle, setChartStyle] = useState("1"); // 1 = Candles
  const [loading, setLoading] = useState(false);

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

    return () => {
       // Cleanup if needed, though TV widget is usually self-contained in iframe
    };
  }, [symbol, chartStyle]);

  const initWidget = () => {
    if (window.TradingView) {
      new window.TradingView.widget({
        autosize: true,
        symbol: symbol,
        interval: "D",
        timezone: "America/Sao_Paulo",
        theme: "light",
        style: chartStyle,
        locale: "br",
        toolbar_bg: "#f1f3f6",
        enable_publishing: false,
        allow_symbol_change: true,
        container_id: containerId.current.id
      });
    }
  };

  const handleUpdate = () => {
    setLoading(true);
    setSymbol(inputSymbol);
    setTimeout(() => setLoading(false), 500);
  };

  return (
    <Card className="w-full">
      <CardHeader className="pb-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <CardTitle className="flex items-center gap-2 text-lg">
            <LineChart className="w-5 h-5 text-blue-600" />
            Gráfico de Análise
          </CardTitle>
          
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-2">
              <Label htmlFor="symbol" className="sr-only">Símbolo</Label>
              <Input
                id="symbol"
                value={inputSymbol}
                onChange={(e) => setInputSymbol(e.target.value.toUpperCase())}
                placeholder="Ex: PETR4"
                className="w-32 h-9"
              />
            </div>
            
            <Select value={chartStyle} onValueChange={setChartStyle}>
              <SelectTrigger className="w-32 h-9">
                <SelectValue placeholder="Tipo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="0">Barras</SelectItem>
                <SelectItem value="1">Candles</SelectItem>
                <SelectItem value="2">Linha</SelectItem>
                <SelectItem value="3">Área</SelectItem>
                <SelectItem value="8">Heikin Ashi</SelectItem>
              </SelectContent>
            </Select>

            <Button size="sm" onClick={handleUpdate} disabled={loading} className="h-9">
               {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
               <span className="sr-only sm:not-sr-only sm:ml-2">Atualizar</span>
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <div className="w-full h-[400px] relative bg-slate-50 border-t border-slate-100" id={containerId.current} ref={containerId}>
          {/* Widget Container */}
        </div>
      </CardContent>
    </Card>
  );
};

export default AdminChartWidget;