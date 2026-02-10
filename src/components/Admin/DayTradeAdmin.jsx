
import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/components/ui/use-toast';
import { 
  TrendingUp, 
  TrendingDown, 
  Minus, 
  Save, 
  MessageSquare,
  Loader2
} from 'lucide-react';
import { cn } from '@/lib/utils';
import VideoManager from '@/components/admin/VideoManager';
import AdminChartWidget from '@/components/admin/AdminChartWidget';
import TradeGridLayout from '@/components/TradeGridLayout';

const DayTradeAdmin = () => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [assets, setAssets] = useState([]);
  const [positions, setPositions] = useState({});
  const [saving, setSaving] = useState(false);
  const [telegramLoading, setTelegramLoading] = useState(false);

  // Configuration
  const TELEGRAM_BOT_TOKEN = "8041832903:AAFRvkkY_fq76Lj9GQh4gsqameuWPJZte1A"; 

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const { data: assetsData, error: assetsError } = await supabase
        .from('dt_assets')
        .select('*')
        .order('id');
      
      if (assetsError) throw assetsError;

      const { data: positionsData, error: positionsError } = await supabase
        .from('dt_positions')
        .select('*');
      
      if (positionsError) throw positionsError;

      const positionsMap = {};
      positionsData.forEach(pos => {
        positionsMap[pos.asset_id] = pos;
      });

      setAssets(assetsData);
      setPositions(positionsMap);

    } catch (error) {
      console.error('Error fetching data:', error);
      toast({
        variant: 'destructive',
        title: 'Erro ao carregar dados',
        description: error.message
      });
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (assetId, field, value) => {
    setPositions(prev => ({
      ...prev,
      [assetId]: {
        ...prev[assetId],
        [field]: value
      }
    }));
  };

  const savePosition = async (assetId) => {
    setSaving(true);
    try {
      const positionData = positions[assetId];
      
      const { error } = await supabase
        .from('dt_positions')
        .update({
          positioning: positionData.positioning,
          current_price: positionData.current_price,
          entry_price: positionData.entry_price,
          initial_target: positionData.initial_target,
          long_target: positionData.long_target,
          expected_stop: positionData.expected_stop,
          tip: positionData.tip,
          updated_at: new Date()
        })
        .eq('id', positionData.id);

      if (error) throw error;

      toast({
        title: 'Atualizado com sucesso!',
        className: 'bg-green-600 text-white'
      });
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Erro ao salvar',
        description: error.message
      });
    } finally {
      setSaving(false);
    }
  };

  const fetchTelegramTip = async (assetId) => {
    setTelegramLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('get-telegram-message', {
        body: JSON.stringify({ 
          botToken: TELEGRAM_BOT_TOKEN
        })
      });

      if (error) throw error;

      if (data && data.message) {
        handleInputChange(assetId, 'tip', data.message);
        toast({
          title: 'Dica importada do Telegram!',
          description: 'Não esqueça de salvar as alterações.'
        });
      } else {
        toast({
          title: 'Nenhuma mensagem encontrada',
          description: 'Verifique se houve novas mensagens no canal recentemente.',
          variant: 'warning'
        });
      }

    } catch (error) {
      console.error(error);
      toast({
        variant: 'destructive',
        title: 'Erro na integração Telegram',
        description: error.message || 'Falha ao buscar mensagens'
      });
    } finally {
      setTelegramLoading(false);
    }
  };

  if (loading) {
    return <div className="p-8 text-center">Carregando painel de Day Trade...</div>;
  }

  return (
    <TradeGridLayout
      chart={<AdminChartWidget defaultSymbol="BMFBOVESPA:WIN1!" />}
      video={
        <VideoManager 
          pageType="day-trade" 
          title="Configuração de Vídeo (Day Trade)" 
          description="Vídeo destaque do topo da página."
        />
      }
    >
      <div className="space-y-6">
        <div className="flex items-center gap-2 mb-2">
            <h3 className="text-xl font-bold text-slate-800 dark:text-white">Gerenciamento de Ativos</h3>
            <Badge variant="outline">Cards de Ativos</Badge>
        </div>
        
        {assets.map((asset) => {
          const position = positions[asset.id] || {};
          
          return (
            <Card key={asset.id} className="border-l-4 border-l-blue-500 shadow-sm">
              <CardHeader className="bg-slate-50 dark:bg-slate-800/50 pb-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Badge variant="outline" className="text-lg py-1 px-3 bg-white dark:bg-slate-800">
                      {asset.symbol}
                    </Badge>
                    <CardTitle className="text-lg">{asset.name}</CardTitle>
                  </div>
                  <Button 
                    onClick={() => savePosition(asset.id)} 
                    disabled={saving}
                    className="bg-blue-600 hover:bg-blue-700 text-white gap-2"
                  >
                    {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                    Salvar Alterações
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="p-6">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  
                  {/* Column 1: Positioning */}
                  <div className="space-y-4">
                    <Label className="text-sm font-semibold text-slate-500 uppercase">Posicionamento</Label>
                    <div className="grid grid-cols-3 gap-2">
                      <button
                        onClick={() => handleInputChange(asset.id, 'positioning', 'buy')}
                        className={cn(
                          "flex flex-col items-center justify-center p-3 rounded-lg border-2 transition-all",
                          position.positioning === 'buy'
                            ? "bg-green-100 border-green-500 text-green-700 dark:bg-green-900/30 dark:text-green-300"
                            : "bg-white border-slate-200 text-slate-400 hover:bg-slate-50 dark:bg-slate-800 dark:border-slate-700"
                        )}
                      >
                        <TrendingUp className="h-6 w-6 mb-1" />
                        <span className="text-xs font-bold">COMPRA</span>
                      </button>
                      <button
                        onClick={() => handleInputChange(asset.id, 'positioning', 'neutral')}
                        className={cn(
                          "flex flex-col items-center justify-center p-3 rounded-lg border-2 transition-all",
                          position.positioning === 'neutral'
                            ? "bg-amber-100 border-amber-500 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300"
                            : "bg-white border-slate-200 text-slate-400 hover:bg-slate-50 dark:bg-slate-800 dark:border-slate-700"
                        )}
                      >
                        <Minus className="h-6 w-6 mb-1" />
                        <span className="text-xs font-bold">NEUTRO</span>
                      </button>
                      <button
                        onClick={() => handleInputChange(asset.id, 'positioning', 'sell')}
                        className={cn(
                          "flex flex-col items-center justify-center p-3 rounded-lg border-2 transition-all",
                          position.positioning === 'sell'
                            ? "bg-red-100 border-red-500 text-red-700 dark:bg-red-900/30 dark:text-red-300"
                            : "bg-white border-slate-200 text-slate-400 hover:bg-slate-50 dark:bg-slate-800 dark:border-slate-700"
                        )}
                      >
                        <TrendingDown className="h-6 w-6 mb-1" />
                        <span className="text-xs font-bold">VENDA</span>
                      </button>
                    </div>
                  </div>

                  {/* Column 2: Numbers */}
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label className="text-xs">Preço Atual</Label>
                        <Input 
                          value={position.current_price || ''} 
                          onChange={(e) => handleInputChange(asset.id, 'current_price', e.target.value)}
                          className="font-mono bg-slate-50"
                        />
                      </div>
                      <div>
                        <Label className="text-xs text-blue-600">Entrada</Label>
                        <Input 
                          value={position.entry_price || ''} 
                          onChange={(e) => handleInputChange(asset.id, 'entry_price', e.target.value)}
                          className="font-mono border-blue-200"
                        />
                      </div>
                      <div>
                        <Label className="text-xs text-green-600">Alvo 1</Label>
                        <Input 
                          value={position.initial_target || ''} 
                          onChange={(e) => handleInputChange(asset.id, 'initial_target', e.target.value)}
                          className="font-mono border-green-200"
                        />
                      </div>
                      <div>
                        <Label className="text-xs text-green-700">Alvo Longo</Label>
                        <Input 
                          value={position.long_target || ''} 
                          onChange={(e) => handleInputChange(asset.id, 'long_target', e.target.value)}
                          className="font-mono border-green-200"
                        />
                      </div>
                      <div className="col-span-2">
                        <Label className="text-xs text-red-600">Stop Loss</Label>
                        <Input 
                          value={position.expected_stop || ''} 
                          onChange={(e) => handleInputChange(asset.id, 'expected_stop', e.target.value)}
                          className="font-mono border-red-200 bg-red-50/50"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Column 3: Tip & Telegram */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <Label>Dica do Especialista</Label>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={() => fetchTelegramTip(asset.id)}
                        disabled={telegramLoading}
                        className="h-7 text-xs gap-1 text-sky-600 border-sky-200 hover:bg-sky-50"
                      >
                        {telegramLoading ? <Loader2 className="h-3 w-3 animate-spin" /> : <MessageSquare className="h-3 w-3" />}
                        Importar Telegram
                      </Button>
                    </div>
                    <Textarea 
                      value={position.tip || ''}
                      onChange={(e) => handleInputChange(asset.id, 'tip', e.target.value)}
                      className="min-h-[160px] resize-none"
                      placeholder="Escreva a análise ou importe do Telegram..."
                    />
                  </div>

                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </TradeGridLayout>
  );
};

export default DayTradeAdmin;
