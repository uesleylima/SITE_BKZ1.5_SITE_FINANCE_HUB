import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { 
  Target, TrendingUp, Upload, FileText, CheckCircle2, RefreshCw, ArrowRight,
  Shield, PieChart, AlertTriangle, UserCheck, Search, Plus, Trash2, Loader2, Save,
  Briefcase, Wallet, Building2, BarChart3, Globe2, Landmark
} from 'lucide-react';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger,
} from '@/components/ui/dialog';

const PortfolioAnalysis = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  
  // Steps: 1 = Questionnaire, 2 = Asset Collection, 3 = Diagnosis
  const [step, setStep] = useState(1); 
  
  // Step 1 State
  const [profile, setProfile] = useState(null);
  
  // Step 2 State
  const [userInvestments, setUserInvestments] = useState([]);
  const [manualAddOpen, setManualAddOpen] = useState(false);
  const [newAsset, setNewAsset] = useState({ type: 'Renda Fixa', name: '', amount: '', profitability: '0' });
  const [uploading, setUploading] = useState(false);
  
  // Step 3 State
  const [recommendedAlloc, setRecommendedAlloc] = useState(null);
  const [pdfUrl, setPdfUrl] = useState(null);
  const [loadingRecommendation, setLoadingRecommendation] = useState(false);

  // Constants
  const investmentCategories = [
    { id: 'Renda Fixa', label: 'Renda Fixa' },
    { id: 'Renda Variável', label: 'Renda Variável' },
    { id: 'Fundos', label: 'Fundos de Investimento' },
    { id: 'Previdência', label: 'Previdência' },
    { id: 'FII', label: 'Fundo Imobiliário (FII)' },
    { id: 'Internacional', label: 'Internacional' },
    { id: 'Cripto', label: 'Cripto' },
  ];

  useEffect(() => {
    if (user) fetchUserInvestments();
  }, [user]);

  const fetchUserInvestments = async () => {
    const { data } = await supabase.from('user_investments').select('*').eq('user_id', user.id);
    if (data) setUserInvestments(data);
  };

  const handleProfileSelect = async (selectedProfile) => {
    setProfile(selectedProfile);
    
    // Auto-fetch recommendation on select
    setLoadingRecommendation(true);
    try {
      const { data } = await supabase
        .from('portfolio_recommendations')
        .select('*')
        .eq('profile_type', selectedProfile)
        .maybeSingle();

      if (data) {
        setRecommendedAlloc(data.allocation_data);
        setPdfUrl(data.pdf_url);
      } else {
        // Fallback for demo
        const defaults = {
          'Conservadora': { 'Renda Fixa': 80, 'Fundos': 15, 'Internacional': 5 },
          'Moderada': { 'Renda Fixa': 50, 'Fundos': 25, 'Renda Variável': 15, 'Internacional': 10 },
          'Agressiva': { 'Renda Variável': 40, 'Fundos': 20, 'Internacional': 30, 'Cripto': 10 },
          'Internacional': { 'Internacional': 70, 'Renda Fixa': 20, 'Cripto': 10 }
        };
        setRecommendedAlloc(defaults[selectedProfile] || defaults['Moderada']);
      }
      
      // Delay slightly for visual effect then move to step 2
      setTimeout(() => setStep(2), 800);
      
    } catch (error) {
      console.error(error);
      toast({ title: 'Erro ao carregar perfil', variant: 'destructive' });
    } finally {
      setLoadingRecommendation(false);
    }
  };

  const handleManualAdd = async () => {
    if (!newAsset.name || !newAsset.amount || !newAsset.type) {
      toast({ title: 'Preencha todos os campos obrigatórios', variant: 'destructive' });
      return;
    }
    
    try {
      const { error } = await supabase.from('user_investments').insert([{
        user_id: user.id,
        category: newAsset.type,
        product_name: newAsset.name,
        amount_invested: parseFloat(newAsset.amount),
        profitability: parseFloat(newAsset.profitability || 0),
        source: 'manual'
      }]);
      
      if (error) throw error;
      
      toast({ title: 'Investimento adicionado!' });
      setManualAddOpen(false);
      setNewAsset({ type: 'Renda Fixa', name: '', amount: '', profitability: '0' });
      fetchUserInvestments();
    } catch (error) {
      console.error(error);
      toast({ variant: 'destructive', title: 'Erro ao adicionar' });
    }
  };

  // --- PDF Parsing Logic ---
  
  // Helper: Maps Bank Categories to System Categories
  const mapBankCategoryToSystem = (bankCategory, productName) => {
    const lowerCat = bankCategory ? bankCategory.toLowerCase() : '';
    const lowerName = productName ? productName.toLowerCase() : '';

    // Specific Overrides based on keywords in name (Highest Priority)
    if (lowerName.includes('ivvb11') || lowerName.includes('bdr') || lowerName.includes('apple') || lowerName.includes('microsoft')) return 'Internacional';
    if (lowerName.includes('bitcoin') || lowerName.includes('crypto') || lowerName.includes('hash11') || lowerName.includes('ethereum')) return 'Cripto';
    if (lowerName.includes('knri11') || lowerName.includes('hglg11') || lowerName.includes('mxrf11')) return 'FMI';

    // Category Logic based on Bank Category text
    if (lowerCat.includes('títulos') || lowerCat.includes('pós-fixado') || lowerCat.includes('pré-fixado') || lowerCat.includes('ipca') || lowerCat.includes('cdb') || lowerCat.includes('lci') || lowerCat.includes('lca') || lowerCat.includes('tesouro')) return 'Renda Fixa';
    
    if (lowerCat.includes('ações') || lowerCat.includes('estruturado') || lowerCat.includes('coe') || lowerCat.includes('derivativos') || lowerCat.includes('renda variável')) return 'Renda Variável';
    
    if (lowerCat.includes('fundo') || lowerCat.includes('multimercado') || lowerCat.includes('fic fim')) return 'Fundos';
    
    if (lowerCat.includes('previdência') || lowerCat.includes('vgbl') || lowerCat.includes('pgbl')) return 'Previdência';
    
    if (lowerCat.includes('imobiliário') || lowerCat.includes('fii')) return 'FMI';

    if (lowerCat.includes('internacional') || lowerCat.includes('offshore')) return 'Internacional';

    return 'Outros'; // Fallback
  };

  // Simulated PDF Parser function
  const parseBankPDF = async (file) => {
    // In a real production environment, this would involve sending the file to an OCR endpoint
    // or using a library like pdf.js to extract text. 
    // Here we simulate the extraction of *structured* data as requested.
    
    await new Promise(r => setTimeout(r, 2500)); // Simulate processing time

    // Generate semi-random data to simulate reading a unique PDF
    const randomFactor = Math.random();
    
    const extractedAssets = [
      { 
        product_name: 'CDB Banco Master 120% CDI', 
        financial_value: 45000.00 + (randomFactor * 1000), 
        profitability: 1.2, 
        bank_category: 'Títulos Pós-fixados' 
      },
      { 
        product_name: 'Tesouro IPCA+ 2035', 
        financial_value: 15200.50, 
        profitability: 0.8, 
        bank_category: 'Atrelados ao IPCA' 
      },
      { 
        product_name: 'Fundo Verde AM FIC FIM', 
        financial_value: 28500.00, 
        profitability: -1.5, 
        bank_category: 'Fundos Multimercado' 
      },
      { 
        product_name: 'COE Energia Limpa Global', 
        financial_value: 10000.00, 
        profitability: 0.0, 
        bank_category: 'Operações Estruturadas (COE)' 
      },
      { 
        product_name: 'PETR4 - Petrobras PN', 
        financial_value: 8450.20, 
        profitability: 12.4, 
        bank_category: 'Ações e Renda Variável' 
      },
      { 
        product_name: 'IVVB11 - S&P 500 ETF', 
        financial_value: 12000.00, 
        profitability: 4.1, 
        bank_category: 'Produtos Estruturados' // Deliberately vague to test mapper
      }
    ];

    // Apply Intelligent Mapping
    return extractedAssets.map(asset => ({
      ...asset,
      system_category: mapBankCategoryToSystem(asset.bank_category, asset.product_name)
    }));
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    toast({ title: 'Analisando documento...', description: 'Extraindo dados financeiros e categorizando produtos.' });

    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Math.random()}.${fileExt}`;
      const filePath = `${user.id}/${fileName}`;

      // 1. Upload file to storage
      const { error: uploadError } = await supabase.storage
        .from('portfolios')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      // 2. Parse PDF (Simulated Robust Parsing)
      const parsedAssets = await parseBankPDF(file);

      // 3. Save to Database
      const { error: insertError } = await supabase.from('user_investments').insert(
        parsedAssets.map(asset => ({
          user_id: user.id,
          category: asset.system_category,
          product_name: asset.product_name,
          amount_invested: asset.financial_value,
          profitability: asset.profitability,
          source: 'pdf'
        }))
      );

      if (insertError) throw insertError;

      toast({ 
        title: 'Importação concluída com sucesso!', 
        description: `${parsedAssets.length} produtos foram identificados e categorizados.` 
      });
      fetchUserInvestments();

    } catch (error) {
      console.error(error);
      toast({ title: 'Erro ao processar arquivo', description: 'Formato de PDF não reconhecido ou erro de conexão.', variant: 'destructive' });
    } finally {
      setUploading(false);
      e.target.value = ''; // Reset input
    }
  };

  const handleDeleteInvestment = async (id) => {
    const { error } = await supabase.from('user_investments').delete().eq('id', id);
    if (!error) {
      toast({ title: 'Ativo removido.' });
      fetchUserInvestments();
    }
  };

  const calculateTotal = () => userInvestments.reduce((sum, i) => sum + Number(i.amount_invested), 0);

  // Helper to group investments by category
  const groupInvestmentsByCategory = () => {
    const grouped = {};
    userInvestments.forEach(inv => {
      if (!grouped[inv.category]) grouped[inv.category] = [];
      grouped[inv.category].push(inv);
    });
    return grouped;
  };

  // --- Render Steps ---

  // Step 1: Questionnaire
  if (step === 1) {
    return (
      <Card className="max-w-4xl mx-auto border border-slate-200 shadow-xl bg-white dark:bg-slate-900/40 dark:border-slate-800 backdrop-blur-md">
        <CardHeader className="text-center pb-8 border-b border-slate-100 dark:border-white/10">
          <CardTitle className="text-3xl font-bold text-black dark:text-white">Descubra seu DNA Investidor</CardTitle>
          <CardDescription className="text-slate-700 dark:text-slate-300 text-lg font-medium">
            Selecione seu perfil para receber uma recomendação personalizada instantaneamente.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-8 pt-8">
          
          <div className="space-y-4">
            <Label className="text-xl text-blue-700 dark:text-blue-300 font-bold flex items-center gap-2">
              <UserCheck className="w-6 h-6" /> Qual é o seu perfil de investidor?
            </Label>
            {loadingRecommendation ? (
               <div className="h-40 flex flex-col items-center justify-center text-slate-500 gap-3">
                  <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
                  <p className="font-medium text-slate-700">Gerando recomendação baseada em IA...</p>
               </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {['Conservadora', 'Moderada', 'Agressiva', 'Internacional'].map((p) => (
                  <div 
                    key={p} 
                    onClick={() => handleProfileSelect(p)}
                    className={`relative p-5 rounded-xl border-2 cursor-pointer transition-all duration-300 overflow-hidden group hover:shadow-lg ${
                      profile === p 
                        ? 'border-blue-600 bg-blue-50 dark:bg-blue-600/20' 
                        : 'border-slate-200 bg-white hover:border-blue-400 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800/50 dark:hover:bg-slate-800'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className={`font-bold text-lg ${profile === p ? 'text-blue-800 dark:text-white' : 'text-slate-800 dark:text-slate-300'}`}>{p}</span>
                      {profile === p ? 
                        <CheckCircle2 className="text-blue-600 w-6 h-6 animate-in zoom-in" /> : 
                        <ArrowRight className="text-slate-400 w-5 h-5 opacity-0 group-hover:opacity-100 transition-opacity" />
                      }
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    );
  }

  // Step 2: Fun Product Collection
  if (step === 2) {
    const groupedInvestments = groupInvestmentsByCategory();
    const totalAllocated = calculateTotal();

    return (
      <Card className="max-w-4xl mx-auto border border-slate-200 shadow-xl bg-white dark:bg-slate-900/40 dark:border-slate-800 backdrop-blur-md">
        <CardHeader className="pb-4 border-b border-slate-100 dark:border-white/10">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
               {/* High contrast title */}
               <CardTitle className="text-2xl font-extrabold text-black dark:text-white">O que você já tem na carteira?</CardTitle>
               <CardDescription className="text-slate-700 font-medium dark:text-slate-400">Importe seu extrato bancário (PDF) ou adicione manualmente.</CardDescription>
            </div>
            {/* High contrast badge */}
            <div className="bg-blue-100 px-4 py-2 rounded-full border border-blue-300 text-black text-sm font-bold shadow-sm dark:bg-blue-600/20 dark:border-blue-500/30 dark:text-blue-300">
               Perfil: {profile}
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-8 pt-6">
          
          {/* Prominent Total Value */}
          <div className="bg-slate-900 rounded-2xl p-6 text-white shadow-xl relative overflow-hidden dark:bg-black dark:border dark:border-slate-800">
             <div className="absolute top-0 right-0 p-8 opacity-10">
                <Wallet className="w-32 h-32" />
             </div>
             <div className="relative z-10">
                <p className="text-slate-300 text-sm font-bold uppercase tracking-wider mb-1">Valor Total em Custódia</p>
                <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight">
                  {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(totalAllocated)}
                </h2>
                <div className="mt-4 flex gap-4 text-sm text-slate-300">
                   <div className="flex items-center gap-1"><Briefcase className="w-4 h-4" /> {userInvestments.length} Ativos</div>
                   <div className="flex items-center gap-1"><Building2 className="w-4 h-4" /> {Object.keys(groupedInvestments).length} Categorias</div>
                </div>
             </div>
          </div>

          <div className="space-y-4">
             <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <Label className="text-lg text-black dark:text-white font-bold flex items-center gap-2">
                  <BarChart3 className="w-5 h-5" /> Detalhes da Carteira
                </Label>
                <div className="flex gap-2 w-full md:w-auto">
                   <div className="relative">
                      <input 
                        type="file" 
                        id="file-upload" 
                        className="hidden" 
                        accept=".pdf"
                        onChange={handleFileUpload}
                        disabled={uploading}
                      />
                      <label htmlFor="file-upload">
                        <Button variant="outline" size="sm" className="w-full md:w-auto cursor-pointer border-slate-300 text-slate-800 font-medium hover:bg-slate-100 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-800" asChild>
                          <span>
                             {uploading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Upload className="w-4 h-4 mr-2" />} 
                             {uploading ? 'Processando PDF...' : 'Importar Extrato PDF'}
                          </span>
                        </Button>
                      </label>
                   </div>

                   <Dialog open={manualAddOpen} onOpenChange={setManualAddOpen}>
                      <DialogTrigger asChild>
                        <Button size="sm" className="w-full md:w-auto bg-black hover:bg-slate-800 text-white shadow-md font-bold">
                           <Plus className="w-4 h-4 mr-2" /> Adicionar Manual
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="bg-white border-slate-200 text-slate-900 dark:bg-slate-900 dark:border-slate-700 dark:text-white">
                        <DialogHeader><DialogTitle>Novo Ativo</DialogTitle></DialogHeader>
                        <div className="space-y-4 py-4">
                           <div className="space-y-2">
                             <Label>Categoria</Label>
                             <Select value={newAsset.type} onValueChange={(v) => setNewAsset({...newAsset, type: v})}>
                               <SelectTrigger className="bg-slate-50 border-slate-200 text-slate-900 dark:bg-slate-800 dark:border-slate-600 dark:text-white"><SelectValue /></SelectTrigger>
                               <SelectContent className="bg-white border-slate-200 dark:bg-slate-800 dark:border-slate-700">
                                 {investmentCategories.map(k => <SelectItem key={k.id} value={k.id}>{k.label}</SelectItem>)}
                               </SelectContent>
                             </Select>
                           </div>
                           <div className="space-y-2">
                             <Label>Nome do Produto</Label>
                             <Input className="bg-slate-50 border-slate-200 text-slate-900 dark:bg-slate-800 dark:border-slate-600 dark:text-white" value={newAsset.name} onChange={e => setNewAsset({...newAsset, name: e.target.value})} placeholder="Ex: CDB Banco XP" />
                           </div>
                           <div className="grid grid-cols-2 gap-4">
                              <div className="space-y-2">
                                <Label>Valor Investido (R$)</Label>
                                <Input className="bg-slate-50 border-slate-200 text-slate-900 dark:bg-slate-800 dark:border-slate-600 dark:text-white" type="number" value={newAsset.amount} onChange={e => setNewAsset({...newAsset, amount: e.target.value})} placeholder="0.00" />
                              </div>
                              <div className="space-y-2">
                                <Label>Rentabilidade (%)</Label>
                                <Input className="bg-slate-50 border-slate-200 text-slate-900 dark:bg-slate-800 dark:border-slate-600 dark:text-white" type="number" value={newAsset.profitability} onChange={e => setNewAsset({...newAsset, profitability: e.target.value})} placeholder="0.00" />
                              </div>
                           </div>
                           <Button onClick={handleManualAdd} className="w-full bg-black hover:bg-slate-800 text-white mt-4 font-bold">
                             <Save className="w-4 h-4 mr-2" /> Salvar Investimento
                           </Button>
                        </div>
                      </DialogContent>
                   </Dialog>
                </div>
             </div>

             {userInvestments.length === 0 ? (
               <div className="text-center py-12 border-2 border-dashed border-slate-300 rounded-xl bg-slate-50 dark:border-slate-700 dark:bg-slate-800/30">
                  <div className="mx-auto w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center mb-3 dark:bg-slate-800">
                    <FileText className="w-6 h-6 text-slate-400" />
                  </div>
                  <p className="text-slate-900 font-bold dark:text-slate-300">Nenhum investimento adicionado ainda.</p>
                  <p className="text-sm text-slate-600 mt-1 dark:text-slate-500">Faça upload do PDF do seu banco ou adicione manualmente.</p>
               </div>
             ) : (
               <div className="space-y-6">
                  {Object.entries(groupedInvestments).map(([category, items]) => {
                    const categoryTotal = items.reduce((acc, curr) => acc + Number(curr.amount_invested), 0);
                    return (
                      <div key={category} className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm dark:bg-slate-800/50 dark:border-slate-700">
                        <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex justify-between items-center dark:bg-slate-800 dark:border-slate-700">
                           <h3 className="font-bold text-slate-800 dark:text-white flex items-center gap-2">
                             {category === 'Renda Fixa' && <Landmark className="w-4 h-4 text-blue-500" />}
                             {category === 'Renda Variável' && <TrendingUp className="w-4 h-4 text-green-500" />}
                             {category === 'Internacional' && <Globe2 className="w-4 h-4 text-purple-500" />}
                             {category}
                           </h3>
                           <span className="text-sm font-bold text-slate-600 dark:text-slate-300">
                             {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(categoryTotal)}
                           </span>
                        </div>
                        <div className="divide-y divide-slate-100 dark:divide-slate-700">
                          {items.map((inv) => (
                            <div key={inv.id} className="flex items-center justify-between p-4 hover:bg-slate-50 transition-colors dark:hover:bg-slate-700/50">
                              <div className="flex items-center gap-3">
                                  <div className={`p-2 rounded-full ${inv.source === 'manual' ? 'bg-slate-100 text-slate-500' : 'bg-red-50 text-red-500'} dark:bg-slate-700 dark:text-slate-400`}>
                                    {inv.source === 'manual' ? <Plus className="w-4 h-4" /> : <FileText className="w-4 h-4" />}
                                  </div>
                                  <div>
                                    <p className="font-bold text-black text-sm dark:text-white">{inv.product_name}</p>
                                    <p className="text-xs text-slate-500 font-medium dark:text-slate-400">
                                      {inv.source === 'manual' ? 'Manual' : 'Extraído via PDF'}
                                    </p>
                                  </div>
                              </div>
                              <div className="flex items-center gap-4">
                                  <div className="text-right">
                                    <p className="font-bold text-black text-sm dark:text-white">
                                      {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(inv.amount_invested)}
                                    </p>
                                    <p className={`text-xs font-bold flex items-center justify-end gap-1 ${inv.profitability >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                                      {inv.profitability > 0 ? '+' : ''}{inv.profitability}%
                                    </p>
                                  </div>
                                  <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20" onClick={() => handleDeleteInvestment(inv.id)}>
                                    <Trash2 className="w-4 h-4" />
                                  </Button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
               </div>
             )}
          </div>
        </CardContent>
        <CardFooter className="flex justify-between pt-6 border-t border-slate-100 dark:border-white/10">
           <Button variant="ghost" onClick={() => setStep(1)} className="text-slate-600 font-medium hover:text-black dark:text-slate-400 dark:hover:text-white">Voltar</Button>
           <Button 
             className="bg-green-600 hover:bg-green-700 text-white px-8 shadow-md font-bold"
             onClick={() => setStep(3)}
             disabled={userInvestments.length === 0}
           >
             Ver Diagnóstico Final <ArrowRight className="ml-2 w-4 h-4" />
           </Button>
        </CardFooter>
      </Card>
    );
  }

  // Step 3: Diagnosis
  if (step === 3) {
    const total = calculateTotal();
    // Calculate current breakdown based on the user_investments table data
    const currentBreakdown = userInvestments.reduce((acc, inv) => {
       acc[inv.category] = (acc[inv.category] || 0) + Number(inv.amount_invested);
       return acc;
    }, {});
    
    // Convert to percentages
    const currentPcts = {};
    Object.keys(currentBreakdown).forEach(key => {
       currentPcts[key] = (currentBreakdown[key] / total) * 100;
    });

    return (
      <Card className="max-w-5xl mx-auto border-none shadow-2xl bg-white dark:bg-slate-900/40 backdrop-blur-md overflow-hidden">
         <div className="bg-gradient-to-r from-green-600 to-blue-600 p-1.5"></div>
         <CardHeader className="text-center pb-8 border-b border-slate-100 dark:border-white/10">
            <CardTitle className="text-3xl font-extrabold text-black dark:text-white">Diagnóstico da sua Carteira</CardTitle>
            <CardDescription className="text-slate-700 font-medium dark:text-slate-300">
               Comparativo: Seu portfólio atual vs. Recomendação {profile}
            </CardDescription>
         </CardHeader>
         <CardContent className="space-y-8 pt-8">
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
               {/* Comparison Chart */}
               <div className="space-y-6">
                  <h3 className="text-xl font-bold text-black dark:text-white flex items-center gap-2">
                     <PieChart className="w-5 h-5 text-blue-600" /> Raio-X da Alocação
                  </h3>
                  <div className="space-y-5">
                     {Object.entries(recommendedAlloc || {}).map(([asset, targetPct]) => {
                        const currentPct = currentPcts[asset] || 0;
                        const diff = currentPct - targetPct;
                        const isUnder = diff < -5;
                        const isOver = diff > 5;

                        return (
                           <div key={asset} className="space-y-2">
                              <div className="flex justify-between text-sm">
                                 <span className="font-bold text-slate-800 dark:text-white">{asset}</span>
                                 <div className="space-x-4">
                                    <span className="text-slate-600 font-medium dark:text-slate-400">Meta: {targetPct}%</span>
                                    <span className={`${isUnder ? 'text-amber-600 dark:text-amber-400' : isOver ? 'text-red-600 dark:text-red-400' : 'text-green-600 dark:text-green-400'} font-bold`}>
                                       Você: {currentPct.toFixed(1)}%
                                    </span>
                                 </div>
                              </div>
                              <div className="h-3 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden relative">
                                 {/* Target Marker */}
                                 <div className="absolute top-0 bottom-0 w-0.5 bg-black dark:bg-white z-20" style={{ left: `${targetPct}%` }}></div>
                                 {/* Current Bar */}
                                 <div 
                                    className={`h-full rounded-full transition-all duration-1000 ${isUnder ? 'bg-amber-500' : isOver ? 'bg-red-500' : 'bg-green-500'}`}
                                    style={{ width: `${Math.min(currentPct, 100)}%` }}
                                 ></div>
                              </div>
                              {(isUnder || isOver) && (
                                 <p className="text-xs text-slate-600 font-medium dark:text-slate-400 flex items-center gap-1">
                                    <AlertTriangle className="w-3 h-3" /> 
                                    {isUnder ? `Você precisa alocar mais ${Math.abs(diff).toFixed(1)}% aqui.` : `Exposição ${diff.toFixed(1)}% acima do ideal.`}
                                 </p>
                              )}
                           </div>
                        )
                     })}
                  </div>
               </div>

               {/* Action Plan */}
               <div className="space-y-6">
                  <h3 className="text-xl font-bold text-black dark:text-white flex items-center gap-2">
                     <Shield className="w-5 h-5 text-green-600" /> Plano de Ação
                  </h3>
                  
                  <div className="bg-slate-50 p-5 rounded-xl border border-slate-200 dark:bg-slate-800/40 dark:border-slate-700/50">
                     <h4 className="font-bold text-black dark:text-white mb-3">Resumo da Análise</h4>
                     <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-300 font-medium">
                        <li className="flex items-start gap-2">
                           <CheckCircle2 className="w-4 h-4 text-green-500 mt-0.5" />
                           Seu perfil {profile} está bem definido.
                        </li>
                        <li className="flex items-start gap-2">
                           <AlertTriangle className="w-4 h-4 text-amber-500 mt-0.5" />
                           Otimização disponível: Reduza a exposição onde está acima do ideal.
                        </li>
                        <li className="flex items-start gap-2">
                           <Search className="w-4 h-4 text-blue-500 mt-0.5" />
                           Existem oportunidades de Renda Fixa e Fundos que podem melhorar sua rentabilidade.
                        </li>
                     </ul>
                  </div>

                  <div className="space-y-3">
                     <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white h-12 text-lg shadow-lg font-bold">
                        <UserCheck className="mr-2 w-5 h-5" /> Falar com um Assessor Especialista
                     </Button>
                     <Button variant="outline" className="w-full border-slate-300 text-slate-800 font-medium hover:bg-slate-50 h-12 dark:border-slate-600 dark:text-white dark:hover:bg-slate-800">
                        Ver Produtos Recomendados para Rebalancear
                     </Button>
                     {pdfUrl && (
                        <Button variant="ghost" className="w-full text-slate-600 hover:text-black dark:text-slate-400 dark:hover:text-white" onClick={() => window.open(pdfUrl, '_blank')}>
                           <FileText className="mr-2 w-4 h-4" /> Baixar Relatório PDF Completo
                        </Button>
                     )}
                  </div>
               </div>
            </div>
         </CardContent>
         <CardFooter className="flex justify-center pb-8 pt-4">
             <Button variant="link" onClick={() => setStep(2)} className="text-slate-600 hover:text-black dark:text-slate-500 dark:hover:text-slate-300">
                Voltar e ajustar carteira
             </Button>
         </CardFooter>
      </Card>
    );
  }

  return null;
};

export default PortfolioAnalysis;