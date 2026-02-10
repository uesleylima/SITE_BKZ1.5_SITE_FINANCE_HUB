import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, RefreshCw, Database, Trash2 } from 'lucide-react';

export default function CopilotDebug() {
  const [discoveries, setDiscoveries] = useState([]);
  const [extractions, setExtractions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchDebugData();
  }, []);

  const fetchDebugData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch Raw Discoveries
      const { data: discData, error: discError } = await supabase
        .from('copilot_discoveries')
        .select('*')
        .order('created_at', { ascending: false });

      if (discError) throw discError;
      setDiscoveries(discData || []);

      // Fetch Raw Extractions
      const { data: extData, error: extError } = await supabase
        .from('copilot_extractions')
        .select('*')
        .order('created_at', { ascending: false });

      if (extError) throw extError;
      setExtractions(extData || []);

    } catch (err) {
      console.error('Debug fetch error:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleClearAll = async () => {
    if (!window.confirm('ATENÇÃO: Isso apagará TODOS os dados do CoPilot (Descobertas e Extrações). Continuar?')) return;
    
    try {
      setLoading(true);
      // Delete extractions first (FK constraint)
      await supabase.from('copilot_extractions').delete().neq('id', '00000000-0000-0000-0000-000000000000');
      // Delete discoveries
      await supabase.from('copilot_discoveries').delete().neq('id', '00000000-0000-0000-0000-000000000000');
      
      await fetchDebugData();
    } catch (err) {
      alert('Erro ao limpar dados: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center bg-slate-900 text-white p-4 rounded-lg">
        <div className="flex items-center gap-2">
            <Database className="w-5 h-5 text-purple-400" />
            <h3 className="font-bold">CoPilot Debug Console</h3>
        </div>
        <div className="flex gap-2">
            <Button variant="destructive" size="sm" onClick={handleClearAll} disabled={loading}>
                <Trash2 className="w-4 h-4 mr-2" /> Limpar DB
            </Button>
            <Button variant="secondary" size="sm" onClick={fetchDebugData} disabled={loading}>
                <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} /> Atualizar
            </Button>
        </div>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative">
          <strong className="font-bold">Erro de Debug: </strong>
          <span className="block sm:inline">{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* DISCOVERIES TABLE RAW */}
        <Card className="border-slate-300 shadow-sm">
            <CardHeader className="pb-2">
                <CardTitle className="text-sm font-mono text-slate-500 uppercase">Tabela: copilot_discoveries ({discoveries.length})</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="bg-slate-100 rounded-md p-2 h-[400px] overflow-auto text-xs font-mono">
                    {discoveries.length === 0 ? (
                        <p className="text-slate-400 text-center py-10">Tabela vazia</p>
                    ) : (
                        discoveries.map((item) => (
                            <div key={item.id} className="mb-4 pb-2 border-b border-slate-300 last:border-0">
                                <div className="flex justify-between font-bold text-slate-700">
                                    <span>{item.ticker || 'SEM_TICKER'}</span>
                                    <span className={`px-1 rounded ${
                                        item.status === 'discovered' ? 'bg-yellow-200 text-yellow-800' :
                                        item.status === 'extracted' ? 'bg-blue-200 text-blue-800' :
                                        item.status === 'published' ? 'bg-green-200 text-green-800' : 'bg-gray-200'
                                    }`}>{item.status}</span>
                                </div>
                                <div className="text-slate-500 mt-1">
                                    ID: {item.id}<br/>
                                    Created: {new Date(item.created_at).toLocaleString()}<br/>
                                    Source: {item.source}<br/>
                                    Title: {item.report_title}
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </CardContent>
        </Card>

        {/* EXTRACTIONS TABLE RAW */}
        <Card className="border-slate-300 shadow-sm">
            <CardHeader className="pb-2">
                <CardTitle className="text-sm font-mono text-slate-500 uppercase">Tabela: copilot_extractions ({extractions.length})</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="bg-slate-100 rounded-md p-2 h-[400px] overflow-auto text-xs font-mono">
                     {extractions.length === 0 ? (
                        <p className="text-slate-400 text-center py-10">Tabela vazia</p>
                    ) : (
                        extractions.map((item) => (
                            <div key={item.id} className="mb-4 pb-2 border-b border-slate-300 last:border-0">
                                <div className="font-bold text-slate-700">
                                    Discovery ID: {item.discovery_id}
                                </div>
                                <div className="text-slate-500 mt-1">
                                    ID: {item.id}<br/>
                                    Created: {new Date(item.created_at).toLocaleString()}<br/>
                                    Data: {JSON.stringify(item.extracted_data).substring(0, 100)}...
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </CardContent>
        </Card>
      </div>
    </div>
  );
}