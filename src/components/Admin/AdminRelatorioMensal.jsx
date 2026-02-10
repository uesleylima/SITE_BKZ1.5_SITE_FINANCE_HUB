import React, { useState, useEffect, useRef } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from '@/components/ui/progress';
import { 
  Loader2, 
  Save, 
  Upload, 
  ScanText, 
  CheckCircle2, 
  History, 
  FileImage,
  Calendar,
  Eye,
  X,
  AlertTriangle,
  ChevronRight,
  ChevronDown
} from 'lucide-react';
import Tesseract from 'tesseract.js';

const AdminRelatorioMensal = () => {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState('indicadores');
  
  // General State
  const [reportDate, setReportDate] = useState(new Date().toISOString().split('T')[0]);
  const [history, setHistory] = useState([]);

  // --- Indicadores State ---
  const [indicatorsImg, setIndicatorsImg] = useState('');
  const [indicatorsFile, setIndicatorsFile] = useState(null);
  const [indicatorsUploading, setIndicatorsUploading] = useState(false);
  const [indicatorsProcessing, setIndicatorsProcessing] = useState(false);
  const [indicatorsProgress, setIndicatorsProgress] = useState(0);
  const [indicatorsDragActive, setIndicatorsDragActive] = useState(false);
  const indicatorsInputRef = useRef(null);

  const [indicators, setIndicators] = useState({
    cdi: '', selic_projetada: '', inflacao_projetada: '', dolar_projetado: '', pib_projetado: ''
  });

  // --- Wallets State ---
  const [walletsImg, setWalletsImg] = useState('');
  const [walletsFile, setWalletsFile] = useState(null);
  const [walletsUploading, setWalletsUploading] = useState(false);
  const [walletsProcessing, setWalletsProcessing] = useState(false);
  const [walletsProgress, setWalletsProgress] = useState(0);
  const [walletsDragActive, setWalletsDragActive] = useState(false);
  const walletsInputRef = useRef(null);

  // Initial structure for new granular fields
  const initialWalletState = {
    'Ultra Conservadora': { 
        renda_fixa_pos_fixado: 0, renda_fixa_prefixado: 0, renda_fixa_juro_real: 0,
        multimercado_multiestrategia: 0,
        renda_variavel_local: 0,
        renda_variavel_internacional_acoes: 0, renda_variavel_internacional_renda_fixa: 0,
        alternativos_imobiliario: 0, alternativos_outros: 0
    },
    'Conservadora': { 
        renda_fixa_pos_fixado: 0, renda_fixa_prefixado: 0, renda_fixa_juro_real: 0,
        multimercado_multiestrategia: 0,
        renda_variavel_local: 0,
        renda_variavel_internacional_acoes: 0, renda_variavel_internacional_renda_fixa: 0,
        alternativos_imobiliario: 0, alternativos_outros: 0
    },
    'Moderada': { 
        renda_fixa_pos_fixado: 0, renda_fixa_prefixado: 0, renda_fixa_juro_real: 0,
        multimercado_multiestrategia: 0,
        renda_variavel_local: 0,
        renda_variavel_internacional_acoes: 0, renda_variavel_internacional_renda_fixa: 0,
        alternativos_imobiliario: 0, alternativos_outros: 0
    },
    'Agressiva': { 
        renda_fixa_pos_fixado: 0, renda_fixa_prefixado: 0, renda_fixa_juro_real: 0,
        multimercado_multiestrategia: 0,
        renda_variavel_local: 0,
        renda_variavel_internacional_acoes: 0, renda_variavel_internacional_renda_fixa: 0,
        alternativos_imobiliario: 0, alternativos_outros: 0
    }
  };

  const [wallets, setWallets] = useState(initialWalletState);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    const { data } = await supabase
      .from('indicadores_mercado')
      .select('*')
      .order('data_relatorio', { ascending: false });
    if (data) setHistory(data);
  };

  // --- Generic File Handling Helpers ---
  const validateFile = (file) => {
    if (!file) return false;
    const validTypes = ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf'];
    if (!validTypes.includes(file.type)) {
      toast({ variant: 'destructive', title: "Formato inválido", description: "Use PNG, JPG ou PDF." });
      return false;
    }
    return true;
  };

  const uploadToStorage = async (file, type) => {
    const fileName = `${type}_${Date.now()}_${file.name.replace(/\s+/g, '-')}`;
    const { error: uploadError } = await supabase.storage
      .from('relatorio-mensal-images')
      .upload(fileName, file);

    if (uploadError) throw uploadError;

    const { data: { publicUrl } } = supabase.storage
      .from('relatorio-mensal-images')
      .getPublicUrl(fileName);
      
    return publicUrl;
  };

  const processOCR = async (file, type, setProgress, setProcessing, callback) => {
    if (file.type === 'application/pdf') {
       toast({ title: "Arquivo PDF", description: "OCR automático disponível apenas para imagens (PNG/JPG). Preencha manualmente ou converta para imagem." });
       return;
    }

    setProcessing(true);
    setProgress(0);
    try {
      const result = await Tesseract.recognize(
        file,
        'por', 
        {
          logger: m => {
            if (m.status === 'recognizing text') {
              setProgress(parseInt(m.progress * 100));
            }
          }
        }
      );

      const text = result.data.text;
      console.log(`OCR Extracted Text (${type}):`, text);
      callback(text);
      
      toast({ title: "Leitura concluída", description: "Dados extraídos. Verifique os campos." });
    } catch (error) {
      console.error(error);
      toast({ variant: 'destructive', title: "Erro na leitura OCR", description: "Não foi possível extrair o texto." });
    } finally {
      setProcessing(false);
      setProgress(0);
    }
  };

  // --- Indicators Handlers ---
  const handleIndicatorsDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") setIndicatorsDragActive(true);
    else if (e.type === "dragleave") setIndicatorsDragActive(false);
  };

  const handleIndicatorsDrop = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIndicatorsDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) handleIndicatorsFileSelection(e.dataTransfer.files[0]);
  };

  const handleIndicatorsFileChange = (e) => {
    if (e.target.files && e.target.files[0]) handleIndicatorsFileSelection(e.target.files[0]);
  };

  const handleIndicatorsFileSelection = async (file) => {
    if (!validateFile(file)) return;
    setIndicatorsFile(file);
    setIndicatorsUploading(true);
    try {
        const publicUrl = await uploadToStorage(file, 'indicadores');
        setIndicatorsImg(publicUrl);
        await processOCR(file, 'indicadores', setIndicatorsProgress, setIndicatorsProcessing, parseIndicators);
    } catch (error) {
        console.error(error);
        toast({ variant: 'destructive', title: "Erro no upload", description: error.message });
    } finally {
        setIndicatorsUploading(false);
    }
  };

  // --- Wallets Handlers ---
  const handleWalletsDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") setWalletsDragActive(true);
    else if (e.type === "dragleave") setWalletsDragActive(false);
  };

  const handleWalletsDrop = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    setWalletsDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) handleWalletsFileSelection(e.dataTransfer.files[0]);
  };

  const handleWalletsFileChange = (e) => {
    if (e.target.files && e.target.files[0]) handleWalletsFileSelection(e.target.files[0]);
  };

  const handleWalletsFileSelection = async (file) => {
    if (!validateFile(file)) return;
    setWalletsFile(file);
    setWalletsUploading(true);
    try {
        const publicUrl = await uploadToStorage(file, 'carteiras');
        setWalletsImg(publicUrl);
        await processOCR(file, 'carteiras', setWalletsProgress, setWalletsProcessing, parseWallets);
    } catch (error) {
        console.error(error);
        toast({ variant: 'destructive', title: "Erro no upload", description: error.message });
    } finally {
        setWalletsUploading(false);
    }
  };

  // --- Parsing Logic ---
  const parseNumber = (str) => {
    if (!str) return '';
    const match = str.match(/[\d]+[.,]?[\d]*/);
    if (match) return match[0].replace(',', '.');
    return '';
  };

  const parseIndicators = (text) => {
    const lines = text.split('\n');
    const newInd = { ...indicators };
    lines.forEach(line => {
      const l = line.toLowerCase();
      if (l.includes('cdi')) newInd.cdi = parseNumber(line);
      if (l.includes('selic')) newInd.selic_projetada = parseNumber(line);
      if (l.includes('infla') || l.includes('ipca')) newInd.inflacao_projetada = parseNumber(line);
      if (l.includes('dolar') || l.includes('câmbio') || l.includes('cambio')) newInd.dolar_projetado = parseNumber(line);
      if (l.includes('pib')) newInd.pib_projetado = parseNumber(line);
    });
    setIndicators(newInd);
  };

  // Improved Wallet Parsing for the nested structure
  const parseWallets = (text) => {
    const lines = text.split('\n');
    const newWallets = JSON.parse(JSON.stringify(wallets));
    
    // We assume the table columns are: Ultra, Conservadora, Moderada, Agressiva
    // The parser looks for row labels and then grabs the next 4 numbers
    
    const profiles = ['Ultra Conservadora', 'Conservadora', 'Moderada', 'Agressiva'];
    
    // Map keywords to state keys
    const mappings = [
        { key: 'renda_fixa_pos_fixado', keywords: ['pós-fixado', 'pos-fixado', 'pos fixado'] },
        { key: 'renda_fixa_prefixado', keywords: ['prefixado', 'pre-fixado'] },
        { key: 'renda_fixa_juro_real', keywords: ['juro real', 'juros reais'] },
        { key: 'multimercado_multiestrategia', keywords: ['multiestratégia', 'multiestrategia'] },
        { key: 'renda_variavel_local', keywords: ['local'] },
        { key: 'renda_variavel_internacional_acoes', keywords: ['ações', 'acoes'] },
        { key: 'renda_variavel_internacional_renda_fixa', keywords: ['renda fixa'] }, // Ambiguous, handled below contextually? Hard to distinguish from top level RF if not careful.
        { key: 'alternativos_imobiliario', keywords: ['imobiliário', 'imobiliario'] },
        { key: 'alternativos_outros', keywords: ['outros'] }
    ];

    let currentSection = ''; // To help disambiguate 'Renda Fixa' (category vs subitem)

    lines.forEach(line => {
        const l = line.toLowerCase().trim();
        
        // Track section context
        if (l === 'renda fixa' || l.includes('renda fixa')) {
            // If it's a header line, update context. 
            // If it follows 'internacional', it's likely the subitem.
            if (currentSection === 'internacional') {
                // It's the subitem
            } else {
                currentSection = 'renda_fixa';
            }
        } else if (l.includes('internacional')) {
            currentSection = 'internacional';
        } else if (l.includes('alternativos')) {
            currentSection = 'alternativos';
        }

        // Try to match row
        for (const mapping of mappings) {
            if (mapping.keywords.some(k => l.includes(k))) {
                // Special handling for 'Renda Fixa' subitem under Internacional
                if (mapping.key === 'renda_variavel_internacional_renda_fixa' && currentSection !== 'internacional') {
                    continue; 
                }

                // Found a row, extract numbers
                const numbers = line.match(/[\d]+[.,]?[\d]*/g);
                if (numbers && numbers.length >= 4) {
                    profiles.forEach((profile, index) => {
                        if (numbers[index]) {
                            const val = parseFloat(numbers[index].replace(',', '.'));
                            newWallets[profile][mapping.key] = val;
                        }
                    });
                }
                break; // Stop checking mappings for this line
            }
        }
    });

    setWallets(newWallets);
  };

  // --- Validation ---
  const calculateTotal = (profileData) => {
    return Object.values(profileData).reduce((sum, val) => sum + (parseFloat(val) || 0), 0);
  };

  // --- Saving Data ---
  const handleSaveIndicators = async () => {
    try {
        const { error } = await supabase
            .from('indicadores_mercado')
            .upsert({
                data_relatorio: reportDate,
                data_upload: new Date(),
                cdi: parseFloat(indicators.cdi) || 0,
                selic_projetada: parseFloat(indicators.selic_projetada) || 0,
                inflacao_projetada: parseFloat(indicators.inflacao_projetada) || 0,
                dolar_projetado: parseFloat(indicators.dolar_projetado) || 0,
                pib_projetado: parseFloat(indicators.pib_projetado) || 0,
                imagem_url: indicatorsImg,
                updated_at: new Date()
            }, { onConflict: 'data_relatorio' });

        if (error) throw error;
        toast({ title: "Indicadores salvos!", className: "bg-green-600 text-white" });
        fetchHistory();
    } catch (error) {
        toast({ variant: 'destructive', title: "Erro ao salvar", description: error.message });
    }
  };

  const handleSaveWallets = async () => {
    try {
        let hasError = false;
        Object.entries(wallets).forEach(([name, data]) => {
            const sum = calculateTotal(data);
            if (Math.abs(sum - 100) > 1.0) { 
                toast({ variant: 'destructive', title: `Erro na carteira ${name}`, description: `Soma das alocações é ${sum.toFixed(1)}% (deve ser 100%)` });
                hasError = true;
            }
        });
        if (hasError) return;

        const inserts = Object.entries(wallets).map(([name, data]) => ({
            data_relatorio: reportDate,
            data_upload: new Date(),
            carteira_tipo: name,
            ...data,
            imagem_url: walletsImg,
            updated_at: new Date()
        }));

        await supabase.from('carteiras_recomendadas').delete().eq('data_relatorio', reportDate);
        const { error } = await supabase.from('carteiras_recomendadas').insert(inserts);

        if (error) throw error;
        toast({ title: "Carteiras salvas!", className: "bg-green-600 text-white" });
    } catch (error) {
        toast({ variant: 'destructive', title: "Erro ao salvar carteiras", description: error.message });
    }
  };

  const renderWalletInput = (profile, field, label) => (
      <div className="flex justify-between items-center gap-2 mb-1">
          <Label className="text-xs text-slate-500 font-normal truncate max-w-[120px]" title={label}>{label}</Label>
          <div className="relative w-20">
              <Input 
                  className="h-7 text-xs pr-4 text-right" 
                  type="number"
                  value={wallets[profile][field]}
                  onChange={(e) => {
                      const val = e.target.value;
                      setWallets(prev => ({
                          ...prev,
                          [profile]: { ...prev[profile], [field]: val }
                      }));
                  }}
              />
              <span className="absolute right-1 top-1.5 text-[10px] text-slate-400 pointer-events-none">%</span>
          </div>
      </div>
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      
      {/* Left Panel: Main Form */}
      <div className="lg:col-span-8 space-y-6">
        <Card className="border-slate-200 dark:border-slate-800 shadow-md">
            <CardHeader>
                <div className="flex justify-between items-center">
                    <div>
                        <CardTitle className="text-xl flex items-center gap-2"><Calendar className="w-5 h-5"/> Relatório Mensal Safra</CardTitle>
                        <CardDescription>Upload e extração de dados via OCR (Inteligência Artificial)</CardDescription>
                    </div>
                    <div className="flex items-center gap-2">
                         <Label>Data de Referência</Label>
                         <Input type="date" value={reportDate} onChange={e => setReportDate(e.target.value)} className="w-40" />
                    </div>
                </div>
            </CardHeader>
            <CardContent>
                <Tabs value={activeTab} onValueChange={setActiveTab}>
                    <TabsList className="grid w-full grid-cols-2 mb-8">
                        <TabsTrigger value="indicadores">1. Indicadores de Mercado</TabsTrigger>
                        <TabsTrigger value="carteiras">2. Carteiras Recomendadas</TabsTrigger>
                    </TabsList>

                    {/* --- TAB 1: INDICADORES --- */}
                    <TabsContent value="indicadores" className="space-y-6 animate-in slide-in-from-left-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            {/* Upload Area Indicadores */}
                            <div className="space-y-4">
                                <Label className="text-base font-semibold">Imagem dos Indicadores</Label>
                                <div 
                                    className={`
                                        border-2 border-dashed rounded-xl p-6 flex flex-col items-center justify-center text-center transition-all relative overflow-hidden group min-h-[240px]
                                        ${indicatorsDragActive ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' : 'border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50'}
                                    `}
                                    onDragEnter={handleIndicatorsDrag}
                                    onDragLeave={handleIndicatorsDrag}
                                    onDragOver={handleIndicatorsDrag}
                                    onDrop={handleIndicatorsDrop}
                                >
                                    <Input ref={indicatorsInputRef} type="file" accept="image/*, application/pdf" className="hidden" onChange={handleIndicatorsFileChange} />
                                    {indicatorsUploading || indicatorsProcessing ? (
                                         <div className="space-y-4 w-full">
                                            <div className="flex flex-col items-center gap-2">
                                                <Loader2 className="w-10 h-10 animate-spin text-blue-600"/>
                                                <p className="font-medium text-sm text-slate-600 dark:text-slate-300">
                                                    {indicatorsUploading ? 'Enviando imagem...' : `Lendo dados (OCR) ${indicatorsProgress}%`}
                                                </p>
                                            </div>
                                            <Progress value={indicatorsUploading ? 50 : indicatorsProgress} className="h-2 w-full" />
                                         </div>
                                    ) : indicatorsImg ? (
                                        <div className="relative w-full h-full flex flex-col items-center">
                                            <div className="relative w-full h-48 mb-3 rounded-md overflow-hidden bg-white shadow-sm border">
                                                <img src={indicatorsImg} alt="Preview" className="w-full h-full object-contain" />
                                                <Button size="icon" variant="destructive" className="absolute top-2 right-2 h-6 w-6" onClick={() => { setIndicatorsImg(''); setIndicatorsFile(null); }}>
                                                    <X className="h-4 w-4"/>
                                                </Button>
                                            </div>
                                            <Button variant="outline" size="sm" onClick={() => indicatorsInputRef.current?.click()}>
                                                <Upload className="w-4 h-4 mr-2"/> Trocar Imagem
                                            </Button>
                                        </div>
                                    ) : (
                                        <div className="flex flex-col items-center">
                                            <div className="bg-white dark:bg-slate-800 p-4 rounded-full mb-4 shadow-sm">
                                                <FileImage className="w-8 h-8 text-blue-500" />
                                            </div>
                                            <p className="font-medium text-slate-700 dark:text-slate-200 mb-1">Arraste e solte sua imagem aqui</p>
                                            <p className="text-sm text-slate-500 mb-4">PNG, JPG ou PDF (max 5MB)</p>
                                            <Button onClick={() => indicatorsInputRef.current?.click()} variant="default" className="bg-blue-600 hover:bg-blue-700 text-white">
                                                📤 Selecionar Imagem
                                            </Button>
                                        </div>
                                    )}
                                </div>
                            </div>
                            {/* Form Fields Indicadores */}
                            <div className="space-y-4">
                                <div className="flex items-center justify-between mb-2">
                                    <Label className="text-base font-semibold">Dados Extraídos</Label>
                                    <Button variant="ghost" size="sm" className="h-8 text-xs" onClick={() => toast({ title: "Edição Manual", description: "Corrija os valores se necessário." })}><ScanText className="w-3 h-3 mr-2" /> Editar</Button>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2"><Label>CDI (%)</Label><Input value={indicators.cdi} onChange={e => setIndicators({...indicators, cdi: e.target.value})} placeholder="0.00" /></div>
                                    <div className="space-y-2"><Label>Selic Projetada (%)</Label><Input value={indicators.selic_projetada} onChange={e => setIndicators({...indicators, selic_projetada: e.target.value})} placeholder="0.00" /></div>
                                    <div className="space-y-2"><Label>Inflação (IPCA) (%)</Label><Input value={indicators.inflacao_projetada} onChange={e => setIndicators({...indicators, inflacao_projetada: e.target.value})} placeholder="0.00" /></div>
                                    <div className="space-y-2"><Label>Dólar (R$)</Label><Input value={indicators.dolar_projetado} onChange={e => setIndicators({...indicators, dolar_projetado: e.target.value})} placeholder="0.00" /></div>
                                    <div className="space-y-2 col-span-2"><Label>PIB Projetado (%)</Label><Input value={indicators.pib_projetado} onChange={e => setIndicators({...indicators, pib_projetado: e.target.value})} placeholder="0.00" /></div>
                                </div>
                                <Button onClick={handleSaveIndicators} className="w-full bg-slate-900 text-white mt-4" disabled={indicatorsUploading || indicatorsProcessing}>
                                    {indicatorsUploading ? <Loader2 className="w-4 h-4 mr-2 animate-spin"/> : <Save className="w-4 h-4 mr-2" />} Salvar Indicadores
                                </Button>
                            </div>
                        </div>
                    </TabsContent>

                    {/* --- TAB 2: CARTEIRAS --- */}
                    <TabsContent value="carteiras" className="space-y-6 animate-in slide-in-from-right-4">
                        <div className="grid grid-cols-1 gap-6">
                             {/* Upload Area for Wallets */}
                             <div 
                                className={`
                                    border border-dashed rounded-xl p-6 flex flex-col md:flex-row items-center gap-6 transition-all
                                    ${walletsDragActive ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' : 'border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/30'}
                                `}
                                onDragEnter={handleWalletsDrag}
                                onDragLeave={handleWalletsDrag}
                                onDragOver={handleWalletsDrag}
                                onDrop={handleWalletsDrop}
                             >
                                <Input ref={walletsInputRef} type="file" accept="image/*, application/pdf" className="hidden" onChange={handleWalletsFileChange} />
                                <div className="h-32 w-32 shrink-0 bg-white dark:bg-slate-800 rounded-lg border flex items-center justify-center relative overflow-hidden shadow-sm">
                                     {walletsImg ? <img src={walletsImg} className="w-full h-full object-contain" alt="Wallets" /> : <FileImage className="w-10 h-10 text-slate-300" />}
                                </div>
                                <div className="flex-1 w-full">
                                    <div className="flex justify-between items-start mb-2">
                                        <div>
                                            <h3 className="font-semibold text-lg">Imagem das Carteiras</h3>
                                            <p className="text-sm text-slate-500">Envie a tabela contendo as alocações para extração automática via OCR.</p>
                                        </div>
                                        {walletsImg && <Button variant="ghost" size="icon" className="text-red-500" onClick={() => { setWalletsImg(''); setWalletsFile(null); }}><X className="w-4 h-4" /></Button>}
                                    </div>
                                    {walletsProcessing || walletsUploading ? (
                                        <div className="space-y-2 mt-4">
                                            <div className="flex justify-between text-xs text-slate-500 font-medium"><span className="flex items-center gap-2"><Loader2 className="w-3 h-3 animate-spin"/> {walletsUploading ? 'Enviando...' : 'Processando OCR...'}</span><span>{walletsProgress}%</span></div>
                                            <Progress value={walletsUploading ? 50 : walletsProgress} className="h-2" />
                                        </div>
                                    ) : (
                                        <div className="flex flex-col sm:flex-row gap-3 mt-4">
                                            <Button onClick={() => walletsInputRef.current?.click()} variant="default" className="bg-blue-600 hover:bg-blue-700 text-white">📤 Selecionar Imagem</Button>
                                            <div className="flex items-center text-sm text-slate-500 italic px-2">ou arraste o arquivo aqui</div>
                                        </div>
                                    )}
                                </div>
                             </div>

                             {/* Wallet Editors */}
                             <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
                                {Object.keys(wallets).map((type) => {
                                    const total = calculateTotal(wallets[type]);
                                    const isTotalValid = Math.abs(total - 100) < 0.1;
                                    
                                    return (
                                    <Card key={type} className="border-t-4 border-t-blue-500 shadow-sm flex flex-col">
                                        <CardHeader className="py-3 px-3 bg-slate-50 dark:bg-slate-800/50 border-b">
                                            <CardTitle className="text-sm font-bold uppercase text-slate-700 dark:text-slate-300 text-center">{type}</CardTitle>
                                        </CardHeader>
                                        <CardContent className="p-3 flex-1 flex flex-col gap-2 overflow-y-auto max-h-[600px]">
                                            {/* RENDA FIXA */}
                                            <div className="bg-amber-50/50 p-2 rounded border border-amber-100 dark:bg-amber-900/10 dark:border-amber-900/30">
                                                <h5 className="text-[10px] font-bold text-amber-600 uppercase mb-2">Renda Fixa</h5>
                                                {renderWalletInput(type, 'renda_fixa_pos_fixado', 'Pós-Fixado')}
                                                {renderWalletInput(type, 'renda_fixa_prefixado', 'Prefixado')}
                                                {renderWalletInput(type, 'renda_fixa_juro_real', 'Juro Real')}
                                            </div>

                                            {/* MULTIMERCADO */}
                                            <div className="bg-purple-50/50 p-2 rounded border border-purple-100 dark:bg-purple-900/10 dark:border-purple-900/30">
                                                <h5 className="text-[10px] font-bold text-purple-600 uppercase mb-2">Multimercado</h5>
                                                {renderWalletInput(type, 'multimercado_multiestrategia', 'Multiestratégia')}
                                            </div>

                                            {/* RENDA VARIÁVEL */}
                                            <div className="bg-green-50/50 p-2 rounded border border-green-100 dark:bg-green-900/10 dark:border-green-900/30">
                                                <h5 className="text-[10px] font-bold text-green-600 uppercase mb-2">Renda Variável</h5>
                                                {renderWalletInput(type, 'renda_variavel_local', 'Local')}
                                            </div>

                                            {/* INTERNACIONAL */}
                                            <div className="bg-indigo-50/50 p-2 rounded border border-indigo-100 dark:bg-indigo-900/10 dark:border-indigo-900/30">
                                                <h5 className="text-[10px] font-bold text-indigo-600 uppercase mb-2">Internacional</h5>
                                                {renderWalletInput(type, 'renda_variavel_internacional_acoes', 'Ações')}
                                                {renderWalletInput(type, 'renda_variavel_internacional_renda_fixa', 'Renda Fixa')}
                                            </div>

                                            {/* ALTERNATIVOS */}
                                            <div className="bg-slate-100/50 p-2 rounded border border-slate-200 dark:bg-slate-800/30 dark:border-slate-700">
                                                <h5 className="text-[10px] font-bold text-slate-600 uppercase mb-2">Alternativos</h5>
                                                {renderWalletInput(type, 'alternativos_imobiliario', 'Imobiliário')}
                                                {renderWalletInput(type, 'alternativos_outros', 'Outros')}
                                            </div>

                                            <div className={`mt-auto pt-3 border-t flex justify-between items-center text-xs font-bold ${isTotalValid ? 'text-green-600' : 'text-red-500'}`}>
                                                <span>Total:</span>
                                                <span>{total.toFixed(1)}%</span>
                                            </div>
                                        </CardContent>
                                    </Card>
                                )})}
                             </div>

                             <Button onClick={handleSaveWallets} className="w-full bg-slate-900 text-white h-12 text-lg shadow-lg hover:bg-slate-800 transition-all" disabled={walletsUploading || walletsProcessing}>
                                {walletsUploading ? <Loader2 className="w-5 h-5 mr-2 animate-spin"/> : <Save className="w-5 h-5 mr-2" />} 
                                Salvar Todas as Carteiras
                             </Button>
                        </div>
                    </TabsContent>
                </Tabs>
            </CardContent>
        </Card>
      </div>

      {/* Right Panel: History */}
      <div className="lg:col-span-4 space-y-6">
         <Card className="h-full bg-slate-50/50 dark:bg-slate-900/20 border-slate-200 dark:border-slate-800">
             <CardHeader>
                 <CardTitle className="flex items-center gap-2"><History className="w-5 h-5"/> Histórico de Envios</CardTitle>
             </CardHeader>
             <CardContent>
                 <div className="space-y-4">
                     {history.length === 0 && <p className="text-sm text-slate-500 text-center py-8">Nenhum relatório encontrado.</p>}
                     {history.map((item) => (
                         <div key={item.id} className="bg-white dark:bg-slate-900 p-3 rounded-lg border border-slate-200 dark:border-slate-800 shadow-sm flex gap-3">
                             <div className="h-16 w-16 bg-slate-100 rounded flex items-center justify-center overflow-hidden shrink-0">
                                 {item.imagem_url ? <img src={item.imagem_url} alt="Thumb" className="w-full h-full object-cover" /> : <FileImage className="w-6 h-6 text-slate-300" />}
                             </div>
                             <div className="flex-1 min-w-0">
                                 <h4 className="font-bold text-sm truncate">Relatório {new Date(item.data_relatorio).toLocaleDateString('pt-BR', {month: 'long', year: 'numeric'})}</h4>
                                 <p className="text-xs text-slate-500 flex items-center gap-1 mt-1"><CheckCircle2 className="w-3 h-3 text-green-500"/> Sincronizado</p>
                                 <div className="flex gap-2 mt-2">
                                     {item.imagem_url && <a href={item.imagem_url} target="_blank" rel="noreferrer" className="text-xs flex items-center gap-1 text-blue-600 hover:underline"><Eye className="w-3 h-3"/> Ver Imagem</a>}
                                 </div>
                             </div>
                         </div>
                     ))}
                 </div>
             </CardContent>
         </Card>
      </div>

    </div>
  );
};

export default AdminRelatorioMensal;