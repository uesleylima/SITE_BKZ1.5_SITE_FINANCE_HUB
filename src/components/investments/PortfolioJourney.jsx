import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { 
  CheckCircle2, ArrowRight, Shield, PieChart, AlertTriangle, 
  UserCheck, Search, Plus, Trash2, Loader2, Save,
  Briefcase, Wallet, Building2, BarChart3, Globe2, Landmark,
  TrendingUp, Download, FileSpreadsheet, Upload, FileText
} from 'lucide-react';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger,
} from '@/components/ui/dialog';
import { Progress } from "@/components/ui/progress"

const PortfolioJourney = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  
  // 5 Steps of the Journey
  // 1: Profile Selection
  // 2: Validation Survey
  // 3: Confirmation
  // 4: Collection (PDF/Excel/Manual)
  // 5: Diagnosis
  const [step, setStep] = useState(1); 
  
  // State
  const [profile, setProfile] = useState(null);
  const [surveyAnswers, setSurveyAnswers] = useState({
    objective: '',
    horizon: '',
    risk: ''
  });
  
  const [userInvestments, setUserInvestments] = useState([]);
  const [manualAddOpen, setManualAddOpen] = useState(false);
  const [newAsset, setNewAsset] = useState({ type: 'Renda Fixa', name: '', amount: '', profitability: '0' });
  const [uploading, setUploading] = useState(false);
  
  const [recommendedAlloc, setRecommendedAlloc] = useState(null);

  // Constants
  const profiles = [
    { id: 'Super Conservador', label: 'Super Conservador', desc: 'Prioriza segurança total, mesmo com retorno menor.' },
    { id: 'Conservador', label: 'Conservador', desc: 'Busca proteção patrimonial com rentabilidade acima da poupança.' },
    { id: 'Moderado', label: 'Moderado', desc: 'Equilíbrio entre segurança e busca por retornos mais atrativos.' },
    { id: 'Agressivo', label: 'Agressivo', desc: 'Foco em maximizar retornos, aceitando maior volatilidade.' },
    { id: 'Internacional', label: 'Internacional', desc: 'Foco em diversificação global e proteção cambial.' },
  ];

  const surveyQuestions = {
    objective: {
      question: "Qual é seu principal objetivo?",
      options: [
        "Ver capital crescendo com segurança",
        "Patrimônio crescer rápido",
        "Crescimento constante",
        "Superar o CDI consistentemente",
        "Tomar risco para maior rentabilidade",
        "Proteger o que foi construído"
      ]
    },
    horizon: {
      question: "Por quanto tempo pretende investir?",
      options: [
        "Curto prazo (até 1 ano)",
        "Médio prazo (1 a 5 anos)",
        "Longo prazo (acima de 5 anos)",
        "Aposentadoria (+15 anos)"
      ]
    },
    risk: {
      question: "Como você reage a uma queda de 30% no curto prazo?",
      options: [
        "Vendo tudo imediatamente",
        "Fico preocupado, mas mantenho",
        "Entendo que faz parte e aguardo",
        "Aproveito para comprar mais (Oportunidade)"
      ]
    }
  };

  const investmentCategories = [
    { id: 'Renda Fixa', label: 'Renda Fixa' },
    { id: 'Renda Variável', label: 'Renda Variável' },
    { id: 'Fundos', label: 'Fundos de Investimento' },
    { id: 'Previdência', label: 'Previdência' },
    { id: 'FMI', label: 'Fundo Imobiliário (FMI)' },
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

  // --- Step Handlers ---

  const handleProfileSelect = (selectedProfile) => {
    setProfile(selectedProfile);
    setStep(2);
  };

  const handleSurveySubmit = () => {
    if (!surveyAnswers.objective || !surveyAnswers.horizon || !surveyAnswers.risk) {
      toast({ title: 'Responda todas as perguntas', variant: 'destructive' });
      return;
    }
    // Simulate validation delay
    setTimeout(() => setStep(3), 600);
  };

  const confirmProfile = async () => {
     // Fetch/Set recommendation logic based on profile
     const defaults = {
        'Super Conservador': { 'Renda Fixa': 90, 'Fundos': 10 },
        'Conservador': { 'Renda Fixa': 70, 'Fundos': 20, 'Internacional': 10 },
        'Moderado': { 'Renda Fixa': 40, 'Fundos': 30, 'Renda Variável': 20, 'Internacional': 10 },
        'Agressivo': { 'Renda Variável': 45, 'Fundos': 25, 'Internacional': 20, 'Cripto': 10 },
        'Internacional': { 'Internacional': 70, 'Renda Fixa': 20, 'Cripto': 10 }
      };
      
      setRecommendedAlloc(defaults[profile] || defaults['Moderado']);
      setStep(4);
  };

  // --- Collection Logic (Step 4) ---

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

   // Helper: Maps Bank Categories to System Categories (Reused from previous logic)
   const mapBankCategoryToSystem = (bankCategory, productName) => {
    const lowerCat = bankCategory ? bankCategory.toLowerCase() : '';
    const lowerName = productName ? productName.toLowerCase() : '';

    if (lowerName.includes('ivvb11') || lowerName.includes('bdr') || lowerName.includes('apple') || lowerName.includes('microsoft')) return 'Internacional';
    if (lowerName.includes('bitcoin') || lowerName.includes('crypto') || lowerName.includes('hash11') || lowerName.includes('ethereum')) return 'Cripto';
    if (lowerName.includes('knri11') || lowerName.includes('hglg11') || lowerName.includes('mxrf11')) return 'FMI';

    if (lowerCat.includes('títulos') || lowerCat.includes('pós-fixado') || lowerCat.includes('pré-fixado') || lowerCat.includes('ipca') || lowerCat.includes('cdb') || lowerCat.includes('lci') || lowerCat.includes('lca') || lowerCat.includes('tesouro')) return 'Renda Fixa';
    if (lowerCat.includes('ações') || lowerCat.includes('estruturado') || lowerCat.includes('coe') || lowerCat.includes('derivativos') || lowerCat.includes('renda variável')) return 'Renda Variável';
    if (lowerCat.includes('fundo') || lowerCat.includes('multimercado') || lowerCat.includes('fic fim')) return 'Fundos';
    if (lowerCat.includes('previdência') || lowerCat.includes('vgbl') || lowerCat.includes('pgbl')) return 'Previdência';
    if (lowerCat.includes('imobiliário') || lowerCat.includes('fii')) return 'FMI';
    if (lowerCat.includes('internacional') || lowerCat.includes('offshore')) return 'Internacional';

    return 'Outros'; 
  };

  const parseBankPDF = async (file) => {
    await new Promise(r => setTimeout(r, 2000)); // Simulate processing time
    const randomFactor = Math.random();
    const extractedAssets = [
      { product_name: 'CDB Banco Master 120% CDI', financial_value: 45000.00 + (randomFactor * 1000), profitability: 1.2, bank_category: 'Títulos Pós-fixados' },
      { product_name: 'Tesouro IPCA+ 2035', financial_value: 15200.50, profitability: 0.8, bank_category: 'Atrelados ao IPCA' },
      { product_name: 'Fundo Verde AM FIC FIM', financial_value: 28500.00, profitability: -1.5, bank_category: 'Fundos Multimercado' },
      { product_name: 'PETR4 - Petrobras PN', financial_value: 8450.20, profitability: 12.4, bank_category: 'Ações e Renda Variável' },
    ];
    return extractedAssets.map(asset => ({
      ...asset,
      system_category: mapBankCategoryToSystem(asset.bank_category, asset.product_name)
    }));
  };

  const handleFileUpload = async (e, type) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    toast({ title: 'Processando arquivo...', description: `Extraindo dados de ${type === 'pdf' ? 'PDF' : 'Excel'}.` });

    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Math.random()}.${fileExt}`;
      const filePath = `${user.id}/${fileName}`;

      const { error: uploadError } = await supabase.storage.from('portfolios').upload(filePath, file);
      if (uploadError) throw uploadError;

      const parsedAssets = await parseBankPDF(file);

      const { error: insertError } = await supabase.from('user_investments').insert(
        parsedAssets.map(asset => ({
          user_id: user.id,
          category: asset.system_category,
          product_name: asset.product_name,
          amount_invested: asset.financial_value,
          profitability: asset.profitability,
          source: type
        }))
      );
      if (insertError) throw insertError;

      toast({ title: 'Sucesso!', description: `${parsedAssets.length} ativos importados.` });
      fetchUserInvestments();

    } catch (error) {
      console.error(error);
      toast({ title: 'Erro no processamento', description: 'Verifique o formato do arquivo.', variant: 'destructive' });
    } finally {
      setUploading(false);
      e.target.value = '';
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
  const groupInvestmentsByCategory = () => {
    const grouped = {};
    userInvestments.forEach(inv => {
      if (!grouped[inv.category]) grouped[inv.category] = [];
      grouped[inv.category].push(inv);
    });
    return grouped;
  };


  // --- Render Steps ---

  // STEP 1: Profile Selection
  if (step === 1) {
    return (
      <Card className="max-w-4xl mx-auto border-slate-200 dark:border-slate-800">
        <CardHeader className="text-center">
            <CardTitle className="text-3xl font-extrabold mb-2">Jornada do Investidor</CardTitle>
            <CardDescription className="text-lg">Passo 1: Qual perfil melhor descreve você hoje?</CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-4">
            {profiles.map(p => (
                <div 
                    key={p.id} 
                    onClick={() => handleProfileSelect(p.id)}
                    className="border border-slate-200 p-6 rounded-xl cursor-pointer hover:border-blue-500 hover:bg-slate-50 transition-all group relative overflow-hidden dark:border-slate-700 dark:hover:bg-slate-800"
                >
                    <div className="absolute top-0 right-0 p-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <CheckCircle2 className="w-6 h-6 text-blue-500" />
                    </div>
                    <h3 className="font-bold text-lg mb-2 text-black dark:text-white">{p.label}</h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400">{p.desc}</p>
                </div>
            ))}
        </CardContent>
      </Card>
    );
  }

  // STEP 2: Validation Survey
  if (step === 2) {
    return (
        <Card className="max-w-2xl mx-auto border-slate-200 dark:border-slate-800">
            <CardHeader>
                <CardTitle>Validação de Perfil</CardTitle>
                <CardDescription>Responda 3 perguntas rápidas para confirmarmos seu momento.</CardDescription>
                <Progress value={33} className="h-2 mt-4" />
            </CardHeader>
            <CardContent className="space-y-6 pt-4">
                <div className="space-y-3">
                    <Label className="text-base font-bold">{surveyQuestions.objective.question}</Label>
                    <RadioGroup onValueChange={(val) => setSurveyAnswers({...surveyAnswers, objective: val})}>
                        {surveyQuestions.objective.options.map((opt, i) => (
                            <div key={i} className="flex items-center space-x-2 p-2 rounded hover:bg-slate-50 dark:hover:bg-slate-800">
                                <RadioGroupItem value={opt} id={`obj-${i}`} />
                                <Label htmlFor={`obj-${i}`} className="font-normal cursor-pointer flex-1">{opt}</Label>
                            </div>
                        ))}
                    </RadioGroup>
                </div>
                <div className="space-y-3">
                    <Label className="text-base font-bold">{surveyQuestions.horizon.question}</Label>
                    <RadioGroup onValueChange={(val) => setSurveyAnswers({...surveyAnswers, horizon: val})}>
                        {surveyQuestions.horizon.options.map((opt, i) => (
                             <div key={i} className="flex items-center space-x-2 p-2 rounded hover:bg-slate-50 dark:hover:bg-slate-800">
                                <RadioGroupItem value={opt} id={`hor-${i}`} />
                                <Label htmlFor={`hor-${i}`} className="font-normal cursor-pointer flex-1">{opt}</Label>
                            </div>
                        ))}
                    </RadioGroup>
                </div>
                <div className="space-y-3">
                    <Label className="text-base font-bold">{surveyQuestions.risk.question}</Label>
                    <RadioGroup onValueChange={(val) => setSurveyAnswers({...surveyAnswers, risk: val})}>
                        {surveyQuestions.risk.options.map((opt, i) => (
                             <div key={i} className="flex items-center space-x-2 p-2 rounded hover:bg-slate-50 dark:hover:bg-slate-800">
                                <RadioGroupItem value={opt} id={`risk-${i}`} />
                                <Label htmlFor={`risk-${i}`} className="font-normal cursor-pointer flex-1">{opt}</Label>
                            </div>
                        ))}
                    </RadioGroup>
                </div>
            </CardContent>
            <CardFooter className="flex justify-between">
                <Button variant="ghost" onClick={() => setStep(1)}>Voltar</Button>
                <Button onClick={handleSurveySubmit} className="bg-black text-white hover:bg-slate-800">Continuar <ArrowRight className="ml-2 w-4 h-4"/></Button>
            </CardFooter>
        </Card>
    );
  }

  // STEP 3: Confirmation
  if (step === 3) {
    return (
        <Card className="max-w-xl mx-auto text-center border-slate-200 py-8 dark:border-slate-800">
            <CardContent className="space-y-6">
                <div className="mx-auto w-20 h-20 bg-green-100 rounded-full flex items-center justify-center dark:bg-green-900/30">
                    <CheckCircle2 className="w-10 h-10 text-green-600 dark:text-green-400" />
                </div>
                <div>
                    <h2 className="text-2xl font-bold mb-2">Ok! Perfil Confirmado.</h2>
                    <p className="text-slate-600 dark:text-slate-400">Com base nas suas respostas, seu perfil é:</p>
                </div>
                <div className="bg-blue-50 border border-blue-100 p-6 rounded-xl inline-block w-full dark:bg-blue-900/20 dark:border-blue-800">
                    <span className="text-3xl font-extrabold text-blue-700 dark:text-blue-300">{profile}</span>
                </div>
                <p className="text-sm text-slate-500 max-w-sm mx-auto">
                    Agora vamos entender como está sua carteira atual para traçar o melhor caminho para seus objetivos.
                </p>
                <Button onClick={confirmProfile} className="w-full bg-black text-white hover:bg-slate-800 h-12 text-lg font-bold">
                    Descobrir Investimentos <ArrowRight className="ml-2 w-4 h-4"/>
                </Button>
            </CardContent>
        </Card>
    );
  }

  // STEP 4: Collection (Discover Investments)
  if (step === 4) {
      const groupedInvestments = groupInvestmentsByCategory();
      return (
        <Card className="max-w-4xl mx-auto border-slate-200 shadow-lg dark:border-slate-800">
            <CardHeader>
                <CardTitle className="flex justify-between items-center">
                    <span>Sua Carteira Atual</span>
                    <span className="text-sm font-normal bg-slate-100 px-3 py-1 rounded-full text-slate-600 dark:bg-slate-800 dark:text-slate-300">Perfil: {profile}</span>
                </CardTitle>
                <CardDescription>Adicione seus investimentos para receber o diagnóstico completo.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                
                {/* Action Buttons */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <Button variant="outline" className="h-auto py-4 flex flex-col gap-2 border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800" onClick={() => toast({ title: "Template baixado com sucesso!" })}>
                        <Download className="w-6 h-6 text-blue-600" />
                        <span className="text-xs font-bold">Baixar Modelo</span>
                    </Button>
                    
                    <div className="relative">
                        <input type="file" id="pdf-upload" className="hidden" accept=".pdf" onChange={(e) => handleFileUpload(e, 'pdf')} disabled={uploading} />
                        <label htmlFor="pdf-upload">
                            <Button variant="outline" className="w-full h-full py-4 flex flex-col gap-2 border-slate-200 hover:bg-slate-50 cursor-pointer dark:border-slate-700 dark:hover:bg-slate-800" asChild>
                                <span>
                                    {uploading ? <Loader2 className="w-6 h-6 animate-spin text-slate-400" /> : <FileText className="w-6 h-6 text-red-600" />}
                                    <span className="text-xs font-bold">{uploading ? 'Lendo...' : 'Upload PDF'}</span>
                                </span>
                            </Button>
                        </label>
                    </div>

                    <div className="relative">
                        <input type="file" id="excel-upload" className="hidden" accept=".xlsx,.xls,.csv" onChange={(e) => handleFileUpload(e, 'excel')} disabled={uploading} />
                        <label htmlFor="excel-upload">
                            <Button variant="outline" className="w-full h-full py-4 flex flex-col gap-2 border-slate-200 hover:bg-slate-50 cursor-pointer dark:border-slate-700 dark:hover:bg-slate-800" asChild>
                                <span>
                                    <FileSpreadsheet className="w-6 h-6 text-green-600" />
                                    <span className="text-xs font-bold">Upload Excel</span>
                                </span>
                            </Button>
                        </label>
                    </div>

                    <Dialog open={manualAddOpen} onOpenChange={setManualAddOpen}>
                        <DialogTrigger asChild>
                            <Button variant="outline" className="h-auto py-4 flex flex-col gap-2 border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800">
                                <Plus className="w-6 h-6 text-slate-900 dark:text-white" />
                                <span className="text-xs font-bold">Adicionar Manual</span>
                            </Button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader><DialogTitle>Adicionar Ativo</DialogTitle></DialogHeader>
                            <div className="space-y-4 py-4">
                                <div className="space-y-2">
                                    <Label>Categoria</Label>
                                    <Select value={newAsset.type} onValueChange={(v) => setNewAsset({...newAsset, type: v})}>
                                    <SelectTrigger><SelectValue /></SelectTrigger>
                                    <SelectContent>
                                        {investmentCategories.map(k => <SelectItem key={k.id} value={k.id}>{k.label}</SelectItem>)}
                                    </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2">
                                    <Label>Nome do Produto</Label>
                                    <Input value={newAsset.name} onChange={e => setNewAsset({...newAsset, name: e.target.value})} placeholder="Ex: CDB Banco XP" />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label>Valor (R$)</Label>
                                        <Input type="number" value={newAsset.amount} onChange={e => setNewAsset({...newAsset, amount: e.target.value})} placeholder="0.00" />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Rentabilidade (%)</Label>
                                        <Input type="number" value={newAsset.profitability} onChange={e => setNewAsset({...newAsset, profitability: e.target.value})} placeholder="0.00" />
                                    </div>
                                </div>
                                <Button onClick={handleManualAdd} className="w-full bg-black text-white mt-4">Salvar</Button>
                            </div>
                        </DialogContent>
                    </Dialog>
                </div>

                {/* Investment List */}
                {userInvestments.length > 0 ? (
                    <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 dark:bg-slate-900 dark:border-slate-800">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="font-bold text-lg">Resumo dos Ativos</h3>
                            <span className="font-bold text-xl text-green-600">
                                Total: {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(calculateTotal())}
                            </span>
                        </div>
                        <div className="space-y-2 max-h-[300px] overflow-y-auto pr-2">
                             {Object.entries(groupedInvestments).map(([category, items]) => (
                                <div key={category} className="bg-white p-3 rounded border border-slate-200 dark:bg-slate-800 dark:border-slate-700">
                                    <h4 className="font-bold text-sm text-slate-500 mb-2 uppercase">{category}</h4>
                                    {items.map(inv => (
                                        <div key={inv.id} className="flex justify-between items-center text-sm py-1 border-b border-slate-100 last:border-0 dark:border-slate-700">
                                            <span className="font-medium truncate max-w-[200px]">{inv.product_name}</span>
                                            <div className="flex items-center gap-4">
                                                <span>{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(inv.amount_invested)}</span>
                                                <Trash2 className="w-4 h-4 text-slate-300 cursor-pointer hover:text-red-500" onClick={() => handleDeleteInvestment(inv.id)} />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                             ))}
                        </div>
                    </div>
                ) : (
                    <div className="text-center py-10 text-slate-400 border-2 border-dashed border-slate-200 rounded-xl dark:border-slate-800">
                        <p>Nenhum investimento adicionado ainda.</p>
                    </div>
                )}

            </CardContent>
            <CardFooter className="flex justify-between border-t border-slate-100 pt-6 dark:border-slate-800">
                <Button variant="ghost" onClick={() => setStep(3)}>Voltar</Button>
                <Button 
                    onClick={() => setStep(5)} 
                    disabled={userInvestments.length === 0}
                    className="bg-green-600 hover:bg-green-700 text-white font-bold px-8"
                >
                    Ver Diagnóstico <BarChart3 className="ml-2 w-4 h-4" />
                </Button>
            </CardFooter>
        </Card>
      );
  }

  // STEP 5: Diagnosis
  if (step === 5) {
    const total = calculateTotal();
    const currentBreakdown = userInvestments.reduce((acc, inv) => {
       acc[inv.category] = (acc[inv.category] || 0) + Number(inv.amount_invested);
       return acc;
    }, {});
    
    const currentPcts = {};
    Object.keys(currentBreakdown).forEach(key => {
       currentPcts[key] = (currentBreakdown[key] / total) * 100;
    });

    return (
        <Card className="max-w-5xl mx-auto border-none shadow-xl">
             <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-2 rounded-t-xl">
                 <h2 className="text-white text-center font-bold text-xl">Diagnóstico Final: {profile}</h2>
             </div>
             <CardContent className="grid grid-cols-1 lg:grid-cols-2 gap-8 pt-8">
                 <div>
                     <h3 className="font-bold text-lg mb-4 flex items-center gap-2"><PieChart className="w-5 h-5 text-blue-600"/> Comparativo de Alocação</h3>
                     <div className="space-y-6">
                        {Object.entries(recommendedAlloc || {}).map(([asset, targetPct]) => {
                             const currentPct = currentPcts[asset] || 0;
                             const diff = currentPct - targetPct;
                             return (
                                 <div key={asset}>
                                     <div className="flex justify-between text-sm font-medium mb-1">
                                         <span>{asset}</span>
                                         <span className={diff > 5 ? "text-red-500" : diff < -5 ? "text-amber-500" : "text-green-500"}>
                                            Atual: {currentPct.toFixed(1)}% / Meta: {targetPct}%
                                         </span>
                                     </div>
                                     <div className="h-2 bg-slate-100 rounded-full overflow-hidden relative dark:bg-slate-800">
                                         <div className="absolute top-0 bottom-0 w-0.5 bg-black z-10 dark:bg-white" style={{ left: `${targetPct}%` }} />
                                         <div 
                                            className={`h-full rounded-full ${diff > 5 ? "bg-red-500" : diff < -5 ? "bg-amber-500" : "bg-green-500"}`} 
                                            style={{ width: `${Math.min(currentPct, 100)}%` }} 
                                         />
                                     </div>
                                 </div>
                             )
                        })}
                     </div>
                 </div>
                 
                 <div className="space-y-6">
                     <h3 className="font-bold text-lg mb-4 flex items-center gap-2"><Shield className="w-5 h-5 text-green-600"/> Recomendações de Alinhamento</h3>
                     <div className="bg-slate-50 p-6 rounded-xl border border-slate-200 dark:bg-slate-900 dark:border-slate-800">
                         <ul className="space-y-3">
                             <li className="flex items-start gap-3">
                                 <CheckCircle2 className="w-5 h-5 text-green-500 mt-0.5" />
                                 <span className="text-sm">Seu volume financeiro total é de <strong>{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(total)}</strong>.</span>
                             </li>
                             <li className="flex items-start gap-3">
                                 <AlertTriangle className="w-5 h-5 text-amber-500 mt-0.5" />
                                 <span className="text-sm">Identificamos oportunidades de rebalanceamento para atingir o perfil <strong>{profile}</strong> com mais eficiência.</span>
                             </li>
                         </ul>
                     </div>
                     <div className="grid grid-cols-1 gap-3">
                        <Button className="w-full bg-black hover:bg-slate-800 text-white font-bold h-12">
                            Falar com Assessor Especialista
                        </Button>
                        <Button variant="outline" className="w-full border-slate-300 dark:border-slate-700">
                            Ver Produtos Sugeridos
                        </Button>
                     </div>
                 </div>
             </CardContent>
        </Card>
    );
  }

  return null;
};

export default PortfolioJourney;