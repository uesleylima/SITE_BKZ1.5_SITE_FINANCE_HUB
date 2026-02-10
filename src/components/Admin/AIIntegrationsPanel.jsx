import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { Settings, Key, Zap, CheckCircle, AlertCircle, RefreshCw } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/components/ui/use-toast';
import { API_CONFIG } from '@/config/apiConfig';

export default function AIIntegrationsPanel() {
  const { toast } = useToast();
  const [openaiKey, setOpenaiKey] = useState(API_CONFIG.OPENAI.API_KEY || '');
  const [keyStatus, setKeyStatus] = useState(API_CONFIG.OPENAI.API_KEY ? 'configured' : 'not-configured');
  const [loading, setLoading] = useState(false);
  
  const [integrations, setIntegrations] = useState({
    fabi: { label: 'Fabi (Chat)', enabled: true },
    marketing: { label: 'Fabi CoPilot Marketing', enabled: true },
    opportunities: { label: 'Mapa de Oportunidades AI', enabled: false },
    portfolio: { label: 'Análise de Carteira AI', enabled: false },
    recommendations: { label: 'Recomendações Personalizadas', enabled: false },
  });

  const handleSaveOpenAIKey = async () => {
    setLoading(true);
    try {
      // Validar chave fazendo uma request simples
      const response = await fetch('https://api.openai.com/v1/models', {
        headers: { 'Authorization': `Bearer ${openaiKey}` }
      });

      if (response.ok) {
        // Em um app real, salvaríamos isso em uma tabela segura ou Edge Config
        // Aqui simulamos salvando no LocalStorage ou Config
        toast({ title: "Chave Validada!", description: "A integração com a OpenAI está ativa.", className: "bg-green-600 text-white" });
        setKeyStatus('configured');
      } else {
        toast({ variant: "destructive", title: "Chave Inválida", description: "Verifique suas credenciais." });
        setKeyStatus('error');
      }
    } catch (error) {
      console.error('Erro ao salvar chave:', error);
      setKeyStatus('error');
    } finally {
      setLoading(false);
    }
  };

  const toggleIntegration = (key) => {
      setIntegrations(prev => ({
          ...prev,
          [key]: { ...prev[key], enabled: !prev[key].enabled }
      }));
      toast({ title: "Configuração Atualizada" });
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="text-blue-600" />
            Integrações de Inteligência Artificial
          </CardTitle>
          <CardDescription>Gerencie as chaves de API e ative recursos de IA na plataforma.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
            
            {/* OpenAI Key Section */}
            <div className="bg-slate-50 dark:bg-slate-900/50 p-6 rounded-xl border border-slate-200 dark:border-slate-800">
                <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-2">
                        <div className="p-2 bg-white rounded-lg shadow-sm border"><Key className="w-5 h-5 text-slate-700" /></div>
                        <div>
                            <h3 className="font-bold text-slate-900">Configuração OpenAI</h3>
                            <p className="text-sm text-slate-500">Necessário para todas as funções de IA generativa.</p>
                        </div>
                    </div>
                    <Badge variant={keyStatus === 'configured' ? 'success' : 'destructive'} className={keyStatus === 'configured' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}>
                        {keyStatus === 'configured' ? 'Ativo' : 'Inativo'}
                    </Badge>
                </div>

                <div className="flex gap-4">
                    <Input 
                        type="password" 
                        value={openaiKey} 
                        onChange={e => setOpenaiKey(e.target.value)} 
                        placeholder="sk-..." 
                        className="bg-white"
                    />
                    <Button onClick={handleSaveOpenAIKey} disabled={loading} className="min-w-[120px]">
                        {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : 'Validar'}
                    </Button>
                </div>

                {/* Info about model in use */}
                <div className="mt-4 p-3 bg-blue-100 text-blue-800 rounded-lg text-sm border border-blue-200">
                  <p><strong>ℹ️ Modelo em uso:</strong> GPT-3.5 Turbo</p>
                  <p className="text-xs mt-1">Modelo otimizado para compatibilidade, respostas rápidas e precisas em investimentos.</p>
                </div>
            </div>

            {/* Feature Toggles */}
            <div className="space-y-4">
                <h3 className="font-bold text-lg">Módulos de IA</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {Object.entries(integrations).map(([key, config]) => (
                        <div key={key} className="flex items-center justify-between p-4 border rounded-lg bg-white dark:bg-slate-900 hover:shadow-sm transition-all">
                            <div className="flex items-center gap-3">
                                <div className={`w-2 h-2 rounded-full ${config.enabled ? 'bg-green-500' : 'bg-slate-300'}`} />
                                <span className="font-medium">{config.label}</span>
                            </div>
                            <Switch checked={config.enabled} onCheckedChange={() => toggleIntegration(key)} />
                        </div>
                    ))}
                </div>
            </div>

        </CardContent>
      </Card>
    </div>
  );
}