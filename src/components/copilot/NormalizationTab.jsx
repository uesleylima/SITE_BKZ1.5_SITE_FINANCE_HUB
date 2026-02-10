import React, { useState, useEffect } from 'react';
import { copilotService } from '@/services/copilotService';
import { normalizationService } from '@/services/normalizationService';
import { Loader2, RefreshCw, Wand2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export default function NormalizationTab() {
  const [normalized, setNormalized] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);

      console.log('[NormalizationTab] Loading normalized discoveries...');

      // Get all discoveries with status 'normalized'
      const allDiscoveries = await copilotService.getDiscoveries();
      const normalizedItems = allDiscoveries.filter(d => d.status === 'normalized');

      console.log('[NormalizationTab] Normalized items:', normalizedItems.length);
      setNormalized(normalizedItems);
    } catch (err) {
      console.error('[NormalizationTab] Error:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleNormalize = async (discoveryId) => {
    try {
      console.log('[NormalizationTab] Normalizing:', discoveryId);
      await normalizationService.normalizeDiscovery(discoveryId);
      console.log('[NormalizationTab] Normalization completed');
      await loadData();
    } catch (err) {
      console.error('[NormalizationTab] Error:', err);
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
              3️⃣ ITENS NORMALIZADOS
            </h3>
            <Badge variant="secondary" className="bg-purple-100 text-purple-800 border-purple-200">
              {normalized.length}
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
          {normalized.length === 0 ? (
            <div className="text-center py-12 bg-slate-50 rounded-lg border border-dashed border-slate-200">
                <Wand2 className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                <p className="text-gray-500 font-medium">Nenhum item normalizado encontrado.</p>
                <p className="text-gray-400 text-sm mt-1">Execute a extração para normalizar automaticamente os dados.</p>
            </div>
          ) : (
            normalized.map(discovery => (
              <NormalizationCard
                key={discovery.id}
                discovery={discovery}
                onNormalize={handleNormalize}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
}

function NormalizationCard({ discovery }) {
  // Handle array vs object for extractions
  let extraction = null;
  if (Array.isArray(discovery.copilot_extractions) && discovery.copilot_extractions.length > 0) {
      extraction = discovery.copilot_extractions[0];
  } else if (discovery.copilot_extractions && !Array.isArray(discovery.copilot_extractions)) {
      extraction = discovery.copilot_extractions;
  }

  const normalized = extraction?.normalized_data;
  const bkzScore = extraction?.bkz_score;
  const compatibility = extraction?.compatibility;
  const tags = extraction?.tags || [];

  if (!normalized) {
    return (
      <div className="bg-gray-50 rounded-lg border border-gray-200 p-4">
        <p className="text-gray-600">Dados não normalizados</p>
      </div>
    );
  }

  return (
    <Card className="bg-white border-slate-200 shadow-sm hover:shadow-md transition-shadow">
      <CardContent className="p-5">
        <div className="flex flex-col md:flex-row gap-6">
            {/* Left Column: Core Info & Score */}
            <div className="flex-1 space-y-4 border-r border-slate-100 pr-4">
                <div>
                    <h4 className="font-bold text-lg text-slate-900 flex items-center gap-2">
                        {normalized.ticker} <span className="text-slate-400 font-normal">|</span> {normalized.company_name}
                    </h4>
                    <p className="text-sm text-slate-500 font-medium uppercase tracking-wide mt-1">{normalized.house}</p>
                </div>

                {/* BKZ Score Card */}
                <div className="bg-gradient-to-br from-purple-50 to-white rounded-xl border border-purple-100 p-4 shadow-sm">
                    <div className="flex justify-between items-center mb-1">
                         <span className="text-xs font-bold text-purple-900 uppercase tracking-wider">BKZ Score</span>
                         <Badge className="bg-purple-600 hover:bg-purple-700">{bkzScore}/10</Badge>
                    </div>
                    <div className="w-full bg-purple-100 rounded-full h-2 mb-2">
                        <div className="bg-purple-600 h-2 rounded-full transition-all" style={{ width: `${(bkzScore/10)*100}%` }}></div>
                    </div>
                    <p className="text-xs text-purple-700 font-medium">
                        Compatibilidade: <span className="font-bold">{compatibility?.level || 'N/A'}</span>
                    </p>
                </div>

                <div className="flex flex-wrap gap-2">
                    {tags.map((tag, i) => (
                    <Badge
                        key={i}
                        variant="secondary"
                        className="bg-slate-100 text-slate-600 hover:bg-slate-200 border-slate-200 text-xs"
                    >
                        {tag}
                    </Badge>
                    ))}
                </div>
            </div>

            {/* Right Column: Detailed Data */}
            <div className="flex-[1.5] space-y-4">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-slate-50 p-3 rounded-lg border border-slate-100">
                    <div>
                        <span className="text-xs text-slate-400 uppercase font-bold">Recomendação</span>
                        <div className={`font-bold ${
                             normalized.recommendation === 'Compra' ? 'text-green-600' : 
                             normalized.recommendation === 'Venda' ? 'text-red-600' : 'text-slate-700'
                        }`}>
                            {normalized.recommendation}
                        </div>
                    </div>
                    <div>
                        <span className="text-xs text-slate-400 uppercase font-bold">Preço Alvo</span>
                        <div className="font-medium text-slate-900">R$ {normalized.price_target}</div>
                    </div>
                    <div>
                        <span className="text-xs text-slate-400 uppercase font-bold">Retorno Est.</span>
                        <div className={`font-medium ${normalized.expected_return > 0 ? 'text-green-600' : 'text-slate-900'}`}>
                            {normalized.expected_return}%
                        </div>
                    </div>
                    <div>
                        <span className="text-xs text-slate-400 uppercase font-bold">Risco</span>
                        <div className="font-medium text-slate-900">{normalized.risk}%</div>
                    </div>
                </div>

                <div className="space-y-2">
                    {/* Compatibility Reasons */}
                    {compatibility?.reasons && compatibility.reasons.length > 0 && (
                        <div className="bg-green-50/50 rounded p-3 border border-green-100">
                        <p className="text-xs font-bold text-green-800 uppercase mb-1">Pontos Fortes:</p>
                        <ul className="text-sm text-green-700 space-y-0.5">
                            {compatibility.reasons.map((reason, i) => (
                            <li key={i} className="flex items-center gap-1.5">
                                <span className="w-1 h-1 rounded-full bg-green-500"></span>
                                {reason}
                            </li>
                            ))}
                        </ul>
                        </div>
                    )}

                    {/* Warnings */}
                    {compatibility?.warnings && compatibility.warnings.length > 0 && (
                        <div className="bg-orange-50/50 rounded p-3 border border-orange-100">
                        <p className="text-xs font-bold text-orange-800 uppercase mb-1">Atenção:</p>
                        <ul className="text-sm text-orange-700 space-y-0.5">
                            {compatibility.warnings.map((warning, i) => (
                            <li key={i} className="flex items-center gap-1.5">
                                <span className="w-1 h-1 rounded-full bg-orange-500"></span>
                                {warning}
                            </li>
                            ))}
                        </ul>
                        </div>
                    )}
                </div>
            </div>
        </div>
      </CardContent>
    </Card>
  );
}