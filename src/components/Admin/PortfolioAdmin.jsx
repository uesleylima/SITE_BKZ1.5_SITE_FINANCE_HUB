import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/use-toast';
import { Loader2, Save, Upload, FileText, Plus, Trash2 } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const PortfolioAdmin = () => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  
  const [selectedProfile, setSelectedProfile] = useState('Conservadora');
  const [pdfUrl, setPdfUrl] = useState('');
  const [allocations, setAllocations] = useState([
    { asset: 'Renda Fixa', percentage: 0 }
  ]);

  const profiles = ['Conservadora', 'Moderada', 'Agressiva', 'Internacional'];

  useEffect(() => {
    fetchProfileData(selectedProfile);
  }, [selectedProfile]);

  const fetchProfileData = async (profile) => {
    setFetching(true);
    try {
      const { data, error } = await supabase
        .from('portfolio_recommendations')
        .select('*')
        .eq('profile_type', profile)
        .maybeSingle();

      if (error) throw error;

      if (data) {
        setPdfUrl(data.pdf_url || '');
        // Convert JSON object back to array for form
        const allocArray = Object.entries(data.allocation_data || {}).map(([key, value]) => ({
          asset: key,
          percentage: value
        }));
        if (allocArray.length > 0) setAllocations(allocArray);
        else setAllocations([{ asset: 'Renda Fixa', percentage: 100 }]);
      } else {
        setPdfUrl('');
        setAllocations([{ asset: 'Renda Fixa', percentage: 100 }]);
      }
    } catch (error) {
      console.error(error);
      toast({ variant: 'destructive', title: 'Erro ao carregar dados' });
    } finally {
      setFetching(false);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Simulate PDF parsing (Real parsing requires complex libraries not suitable here)
    toast({
      title: "Analisando PDF...",
      description: "Tentando extrair alocações (Simulação).",
    });

    setLoading(true);
    try {
      // 1. Upload File
      const fileExt = file.name.split('.').pop();
      const fileName = `${selectedProfile.toLowerCase()}_${Date.now()}.${fileExt}`;
      const { error: uploadError } = await supabase.storage
        .from('portfolios')
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('portfolios')
        .getPublicUrl(fileName);

      setPdfUrl(publicUrl);

      // 2. Simulate Parsing delay
      setTimeout(() => {
        toast({
          title: "Upload concluído",
          description: "Por favor, confirme as porcentagens de alocação abaixo.",
          className: "bg-blue-600 text-white"
        });
        setLoading(false);
      }, 1500);

    } catch (error) {
      console.error(error);
      toast({ variant: 'destructive', title: 'Erro no upload' });
      setLoading(false);
    }
  };

  const handleAllocationChange = (index, field, value) => {
    const newAllocations = [...allocations];
    newAllocations[index][field] = value;
    setAllocations(newAllocations);
  };

  const addAllocationRow = () => {
    setAllocations([...allocations, { asset: '', percentage: 0 }]);
  };

  const removeAllocationRow = (index) => {
    setAllocations(allocations.filter((_, i) => i !== index));
  };

  const saveProfile = async () => {
    // Validate percentages sum to 100
    const total = allocations.reduce((sum, item) => sum + Number(item.percentage), 0);
    if (Math.abs(total - 100) > 0.1) {
      toast({ variant: 'destructive', title: 'Erro na alocação', description: `A soma deve ser 100%. Atual: ${total}%` });
      return;
    }

    setLoading(true);
    try {
      // Convert array back to object for JSONB
      const allocationObj = {};
      allocations.forEach(item => {
        if (item.asset) allocationObj[item.asset] = Number(item.percentage);
      });

      const { error } = await supabase
        .from('portfolio_recommendations')
        .upsert({
          profile_type: selectedProfile,
          allocation_data: allocationObj,
          pdf_url: pdfUrl,
          updated_at: new Date()
        }, { onConflict: 'profile_type' });

      if (error) throw error;

      toast({ title: 'Perfil salvo com sucesso!', className: 'bg-green-600 text-white' });

    } catch (error) {
      console.error(error);
      toast({ variant: 'destructive', title: 'Erro ao salvar' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Gerenciar Carteiras Recomendadas</CardTitle>
          <CardDescription>Configure a alocação e o PDF para cada perfil de investidor.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          
          <div className="w-full max-w-xs">
            <Label>Selecione o Perfil</Label>
            <Select value={selectedProfile} onValueChange={setSelectedProfile}>
              <SelectTrigger>
                <SelectValue placeholder="Perfil" />
              </SelectTrigger>
              <SelectContent>
                {profiles.map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>

          {fetching ? (
             <div className="flex justify-center p-8"><Loader2 className="animate-spin" /></div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-in fade-in-50">
              {/* Left Column: Upload */}
              <div className="space-y-4">
                <div className="border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-lg p-6 flex flex-col items-center justify-center text-center">
                  <FileText className="h-10 w-10 text-slate-400 mb-2" />
                  <p className="text-sm text-slate-500 mb-4">
                    {pdfUrl ? 'PDF já enviado. Envie outro para substituir.' : 'Arraste ou clique para enviar PDF'}
                  </p>
                  
                  <div className="relative">
                    <Input 
                      type="file" 
                      accept=".pdf" 
                      onChange={handleFileUpload}
                      className="hidden" 
                      id="pdf-upload"
                      disabled={loading}
                    />
                    <Label 
                      htmlFor="pdf-upload" 
                      className="cursor-pointer bg-slate-900 text-white px-4 py-2 rounded-md flex items-center gap-2 hover:bg-slate-800 transition-colors"
                    >
                      {loading ? <Loader2 className="animate-spin h-4 w-4" /> : <Upload className="h-4 w-4" />}
                      Carregar PDF
                    </Label>
                  </div>
                  {pdfUrl && (
                    <a href={pdfUrl} target="_blank" rel="noreferrer" className="text-xs text-blue-600 mt-2 hover:underline truncate max-w-full">
                      Visualizar PDF Atual
                    </a>
                  )}
                </div>
              </div>

              {/* Right Column: Allocation Data */}
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <Label>Definição de Alocação (%)</Label>
                  <Button variant="ghost" size="sm" onClick={addAllocationRow}>
                    <Plus className="h-4 w-4 mr-1" /> Item
                  </Button>
                </div>
                
                <div className="space-y-2 max-h-[300px] overflow-y-auto pr-2">
                  {allocations.map((item, idx) => (
                    <div key={idx} className="flex gap-2 items-center">
                      <Input 
                        placeholder="Classe (Ex: Ações)" 
                        value={item.asset}
                        onChange={(e) => handleAllocationChange(idx, 'asset', e.target.value)}
                      />
                      <div className="relative w-24">
                        <Input 
                          type="number" 
                          placeholder="%" 
                          value={item.percentage}
                          onChange={(e) => handleAllocationChange(idx, 'percentage', e.target.value)}
                          className="pr-6"
                        />
                        <span className="absolute right-2 top-2.5 text-xs text-slate-500">%</span>
                      </div>
                      <Button variant="ghost" size="icon" onClick={() => removeAllocationRow(idx)} className="text-red-500">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>

                <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center">
                   <div className="text-sm font-medium">
                      Total: <span className={allocations.reduce((a, b) => a + Number(b.percentage), 0) === 100 ? "text-green-600" : "text-red-600"}>
                        {allocations.reduce((a, b) => a + Number(b.percentage), 0)}%
                      </span>
                   </div>
                   <Button onClick={saveProfile} disabled={loading} className="bg-blue-600 hover:bg-blue-700 text-white">
                      {loading ? <Loader2 className="animate-spin h-4 w-4" /> : <Save className="h-4 w-4 mr-2" />}
                      Salvar Perfil
                   </Button>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default PortfolioAdmin;