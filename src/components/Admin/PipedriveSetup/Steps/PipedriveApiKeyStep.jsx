import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { AlertCircle, CheckCircle, ExternalLink, Loader2, Eye, EyeOff, Copy, Check } from 'lucide-react';
import { pipedriveConfigService } from '@/services/pipedriveConfig';
import { testarConexaoPipedrive } from '@/services/testarConexaoPipedrive';
import { validadorApiKey } from '@/services/validadorApiKey';

export default function PipedriveApiKeyStep({ onNext }) {
  const [apiKey, setApiKey] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [validating, setValidating] = useState(false);
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (!apiKey) return;
    navigator.clipboard.writeText(apiKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleValidation = async () => {
    // 1. Validate Format (Basic checks only: length, empty, spaces)
    const validacao = validadorApiKey.validarApiKey(apiKey);
    if (!validacao.valido) {
      setError(validacao.erro);
      return;
    }
    
    setValidating(true);
    setError(null);

    try {
        // 2. Test Connection BEFORE Saving
        // This is the real validation - we attempt to talk to Pipedrive
        const teste = await testarConexaoPipedrive.testarConexao(apiKey);
        
        if (!teste.sucesso) {
            // Handle specific errors for better UX
            if (teste.status === 401 || (teste.erro && teste.erro.includes('401'))) {
                setError('API Key incorreta ou expirada. O Pipedrive recusou a conexão.');
            } else {
                setError(teste.erro || 'Não foi possível conectar ao Pipedrive. Verifique sua chave.');
            }
            setValidating(false);
            return;
        }

        // 3. Save if valid
        await pipedriveConfigService.saveApiKey(apiKey);
        onNext();

    } catch (err) {
        setError(err.message || "Erro desconhecido ao validar API Key.");
    } finally {
        setValidating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h3 className="text-lg font-medium">Conectar Pipedrive</h3>
        <p className="text-sm text-slate-500">
            Insira sua chave de API pessoal para permitir que o sistema se comunique com o Pipedrive.
        </p>
      </div>

      <Card className="bg-slate-50 border-slate-200">
        <CardContent className="pt-6 space-y-4">
            <ol className="list-decimal list-inside text-sm space-y-2 text-slate-700">
                <li>Acesse o Pipedrive e vá em <strong>Ajustes</strong>.</li>
                <li>Clique na aba <strong>Preferências Pessoais</strong> {'>'} <strong>API</strong>.</li>
                <li>Copie o token listado em "Seu token de API pessoal".</li>
                <li>Cole no campo abaixo.</li>
            </ol>
            <a href="https://support.pipedrive.com/en/article/how-can-i-find-my-personal-api-key" target="_blank" rel="noopener noreferrer" className="text-xs text-blue-600 hover:underline inline-flex items-center">
                Ver guia oficial com screenshots <ExternalLink className="w-3 h-3 ml-1"/>
            </a>
        </CardContent>
      </Card>

      <div className="space-y-3">
        <Label htmlFor="apiKey">Pipedrive API Key</Label>
        <div className="relative flex gap-2">
            <div className="relative flex-1">
                <Input 
                    id="apiKey"
                    type={showPassword ? "text" : "password"}
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value.trim())} // Trim automatically removes start/end spaces
                    placeholder="Cole sua API Key aqui..."
                    className="pr-10 font-mono"
                    autoComplete="new-password" 
                />
                <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 focus:outline-none"
                    tabIndex={-1}
                >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
            </div>
            <Button variant="outline" size="icon" onClick={handleCopy} disabled={!apiKey} title="Copiar">
                 {copied ? <Check className="w-4 h-4 text-green-600" /> : <Copy className="w-4 h-4" />}
            </Button>
        </div>
        <p className="text-[10px] text-slate-400">
           A chave será validada testando uma conexão real com o Pipedrive.
        </p>
      </div>

      {error && (
        <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Erro na Validação</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <div className="flex justify-end pt-4">
        <Button onClick={handleValidation} disabled={validating || !apiKey}>
            {validating ? (
                <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Testando Conexão...
                </>
            ) : (
                <>
                    Validar e Continuar
                    <CheckCircle className="ml-2 h-4 w-4" />
                </>
            )}
        </Button>
      </div>
    </div>
  );
}