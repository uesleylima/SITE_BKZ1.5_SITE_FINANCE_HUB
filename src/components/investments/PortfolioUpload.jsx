import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { portfolioService } from '@/services/portfolioService';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/components/ui/use-toast';
import { Loader2, UploadCloud, FileText, CheckCircle2, AlertCircle, Save, ArrowRight } from 'lucide-react';
import { Progress } from '@/components/ui/progress';

const PortfolioUpload = ({ onUploadComplete, initialData }) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  
  // Form State
  const [formData, setFormData] = useState({
    nome_portfolio: 'Minha Carteira Principal',
    data_inicio: new Date().toISOString().split('T')[0],
    objetivo_principal: 'Crescimento de Capital',
    meta_rentabilidade_anual: 12,
    
    // Quick Eval
    eval_rentabilidade_12m: 10,
    eval_expectativa: 'Dentro',
    eval_alinhamento: 'Equilibrada',
    eval_satisfacao: 3,
    eval_preocupacoes: []
  });

  const [file, setFile] = useState(null);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (initialData) {
      setFormData(prev => ({
        ...prev,
        ...initialData,
        ...initialData.avaliacao_rapida // Spread nested jsonb if exists
      }));
    }
  }, [initialData]);

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error on change
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: null }));
    }
  };

  const handleBlur = async () => {
    // Auto-save logic could go here, but for portfolio upload usually better to save on explicit actions
    // or intermediate steps. For now, we keep state local until "Processar".
  };

  const toggleConcern = (concern) => {
    setFormData(prev => {
      const current = prev.eval_preocupacoes || [];
      if (current.includes(concern)) {
        return { ...prev, eval_preocupacoes: current.filter(c => c !== concern) };
      } else {
        return { ...prev, eval_preocupacoes: [...current, concern] };
      }
    });
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.nome_portfolio) newErrors.nome_portfolio = 'Nome é obrigatório';
    if (!formData.objetivo_principal) newErrors.objetivo_principal = 'Objetivo é obrigatório';
    if (!file && !initialData?.arquivo_url) newErrors.file = 'Selecione um arquivo para análise';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleProcess = async () => {
    if (!validateForm()) {
      toast({ title: 'Corrija os erros antes de continuar', variant: 'destructive' });
      return;
    }

    setLoading(true);
    setUploadProgress(10);

    try {
      let fileUrl = initialData?.arquivo_url;
      let parsedData = {};

      // 1. Upload File if new
      if (file) {
        setUploadProgress(30);
        fileUrl = await portfolioService.uploadPortfolioFile(file, user.id);
        setUploadProgress(50);
        
        // 2. Parse File
        parsedData = await portfolioService.parsePortfolioFile(file);
        setUploadProgress(80);
      } else {
          // If no new file, preserve existing parsed data structure (simplified)
          parsedData = { 
              valor_total: initialData?.valor_total,
              rentabilidade_acumulada: initialData?.rentabilidade_acumulada,
              rentabilidade_anualizada: initialData?.rentabilidade_anualizada,
              distribuicao: initialData?.distribuicao
          };
      }

      // 3. Prepare DB Payload
      const dbPayload = {
        nome_portfolio: formData.nome_portfolio,
        data_inicio: formData.data_inicio,
        objetivo_principal: formData.objetivo_principal,
        meta_rentabilidade_anual: formData.meta_rentabilidade_anual,
        arquivo_url: fileUrl,
        arquivo_tipo: file ? file.type : initialData?.arquivo_tipo,
        
        // Parsed Data
        valor_total: parsedData.valor_total,
        rentabilidade_acumulada: parsedData.rentabilidade_acumulada,
        rentabilidade_anualizada: parsedData.rentabilidade_anualizada,
        distribuicao: parsedData.distribuicao,
        
        // Quick Eval as JSONB
        avaliacao_rapida: {
          rentabilidade_12m: formData.eval_rentabilidade_12m,
          expectativa: formData.eval_expectativa,
          alinhamento: formData.eval_alinhamento,
          satisfacao: formData.eval_satisfacao,
          preocupacoes: formData.eval_preocupacoes
        }
      };

      // 4. Save to DB
      const savedPortfolio = await portfolioService.savePortfolio(user.id, dbPayload);
      setUploadProgress(100);

      toast({ 
        title: 'Portfólio processado com sucesso!', 
        description: 'Seus dados foram analisados e salvos.',
        className: 'bg-green-600 text-white'
      });

      if (onUploadComplete) {
        onUploadComplete(savedPortfolio);
      }

    } catch (error) {
      console.error(error);
      toast({ title: 'Erro ao processar portfólio', description: 'Tente novamente.', variant: 'destructive' });
    } finally {
      setLoading(false);
      setUploadProgress(0);
    }
  };

  return (
    <div className="space-y-6 animate-in slide-in-from-bottom-4">
      {/* Card 1: Upload Area */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <UploadCloud className="w-5 h-5 text-blue-600" /> Upload de Dados
          </CardTitle>
          <CardDescription>
            Importe seu extrato (PDF, Excel ou CSV) para análise automática.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div 
            className={`border-2 border-dashed rounded-xl p-8 text-center transition-all ${
              file ? 'border-green-500 bg-green-50 dark:bg-green-900/20' : 'border-slate-300 hover:border-blue-500 dark:border-slate-700'
            }`}
          >
            <input 
              type="file" 
              id="portfolio-file" 
              className="hidden" 
              accept=".pdf,.xlsx,.xls,.csv"
              onChange={(e) => {
                 if (e.target.files?.[0]) setFile(e.target.files[0]);
              }}
            />
            <label htmlFor="portfolio-file" className="cursor-pointer flex flex-col items-center">
              {file ? (
                <>
                   <FileText className="w-12 h-12 text-green-600 mb-2" />
                   <p className="font-bold text-green-700">{file.name}</p>
                   <p className="text-xs text-green-600">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                </>
              ) : (
                <>
                   <UploadCloud className="w-12 h-12 text-slate-400 mb-2" />
                   <p className="font-medium text-slate-700 dark:text-slate-300">Arraste seu arquivo ou clique para selecionar</p>
                   <p className="text-xs text-slate-500 mt-1">PDF, Excel ou CSV (Máx. 10MB)</p>
                </>
              )}
            </label>
          </div>
          {errors.file && <p className="text-sm text-red-500 mt-2 font-medium">{errors.file}</p>}
          {loading && (
             <div className="mt-4 space-y-2">
                <div className="flex justify-between text-xs font-medium text-slate-500">
                   <span>Processando...</span>
                   <span>{uploadProgress}%</span>
                </div>
                <Progress value={uploadProgress} className="h-2" />
             </div>
          )}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Card 2: Identification */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Identificação</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
               <Label>Nome do Portfólio</Label>
               <Input 
                 value={formData.nome_portfolio} 
                 onChange={(e) => handleInputChange('nome_portfolio', e.target.value)}
                 className={errors.nome_portfolio ? 'border-red-500' : ''}
               />
               {errors.nome_portfolio && <p className="text-xs text-red-500">{errors.nome_portfolio}</p>}
            </div>
            
            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                   <Label>Data de Início</Label>
                   <Input 
                     type="date"
                     value={formData.data_inicio} 
                     onChange={(e) => handleInputChange('data_inicio', e.target.value)}
                   />
                </div>
                <div className="space-y-2">
                   <Label>Meta Anual (%)</Label>
                   <Input 
                     type="number"
                     value={formData.meta_rentabilidade_anual} 
                     onChange={(e) => handleInputChange('meta_rentabilidade_anual', e.target.value)}
                   />
                </div>
            </div>

            <div className="space-y-2">
               <Label>Objetivo Principal</Label>
               <Select 
                 value={formData.objetivo_principal} 
                 onValueChange={(val) => handleInputChange('objetivo_principal', val)}
               >
                 <SelectTrigger className={errors.objetivo_principal ? 'border-red-500' : ''}>
                    <SelectValue />
                 </SelectTrigger>
                 <SelectContent>
                    <SelectItem value="Crescimento de Capital">Crescimento de Capital</SelectItem>
                    <SelectItem value="Renda Passiva">Renda Passiva</SelectItem>
                    <SelectItem value="Aposentadoria">Aposentadoria</SelectItem>
                    <SelectItem value="Reserva de Emergência">Reserva de Emergência</SelectItem>
                    <SelectItem value="Outro">Outro</SelectItem>
                 </SelectContent>
               </Select>
               {errors.objetivo_principal && <p className="text-xs text-red-500">{errors.objetivo_principal}</p>}
            </div>
          </CardContent>
        </Card>

        {/* Card 3: Quick Evaluation */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Avaliação Rápida</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
               <Label>Rentabilidade últimos 12 meses (%)</Label>
               <Input 
                 type="number"
                 value={formData.eval_rentabilidade_12m} 
                 onChange={(e) => handleInputChange('eval_rentabilidade_12m', e.target.value)}
               />
            </div>

            <div className="space-y-2">
               <Label>Satisfação Geral (1-5)</Label>
               <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map(star => (
                     <button
                       key={star}
                       type="button"
                       onClick={() => handleInputChange('eval_satisfacao', star)}
                       className={`w-8 h-8 rounded-full flex items-center justify-center border transition-all ${
                         formData.eval_satisfacao >= star 
                           ? 'bg-yellow-400 border-yellow-500 text-white' 
                           : 'bg-slate-50 border-slate-200 text-slate-300'
                       }`}
                     >
                        ★
                     </button>
                  ))}
               </div>
            </div>

            <div className="space-y-2">
               <Label>Principais Preocupações</Label>
               <div className="grid grid-cols-1 gap-2">
                  {['Falta de diversificação', 'Rentabilidade baixa', 'Risco muito alto', 'Custos/Taxas altas'].map(concern => (
                     <div key={concern} className="flex items-center space-x-2">
                        <Checkbox 
                          id={concern} 
                          checked={(formData.eval_preocupacoes || []).includes(concern)}
                          onCheckedChange={() => toggleConcern(concern)}
                        />
                        <label htmlFor={concern} className="text-sm cursor-pointer select-none">{concern}</label>
                     </div>
                  ))}
               </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex justify-end pt-4">
         <Button 
           size="lg" 
           onClick={handleProcess} 
           disabled={loading}
           className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-8"
         >
            {loading ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <Save className="w-5 h-5 mr-2" />}
            {loading ? 'Processando...' : 'Salvar e Analisar Portfólio'}
         </Button>
      </div>
    </div>
  );
};

export default PortfolioUpload;