import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from '@/components/ui/use-toast';
import { 
  TrendingUp, 
  TrendingDown, 
  Save, 
  Loader2,
  Trash2,
  Plus,
  MessageSquare
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { GenericTable } from '@/components/admin/GenericTable';
import VideoManager from '@/components/admin/VideoManager';
import AdminChartWidget from '@/components/admin/AdminChartWidget';
import TradeGridLayout from '@/components/TradeGridLayout';

const OportunidadeDiaAdmin = () => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [opportunities, setOpportunities] = useState([]);
  const [tradeResults, setTradeResults] = useState([]);
  const [saving, setSaving] = useState(false);
  const [creating, setCreating] = useState(false);
  const [fetchingTelegram, setFetchingTelegram] = useState(false);
  
  // New Trade Result Form State
  const [newResult, setNewResult] = useState({
    asset_name: '',
    action: 'Compra',
    entry_price: '',
    exit_price: '',
    profit_loss: '',
    is_profit: true
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      // 1. Fetch Opportunities
      const { data: oppsData, error: oppsError } = await supabase
        .from('odd_opportunities')
        .select('*')
        .order('id');
      
      if (oppsError) throw oppsError;

      // 2. Fetch Trade Results (History)
      const { data: resultsData, error: resultsError } = await supabase
        .from('odd_trade_results')
        .select('*')
        .order('date', { ascending: false });
      
      if (resultsError) throw resultsError;

      setOpportunities(oppsData);
      setTradeResults(resultsData);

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

  const handleOppChange = (id, field, value) => {
    setOpportunities(prev => prev.map(opp => 
      opp.id === id ? { ...opp, [field]: value } : opp
    ));
  };

  const createOpportunity = async () => {
    setCreating(true);
    try {
       const { error } = await supabase
         .from('odd_opportunities')
         .insert([{
            action_type: 'Day Trade',
            asset_name: 'ATIVO',
            positioning: 'neutral',
            current_price: '0,00',
            entry_price: '0,00',
            target_initial: '0,00',
            target_long: '0,00',
            stop: '0,00',
            tip: ''
         }]);

       if (error) throw error;
       
       toast({ title: 'Novo card criado!' });
       fetchData();
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Erro ao criar',
        description: error.message
      });
    } finally {
      setCreating(false);
    }
  };

  const deleteOpportunity = async (id) => {
    if (!window.confirm('Tem certeza que deseja remover este card?')) return;

    try {
      const { error } = await supabase.from('odd_opportunities').delete().eq('id', id);
      if (error) throw error;
      
      toast({ title: 'Card removido' });
      fetchData();
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Erro ao deletar',
        description: error.message
      });
    }
  };

  const saveOpportunity = async (opp) => {
    setSaving(true);
    try {
      const { error } = await supabase
        .from('odd_opportunities')
        .update({
          action_type: opp.action_type,
          asset_name: opp.asset_name,
          positioning: opp.positioning,
          current_price: opp.current_price,
          entry_price: opp.entry_price,
          target_initial: opp.target_initial,
          target_long: opp.target_long,
          stop: opp.stop,
          tip: opp.tip,
          updated_at: new Date()
        })
        .eq('id', opp.id);

      if (error) throw error;

      toast({
        title: 'Card atualizado com sucesso!',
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

  const fetchTelegramTip = async (oppId) => {
    setFetchingTelegram(true);
    try {
      const { data, error } = await supabase.functions.invoke('get-telegram-message', {
        body: {}
      });
      
      if (error) throw error;
      if (data.error) throw new Error(data.error);

      handleOppChange(oppId, 'tip', data.message);
      
      toast({
        title: 'Dica importada!',
        description: 'Conteúdo atualizado do Telegram (Oportunidade do Dia).',
      });

    } catch (error) {
      console.error('Telegram fetch error:', error);
      toast({
        variant: 'destructive',
        title: 'Erro no Telegram',
        description: error.message || 'Falha ao buscar mensagem.'
      });
    } finally {
      setFetchingTelegram(false);
    }
  };

  const addTradeResult = async () => {
    if (!newResult.asset_name || !newResult.profit_loss) {
      toast({
        variant: 'destructive',
        title: 'Campos obrigatórios',
        description: 'Preencha pelo menos o nome do ativo e o resultado.'
      });
      return;
    }

    try {
      const { error } = await supabase
        .from('odd_trade_results')
        .insert([{
          ...newResult,
          date: new Date()
        }]);

      if (error) throw error;

      toast({ title: 'Resultado registrado!' });
      setNewResult({
        asset_name: '',
        action: 'Compra',
        entry_price: '',
        exit_price: '',
        profit_loss: '',
        is_profit: true
      });
      fetchData(); 

    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Erro ao adicionar resultado',
        description: error.message
      });
    }
  };

  const deleteTradeResult = async (id) => {
    if (!window.confirm('Excluir este resultado?')) return;
    
    try {
      const { error } = await supabase
        .from('odd_trade_results')
        .delete()
        .eq('id', id);

      if (error) throw error;
      fetchData();
    } catch (error) {
       console.error(error);
    }
  };

  if (loading) {
    return <div className="p-8 text-center">Carregando painel...</div>;
  }

  return (
    <TradeGridLayout
      chart={<AdminChartWidget defaultSymbol="BMFBOVESPA:IBOV" />}
      video={
        <VideoManager 
          pageType="oportunidade-dia" 
          title="Configuração de Vídeo (Oportunidade do Dia)" 
          description="Vídeo de análise do dia."
        />
      }
    >
      <Tabs defaultValue="opportunities">
        <TabsList>
          <TabsTrigger value="opportunities">Cards do Dia</TabsTrigger>
          <TabsTrigger value="results">Diário de Trade</TabsTrigger>
        </TabsList>

        <TabsContent value="opportunities" className="space-y-8 mt-6">
          <div className="space-y-4">
            <div className="flex justify-between items-center">
               <h3 className="text-lg font-bold">Gerenciar Cards</h3>
               <Button onClick={createOpportunity} disabled={creating} size="sm" className="bg-slate-900 text-white">
                 {creating ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : <Plus className="mr-2 h-4 w-4"/>}
                 Novo Card
               </Button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {opportunities.map((opp) => (
                <Card key={opp.id} className="border-t-4 border-t-amber-500 shadow-sm bg-white dark:bg-slate-900">
                  <CardHeader className="bg-slate-50 dark:bg-slate-800/50 pb-4 border-b border-slate-100 dark:border-slate-800 relative">
                    <Button 
                       variant="ghost" 
                       size="icon" 
                       className="absolute top-2 right-2 text-red-400 hover:text-red-600 hover:bg-red-50"
                       onClick={() => deleteOpportunity(opp.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                    <div className="space-y-3 pt-2">
                       <Input 
                          value={opp.action_type} 
                          onChange={(e) => handleOppChange(opp.id, 'action_type', e.target.value)}
                          placeholder="Tipo (Ex: Day Trade)"
                          className="font-bold text-center border-transparent bg-transparent shadow-none hover:bg-slate-100 dark:hover:bg-slate-800 focus:bg-white dark:focus:bg-slate-950 focus:border-input transition-colors h-8"
                       />
                       <Input 
                          value={opp.asset_name} 
                          onChange={(e) => handleOppChange(opp.id, 'asset_name', e.target.value)}
                          placeholder="Ativo (Ex: VALE3)"
                          className="text-2xl font-black text-center border-transparent bg-transparent shadow-none hover:bg-slate-100 dark:hover:bg-slate-800 focus:bg-white dark:focus:bg-slate-950 focus:border-input transition-colors h-10"
                       />
                    </div>
                  </CardHeader>
                  <CardContent className="p-4 space-y-4">
                     <div className="grid grid-cols-3 gap-1">
                        {['buy', 'neutral', 'sell'].map((pos) => (
                          <button
                            key={pos}
                            onClick={() => handleOppChange(opp.id, 'positioning', pos)}
                            className={cn(
                              "py-2 text-[10px] uppercase font-bold rounded border transition-all",
                              opp.positioning === pos 
                                ? (pos === 'buy' ? 'bg-green-100 text-green-700 border-green-500' : pos === 'sell' ? 'bg-red-100 text-red-700 border-red-500' : 'bg-amber-100 text-amber-700 border-amber-500')
                                : "bg-white text-slate-400 border-slate-200 hover:bg-slate-50"
                            )}
                          >
                            {pos === 'buy' ? 'Compra' : pos === 'sell' ? 'Venda' : 'Neutro'}
                          </button>
                        ))}
                     </div>

                     <div className="space-y-2">
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <Label className="text-[10px]">Preço Atual</Label>
                            <Input 
                              value={opp.current_price || ''} 
                              onChange={(e) => handleOppChange(opp.id, 'current_price', e.target.value)}
                              className="h-8 text-xs font-mono"
                            />
                          </div>
                          <div>
                            <Label className="text-[10px] text-blue-600">Entrada</Label>
                            <Input 
                              value={opp.entry_price || ''} 
                              onChange={(e) => handleOppChange(opp.id, 'entry_price', e.target.value)}
                              className="h-8 text-xs font-mono border-blue-200"
                            />
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <Label className="text-[10px] text-green-600">Alvo 1</Label>
                            <Input 
                              value={opp.target_initial || ''} 
                              onChange={(e) => handleOppChange(opp.id, 'target_initial', e.target.value)}
                              className="h-8 text-xs font-mono border-green-200"
                            />
                          </div>
                          <div>
                            <Label className="text-[10px] text-green-700">Alvo Longo</Label>
                            <Input 
                              value={opp.target_long || ''} 
                              onChange={(e) => handleOppChange(opp.id, 'target_long', e.target.value)}
                              className="h-8 text-xs font-mono border-green-200"
                            />
                          </div>
                        </div>
                        <div>
                          <Label className="text-[10px] text-red-600">Stop Loss</Label>
                          <Input 
                            value={opp.stop || ''} 
                            onChange={(e) => handleOppChange(opp.id, 'stop', e.target.value)}
                            className="h-8 text-xs font-mono border-red-200 bg-red-50/30"
                          />
                        </div>
                     </div>

                     <div className="space-y-1">
                        <div className="flex justify-between items-center">
                           <Label className="text-xs">Dica Rápida</Label>
                           <Button 
                              variant="outline" 
                              size="xs" 
                              className="h-6 text-[10px] gap-1 text-blue-600 border-blue-200 hover:bg-blue-50"
                              onClick={() => fetchTelegramTip(opp.id)}
                              disabled={fetchingTelegram}
                           >
                              {fetchingTelegram ? <Loader2 className="h-3 w-3 animate-spin"/> : <MessageSquare className="h-3 w-3"/>}
                              Importar Telegram
                           </Button>
                        </div>
                        <Textarea 
                          value={opp.tip || ''}
                          onChange={(e) => handleOppChange(opp.id, 'tip', e.target.value)}
                          className="min-h-[60px] text-xs resize-none"
                          placeholder="Dica..."
                        />
                     </div>

                     <Button 
                        onClick={() => saveOpportunity(opp)} 
                        disabled={saving}
                        className="w-full h-8 text-xs bg-slate-900 hover:bg-slate-800"
                     >
                        {saving ? <Loader2 className="h-3 w-3 animate-spin mr-1" /> : <Save className="h-3 w-3 mr-1" />}
                        Salvar Card
                     </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="results" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Resultados Registrados</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-6 gap-3 items-end mb-6 p-4 bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-100 dark:border-slate-700">
                 <div className="md:col-span-1">
                   <Label>Ativo</Label>
                   <Input 
                      value={newResult.asset_name}
                      onChange={(e) => setNewResult({...newResult, asset_name: e.target.value})}
                      placeholder="PETR4"
                   />
                 </div>
                 <div>
                   <Label>Ação</Label>
                   <select 
                      className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background"
                      value={newResult.action}
                      onChange={(e) => setNewResult({...newResult, action: e.target.value})}
                   >
                     <option value="Compra">Compra</option>
                     <option value="Venda">Venda</option>
                   </select>
                 </div>
                 <div>
                   <Label>Entrada</Label>
                   <Input 
                      value={newResult.entry_price}
                      onChange={(e) => setNewResult({...newResult, entry_price: e.target.value})}
                      placeholder="0,00"
                   />
                 </div>
                 <div>
                   <Label>Saída</Label>
                   <Input 
                      value={newResult.exit_price}
                      onChange={(e) => setNewResult({...newResult, exit_price: e.target.value})}
                      placeholder="0,00"
                   />
                 </div>
                 <div>
                   <Label>Resultado</Label>
                   <div className="flex gap-2">
                     <Input 
                        value={newResult.profit_loss}
                        onChange={(e) => setNewResult({...newResult, profit_loss: e.target.value})}
                        placeholder="+2.5%"
                     />
                     <Button 
                        variant="outline" 
                        size="icon"
                        className={cn("shrink-0", newResult.is_profit ? "bg-green-100 border-green-300 text-green-700" : "bg-red-100 border-red-300 text-red-700")}
                        onClick={() => setNewResult({...newResult, is_profit: !newResult.is_profit})}
                     >
                        {newResult.is_profit ? <TrendingUp className="h-4 w-4"/> : <TrendingDown className="h-4 w-4"/>}
                     </Button>
                   </div>
                 </div>
                 <div>
                   <Button onClick={addTradeResult} className="w-full bg-blue-600 hover:bg-blue-700">
                     <Plus className="h-4 w-4 mr-2" /> Adicionar
                   </Button>
                 </div>
              </div>

              <GenericTable 
                 columns={[
                   { header: 'Data', render: (item) => new Date(item.date).toLocaleDateString('pt-BR') },
                   { header: 'Ativo', accessor: 'asset_name' },
                   { header: 'Ação', accessor: 'action' },
                   { header: 'Entrada', accessor: 'entry_price' },
                   { header: 'Saída', accessor: 'exit_price' },
                   { header: 'Resultado', render: (item) => (
                     <span className={cn("font-bold", item.is_profit ? "text-green-600" : "text-red-600")}>
                       {item.profit_loss}
                     </span>
                   )},
                 ]}
                 data={tradeResults}
                 onDelete={deleteTradeResult}
                 onEdit={() => {}} 
              />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </TradeGridLayout>
  );
};

export default OportunidadeDiaAdmin;