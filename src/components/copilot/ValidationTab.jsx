import React, { useState, useEffect } from 'react';
import { copilotService } from '@/services/copilotService';
import { validationService } from '@/services/validationService';
import { Loader2, RefreshCw, AlertCircle, CheckCircle, AlertTriangle, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export default function ValidationTab() {
  const [validated, setValidated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);

      console.log('[ValidationTab] Loading validated discoveries...');

      // Get all discoveries with status 'validated'
      const allDiscoveries = await copilotService.getDiscoveries();
      const validatedItems = allDiscoveries.filter(d => d.status === 'validated');

      console.log('[ValidationTab] Validated items:', validatedItems.length);
      setValidated(validatedItems);
    } catch (err) {
      console.error('[ValidationTab] Error:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleValidate = async (discoveryId) => {
    try {
      console.log('[ValidationTab] Validating:', discoveryId);
      await validationService.validateDiscovery(discoveryId);
      console.log('[ValidationTab] Validation completed');
      await loadData();
    } catch (err) {
      console.error('[ValidationTab] Error:', err);
      setError(err.message);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="w-8 h-8 animate-spin text-purple-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
          <p className="font-semibold">Erro:</p>
          <p className="text-sm">{error}</p>
        </div>
      )}

      <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <h3 className="text-lg font-semibold text-gray-900">
              4️⃣ ITENS VALIDADOS
            </h3>
            <Badge variant="secondary" className="bg-blue-100 text-blue-800 border-blue-200">
              {validated.length}
            </Badge>
          </div>
          <Button
            onClick={loadData}
            variant="outline"
            size="sm"
            className="flex items-center gap-1"
          >
            <RefreshCw className="w-3 h-3" />
            Atualizar
          </Button>
        </div>

        <div className="space-y-4">
          {validated.length === 0 ? (
            <div className="text-center py-12 bg-slate-50 rounded-lg border border-dashed border-slate-200">
                <ShieldCheck className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                <p className="text-gray-500 font-medium">Nenhum item validado encontrado.</p>
                <p className="text-gray-400 text-sm mt-1">A validação ocorre automaticamente após a normalização.</p>
            </div>
          ) : (
            validated.map(discovery => (
              <ValidationCard
                key={discovery.id}
                discovery={discovery}
                onValidate={handleValidate}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
}

function ValidationCard({ discovery, onValidate }) {
  // Handle array vs object for extractions
  let extraction = null;
  if (Array.isArray(discovery.copilot_extractions) && discovery.copilot_extractions.length > 0) {
      extraction = discovery.copilot_extractions[0];
  } else if (discovery.copilot_extractions && !Array.isArray(discovery.copilot_extractions)) {
      extraction = discovery.copilot_extractions;
  }

  const validationResult = extraction?.validation_result;

  if (!validationResult) {
    return (
      <div className="bg-gray-50 rounded-lg border border-gray-200 p-4">
        <p className="text-gray-600">Dados não validados</p>
      </div>
    );
  }

  const statusColors = {
    valid: 'green',
    warning: 'yellow',
    invalid: 'red'
  };

  const statusIcons = {
    valid: <CheckCircle className="w-5 h-5 text-green-600" />,
    warning: <AlertTriangle className="w-5 h-5 text-yellow-600" />,
    invalid: <AlertCircle className="w-5 h-5 text-red-600" />
  };

  const statusLabels = {
    valid: 'Válido',
    warning: 'Avisos',
    invalid: 'Inválido'
  };

  const color = statusColors[validationResult.status];
  const icon = statusIcons[validationResult.status];
  const label = statusLabels[validationResult.status];

  return (
    <Card className={`border shadow-sm hover:shadow-md transition-shadow ${
        validationResult.status === 'valid' ? 'border-green-100 bg-green-50/20' :
        validationResult.status === 'warning' ? 'border-yellow-100 bg-yellow-50/20' :
        'border-red-100 bg-red-50/20'
    }`}>
      <CardContent className="p-5">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-4">
          <div>
            <h4 className="font-bold text-lg text-gray-900 flex items-center gap-2">
              {extraction?.ticker} <span className="text-gray-400 font-normal">|</span> {extraction?.company_name}
            </h4>
            <div className="flex items-center gap-2 mt-1">
                <Badge variant="outline" className="text-xs bg-white">
                    {discovery.house}
                </Badge>
                <span className="text-xs text-gray-500">
                    Validado em: {new Date(validationResult.validatedAt).toLocaleString('pt-BR')}
                </span>
            </div>
          </div>
          <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full border ${
               validationResult.status === 'valid' ? 'bg-green-100 border-green-200' :
               validationResult.status === 'warning' ? 'bg-yellow-100 border-yellow-200' :
               'bg-red-100 border-red-200'
          }`}>
            {icon}
            <span className={`text-sm font-bold capitalize text-${color}-800`}>
              {label}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
           {/* Summary Stats */}
            <div className="bg-white p-4 rounded-lg border border-gray-100 shadow-sm flex flex-col justify-center">
                <div className="grid grid-cols-2 gap-4 text-center">
                    <div>
                        <p className="text-xs text-gray-400 uppercase font-bold">Problemas</p>
                        <p className={`text-2xl font-bold ${validationResult.issueCount > 0 ? 'text-red-600' : 'text-gray-300'}`}>
                            {validationResult.issueCount}
                        </p>
                    </div>
                    <div>
                        <p className="text-xs text-gray-400 uppercase font-bold">Avisos</p>
                        <p className={`text-2xl font-bold ${validationResult.warningCount > 0 ? 'text-yellow-600' : 'text-gray-300'}`}>
                            {validationResult.warningCount}
                        </p>
                    </div>
                </div>
            </div>

            {/* Validation Details */}
            <div className="md:col-span-2 space-y-3">
                {/* Issues */}
                {validationResult.issues && validationResult.issues.length > 0 && (
                    <div className="p-3 bg-red-50 rounded border border-red-100">
                    <p className="text-xs font-bold text-red-800 uppercase mb-2 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" /> Problemas Críticos:
                    </p>
                    <ul className="text-sm text-red-700 space-y-1 pl-1">
                        {validationResult.issues.map((issue, i) => (
                        <li key={i} className="flex items-start gap-2">
                            <span className="mt-1.5 w-1 h-1 rounded-full bg-red-500 flex-shrink-0"></span>
                            {issue}
                        </li>
                        ))}
                    </ul>
                    </div>
                )}

                {/* Warnings */}
                {validationResult.warnings && validationResult.warnings.length > 0 && (
                    <div className="p-3 bg-yellow-50 rounded border border-yellow-100">
                    <p className="text-xs font-bold text-yellow-800 uppercase mb-2 flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3" /> Pontos de Atenção:
                    </p>
                    <ul className="text-sm text-yellow-700 space-y-1 pl-1">
                        {validationResult.warnings.map((warning, i) => (
                        <li key={i} className="flex items-start gap-2">
                             <span className="mt-1.5 w-1 h-1 rounded-full bg-yellow-500 flex-shrink-0"></span>
                            {warning}
                        </li>
                        ))}
                    </ul>
                    </div>
                )}

                {/* Suggestions */}
                {validationResult.suggestions && validationResult.suggestions.length > 0 && (
                    <div className="p-3 bg-blue-50 rounded border border-blue-100">
                    <p className="text-xs font-bold text-blue-800 uppercase mb-2 flex items-center gap-1">
                        <ShieldCheck className="w-3 h-3" /> Sugestões de Melhoria:
                    </p>
                    <ul className="text-sm text-blue-700 space-y-1 pl-1">
                        {validationResult.suggestions.map((suggestion, i) => (
                        <li key={i} className="flex items-start gap-2">
                            <span className="mt-1.5 w-1 h-1 rounded-full bg-blue-500 flex-shrink-0"></span>
                            {suggestion}
                        </li>
                        ))}
                    </ul>
                    </div>
                )}
            </div>
        </div>
      </CardContent>
    </Card>
  );
}