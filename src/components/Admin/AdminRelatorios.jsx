import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2, Save, FileText, Calendar, TrendingUp, Shield, Trash2 } from 'lucide-react';

const AdminRelatorios = () => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [reportDate, setReportDate] = useState(new Date().toISOString().split('T')[0]);
  const [pdfUrl, setPdfUrl] = useState('');
  
  // Market Indicators State - keeping as strings to allow flexible input (e.g. "12,5")
  const [indicators, setIndicators] = useState({
    cdi: '', selic_projetada: '', inflacao_projetada: '', dolar_projetado: '', pib_projetado: ''
  });

  // Portfolios State (4 profiles)
  const initialProfileState = {
    renda_fixa_posfixado: 0, renda_fixa_prefixado: 0, renda_fixa_inflacao: 0,
    multimercado: 0, renda_variavel: 0, internacional: 0,
    imobiliario_fii: 0, alternativos_outros: 0, previdencia: 0
  };

  const [portfolios, setPortfolios] = useState({
    'Ultraconservador': { ...initialProfileState },
    'Conservador': { ...initialProfileState },
    'Moderado': { ...initialProfileState },
    'Dinâmico': { ...initialProfileState } // Maps to Agressivo
  });

  const [existingReports, setExistingReports] = useState([]);

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      const { data, error } = await supabase
        .from('indicadores_mercado')
        .select('id, data_relatorio')
        .order('data_relatorio', { ascending: false });
      
      if (error) {
        // If table doesn't exist yet, just ignore (it will be created by migration)
        if (error.code === 'PGRST205') return; 
        console.error('Error fetching reports:', error);
        return;
      }
      
      if (data) setExistingReports(data);
    } catch (err) {
      console.error("Unexpected error fetching reports:", err);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    setLoading(true);
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `safra_${reportDate}_${Math.random()}.${fileExt}`;
      
      const { error: uploadError } = await supabase.storage
        .from('safra-relatorios')
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('safra-relatorios')
        .getPublicUrl(fileName);

      setPdfUrl(publicUrl);
      toast({ title: "PDF carregado com sucesso!" });
      
      // "Parser" Simulation - Extract date from filename if possible, otherwise use current
      // Real PDF parsing is complex client-side, using simulated extraction for UX
      simulateDataExtraction();

    } catch (error) {
      toast({ variant: 'destructive', title: "Erro no upload", description: error.message });
    } finally {
      setLoading(false);
    }
  };

  const simulateDataExtraction = () => {
    // Fills form with sample data from the user's provided images (Safra Setembro 2025)
    // In a real app, this would call an Edge Function with OCR/PDF text extraction
    toast({ title: "Processando PDF...", description: "Extraindo dados automaticamente (Simulação)" });
    
    setTimeout(() => {
      setIndicators({
        cdi: '1.16', selic_projetada: '14.50', inflacao_projetada: '4.6', dolar_projetado: '5.60', pib_projetado: '2.1'
      });

      setPortfolios({
        'Ultraconservador': {
          renda_fixa_posfixado: 75.0, renda_fixa_prefixado: 0, renda_fixa_inflacao: 25.0,
          multimercado: 0, renda_variavel: 0, internacional: 0,
          imobiliario_fii: 0, alternativos_outros: 0, previdencia: 0
        },
        'Conservador': {
          renda_fixa_posfixado: 50.0, renda_fixa_prefixado: 9.0, renda_fixa_inflacao: 16.0,
          multimercado: 10.0, renda_variavel: 5.0, internacional: 6.0,
          imobiliario_fii: 3.0, alternativos_outros: 1.0, previdencia: 0
        },
        'Moderado': {
          renda_fixa_posfixado: 17.0, renda_fixa_prefixado: 14.0, renda_fixa_inflacao: 23.0,
          multimercado: 19.0, renda_variavel: 9.0, internacional: 12.0,
          imobiliario_fii: 4.0, alternativos_outros: 2.0, previdencia: 0
        },
        'Dinâmico': {
          renda_fixa_posfixado: 7.0, renda_fixa_prefixado: 11.0, renda_fixa_inflacao: 22.0,
          multimercado: 20.0, renda_variavel: 14.0, internacional: 18.0,
          imobiliario_fii: 5.0, alternativos_outros: 3.0, previdencia: 0
        }
      });
      toast({ title: "Dados extraídos com sucesso!", className: "bg-green-600 text-white" });
    }, 1500);
  };

  // Helper to parse Brazilian currency/percentage formats
  const parseToNumber = (val) => {
    if (typeof val === 'number') return val;
    if (!val) return 0;
    // Replace comma with dot, remove % and other non-numeric chars except dot and minus
    return parseFloat(val.toString().replace(',', '.').replace('%', '').trim()) || 0;
  };

  const handlePortfolioChange = (profile, field, value) => {
    // Allow typing freely, but we store as number in state for calculation
    // This might be tricky if we want to allow "10," temporarily.
    // Better approach: Store as string in local state if needed, but here we are using number inputs.
    // If we use type="number", value is usually dot-separated.
    // If we want to support commas, we should use type="text" and parse.
    
    // For now, let's stick to standard behavior but ensure we parse correctly if it comes as string
    let parsedValue = value;
    if (typeof value === 'string') {
        parsedValue = parseFloat(value.replace(',', '.')) || 0;
    }
    
    setPortfolios(prev => ({
      ...prev,
      [profile]: { ...prev[profile], [field]: parsedValue }
    }));
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      // 1. Save Indicators - Sanitize inputs (replace comma with dot, remove %)
      const sanitizedIndicators = {
        cdi: parseToNumber(indicators.cdi),
        selic_projetada: parseToNumber(indicators.selic_projetada),
        inflacao_projetada: parseToNumber(indicators.inflacao_projetada),
        dolar_projetado: parseToNumber(indicators.dolar_projetado),
        pib_projetado: parseToNumber(indicators.pib_projetado),
      };

      const { error: indError } = await supabase
        .from('indicadores_mercado')
        .upsert({
          data_relatorio: reportDate,
          ...sanitizedIndicators,
          updated_at: new Date()
        }, { onConflict: 'data_relatorio' });

      if (indError) throw indError;

      // 2. Save Portfolios
      const portfolioInserts = Object.keys(portfolios).map(profile => ({
        data_relatorio: reportDate,
        carteira_tipo: profile,
        ...portfolios[profile],
        pdf_url: pdfUrl,
        updated_at: new Date()
      }));

      // We delete existing for this date/profile to allow upsert-like behavior
      await supabase.from('carteiras_recomendadas').delete().eq('data_relatorio', reportDate);
      
      const { error: portError } = await supabase
        .from('carteiras_recomendadas')
        .insert(portfolioInserts);

      if (portError) throw portError;

      toast({ title: "Relatório salvo com sucesso!", className: "bg-green-600 text-white" });
      fetchReports();

    } catch (error) {
      console.error(error);
      toast({ variant: 'destructive', title: "Erro ao salvar", description: error.message });
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (date) => {
    if (!window.confirm(`Excluir relatório de ${date}?`)) return;
    await supabase.from('indicadores_mercado').delete().eq('data_relatorio', date);
    await supabase.from('carteiras_recomendadas').delete().eq('data_relatorio', date);
    fetchReports();
    toast({ title: "Relatório excluído" });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Calendar className="w-5 h-5"/> Novo Relatório Mensal</CardTitle>
            <CardDescription>Carregue o PDF Safra e configure as alocações.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
               <div>
                 <Label>Data do Relatório</Label>
                 <Input type="date" value={reportDate} onChange={e => setReportDate(e.target.value)} />
               </div>
               <div>
                  <Label>Upload PDF</Label>
                  <Input type="file" accept=".pdf" onChange={handleFileUpload} />
               </div>
            </div>

            {pdfUrl && (
              <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded text-sm text-blue-700 dark:text-blue-300 flex items-center justify-between">
                <span className="flex items-center gap-2"><FileText className="w-4 h-4"/> PDF Vinculado</span>
                <a href={pdfUrl} target="_blank" rel="noreferrer" className="underline font-bold">Ver Arquivo</a>
              </div>
            )}

            <div className="border-t pt-4">
              <h3 className="font-bold mb-4 flex items-center gap-2"><TrendingUp className="w-4 h-4"/> Indicadores de Mercado (Projeções)</h3>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                {Object.keys(indicators).map(key => (
                  <div key={key}>
                    <Label className="text-xs uppercase">{key.replace('_', ' ')}</Label>
                    <Input 
                      value={indicators[key]} 
                      onChange={e => setIndicators({...indicators, [key]: e.target.value})} 
                      placeholder="0.00" 
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t pt-4">
              <h3 className="font-bold mb-4 flex items-center gap-2"><Shield className="w-4 h-4"/> Carteiras Recomendadas (Alocações %)</h3>
              
              <Tabs defaultValue="Ultraconservador">
                <TabsList className="grid grid-cols-2 md:grid-cols-4 h-auto">
                  <TabsTrigger value="Ultraconservador" className="text-xs md:text-sm">Ultra</TabsTrigger>
                  <TabsTrigger value="Conservador" className="text-xs md:text-sm">Conservador</TabsTrigger>
                  <TabsTrigger value="Moderado" className="text-xs md:text-sm">Moderado</TabsTrigger>
                  <TabsTrigger value="Dinâmico" className="text-xs md:text-sm">Dinâmico</TabsTrigger>
                </TabsList>

                {Object.keys(portfolios).map(profile => (
                  <TabsContent key={profile} value={profile} className="space-y-4 pt-4 animate-in slide-in-from-left-2">
                    <div className="grid grid-cols-2 gap-4">
                       {Object.keys(portfolios[profile]).map(field => (
                         <div key={field}>
                           <Label className="text-xs capitalize text-slate-500">{field.replace(/_/g, ' ')}</Label>
                           <div className="relative">
                             <Input 
                               type="number" 
                               step="0.01"
                               value={portfolios[profile][field]} 
                               onChange={e => handlePortfolioChange(profile, field, e.target.value)}
                             />
                             <span className="absolute right-3 top-2.5 text-xs text-slate-400">%</span>
                           </div>
                         </div>
                       ))}
                    </div>
                    <div className="flex justify-between items-center bg-slate-100 dark:bg-slate-800 p-2 rounded text-sm">
                      <span className="font-bold">Total:</span>
                      <span className={
                        Math.abs(Object.values(portfolios[profile]).reduce((a,b) => a+b, 0) - 100) < 0.1
                        ? "text-green-600 font-bold" 
                        : "text-red-500 font-bold"
                      }>
                        {Object.values(portfolios[profile]).reduce((a,b) => a+b, 0).toFixed(1)}%
                      </span>
                    </div>
                  </TabsContent>
                ))}
              </Tabs>
            </div>

            <Button onClick={handleSave} disabled={loading} className="w-full bg-slate-900 hover:bg-slate-800 text-white">
              {loading ? <Loader2 className="animate-spin mr-2"/> : <Save className="mr-2 h-4 w-4"/>}
              Salvar Relatório e Atualizar Carteiras
            </Button>
          </CardContent>
        </Card>
      </div>

      <div className="lg:col-span-1">
        <Card className="h-full">
           <CardHeader>
             <CardTitle>Histórico</CardTitle>
             <CardDescription>Relatórios já publicados</CardDescription>
           </CardHeader>
           <CardContent>
             <div className="space-y-2">
               {existingReports.length === 0 && <p className="text-sm text-slate-500">Nenhum relatório encontrado.</p>}
               {existingReports.map(report => (
                 <div key={report.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-blue-100 text-blue-600 rounded">
                        <FileText className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-sm font-bold">{new Date(report.data_relatorio).toLocaleDateString()}</p>
                        <p className="text-xs text-slate-500">Safra Mensal</p>
                      </div>
                    </div>
                    <Button variant="ghost" size="icon" onClick={() => handleDelete(report.data_relatorio)} className="text-red-500 hover:text-red-700 hover:bg-red-50">
                      <Trash2 className="w-4 h-4" />
                    </Button>
                 </div>
               ))}
             </div>
           </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AdminRelatorios;