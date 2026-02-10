import React, { useState, useEffect, useImperativeHandle, forwardRef } from 'react';
import { copilotService } from '@/services/copilotService';
import { normalizationService } from '@/services/normalizationService';
import { validationService } from '@/services/validationService';
import DiscoveryCard from './DiscoveryCard';
import { Loader2, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';

const PipelineView = forwardRef(function PipelineView(props, ref) {
  const [data, setData] = useState({ discovered: [], extracted: [], normalized: [], validated: [], published: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Expose refresh method
  useImperativeHandle(ref, () => ({
    refreshData: loadData
  }));

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      console.log('[PipelineView] Refreshing data...');
      const allItems = await copilotService.getDiscoveries();
      
      const discovered = allItems.filter(i => i.status === 'discovered' || i.status === 'pending');
      const extracted = allItems.filter(i => i.status === 'extracted');
      const normalized = allItems.filter(i => i.status === 'normalized');
      const validated = allItems.filter(i => i.status === 'validated');
      const published = allItems.filter(i => i.status === 'published');
      
      console.log(`[PipelineView] Stats: Discovered(${discovered.length}), Extracted(${extracted.length}), Normalized(${normalized.length}), Validated(${validated.length}), Published(${published.length})`);
      setData({ discovered, extracted, normalized, validated, published });
    } catch (err) {
      console.error('[PipelineView] Load error:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleExtract = async (id) => {
    // Action is handled in card component, we just refresh here
    console.log('[PipelineView] Refreshing after extraction:', id);
    await loadData();
  };

  const handlePublish = async (id) => {
    // Action is handled in card component, we just refresh here
    console.log('[PipelineView] Refreshing after publish:', id);
    await loadData();
  };

  const handleDelete = async (id) => {
    await copilotService.deleteDiscovery(id);
    await loadData();
  };

  const isEmpty = !data.discovered.length && !data.extracted.length && !data.normalized.length && !data.validated.length && !data.published.length;

  if (loading && isEmpty) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-slate-400">
        <Loader2 className="w-10 h-10 animate-spin mb-4 text-purple-600" />
        <p>Carregando pipeline...</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
       <div className="flex justify-end">
           <Button type="button" variant="ghost" size="sm" onClick={loadData} disabled={loading}>
               <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} /> 
               Atualizar Pipeline
           </Button>
       </div>

       {error && (
           <div className="bg-red-50 text-red-600 p-4 rounded-lg border border-red-200 mb-4 text-sm font-medium">
               ⚠️ Erro ao carregar dados: {error}
           </div>
       )}

       {/* 5-Column Grid Layout */}
       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
          
          {/* COLUMN 1: DISCOVERED */}
          <div className="flex flex-col bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-slate-200 dark:border-slate-800 h-[calc(100vh-340px)] min-h-[500px]">
              <div className="p-3 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-t-xl sticky top-0 z-10 shadow-sm">
                  <div className="flex justify-between items-center">
                      <h3 className="font-bold text-slate-800 dark:text-slate-100 uppercase tracking-tight text-xs flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-yellow-500"></span>
                          1. Descobertos
                      </h3>
                      <span className="bg-yellow-100 text-yellow-800 text-xs font-bold px-2 py-0.5 rounded-full border border-yellow-200">
                          {data.discovered.length}
                      </span>
                  </div>
              </div>
              <div className="p-2 overflow-y-auto space-y-2 flex-1 scrollbar-thin scrollbar-thumb-slate-200">
                  {data.discovered.map(item => (
                      <DiscoveryCard 
                         key={item.id} 
                         discovery={item} 
                         onExtract={async (id) => {
                           await copilotService.runExtraction(id);
                           handleExtract(id);
                         }}
                         onDelete={handleDelete}
                      />
                  ))}
              </div>
          </div>

          {/* COLUMN 2: EXTRACTED */}
          <div className="flex flex-col bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-slate-200 dark:border-slate-800 h-[calc(100vh-340px)] min-h-[500px]">
              <div className="p-3 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-t-xl sticky top-0 z-10 shadow-sm">
                  <div className="flex justify-between items-center">
                      <h3 className="font-bold text-slate-800 dark:text-slate-100 uppercase tracking-tight text-xs flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-blue-500"></span>
                          2. Extraídos
                      </h3>
                      <span className="bg-blue-100 text-blue-800 text-xs font-bold px-2 py-0.5 rounded-full border border-blue-200">
                          {data.extracted.length}
                      </span>
                  </div>
              </div>
              <div className="p-2 overflow-y-auto space-y-2 flex-1 scrollbar-thin scrollbar-thumb-slate-200">
                  {data.extracted.map(item => (
                      <DiscoveryCard 
                         key={item.id} 
                         discovery={item} 
                         onPublish={async (id) => {
                           await copilotService.publishDiscovery(id);
                           handlePublish(id);
                         }}
                         onDelete={handleDelete}
                      />
                  ))}
              </div>
          </div>

          {/* COLUMN 3: NORMALIZED */}
          <div className="flex flex-col bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-slate-200 dark:border-slate-800 h-[calc(100vh-340px)] min-h-[500px]">
              <div className="p-3 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-t-xl sticky top-0 z-10 shadow-sm">
                  <div className="flex justify-between items-center">
                      <h3 className="font-bold text-slate-800 dark:text-slate-100 uppercase tracking-tight text-xs flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-purple-500"></span>
                          3. Normalizados
                      </h3>
                      <span className="bg-purple-100 text-purple-800 text-xs font-bold px-2 py-0.5 rounded-full border border-purple-200">
                          {data.normalized.length}
                      </span>
                  </div>
              </div>
              <div className="p-2 overflow-y-auto space-y-2 flex-1 scrollbar-thin scrollbar-thumb-slate-200">
                  {data.normalized.map(item => (
                      <DiscoveryCard 
                         key={item.id} 
                         discovery={item} 
                         onPublish={async (id) => {
                           await copilotService.publishDiscovery(id);
                           handlePublish(id);
                         }}
                         onDelete={handleDelete}
                      />
                  ))}
              </div>
          </div>

          {/* COLUMN 4: VALIDATED (NEW) */}
          <div className="flex flex-col bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-slate-200 dark:border-slate-800 h-[calc(100vh-340px)] min-h-[500px]">
              <div className="p-3 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-t-xl sticky top-0 z-10 shadow-sm">
                  <div className="flex justify-between items-center">
                      <h3 className="font-bold text-slate-800 dark:text-slate-100 uppercase tracking-tight text-xs flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
                          4. Validados
                      </h3>
                      <span className="bg-indigo-100 text-indigo-800 text-xs font-bold px-2 py-0.5 rounded-full border border-indigo-200">
                          {data.validated.length}
                      </span>
                  </div>
              </div>
              <div className="p-2 overflow-y-auto space-y-2 flex-1 scrollbar-thin scrollbar-thumb-slate-200">
                  {data.validated.map(item => (
                      <DiscoveryCard 
                         key={item.id} 
                         discovery={item} 
                         onPublish={async (id) => {
                           await copilotService.publishDiscovery(id);
                           handlePublish(id);
                         }}
                         onDelete={handleDelete}
                      />
                  ))}
              </div>
          </div>

          {/* COLUMN 5: PUBLISHED */}
          <div className="flex flex-col bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-slate-200 dark:border-slate-800 h-[calc(100vh-340px)] min-h-[500px]">
              <div className="p-3 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-t-xl sticky top-0 z-10 shadow-sm">
                  <div className="flex justify-between items-center">
                      <h3 className="font-bold text-slate-800 dark:text-slate-100 uppercase tracking-tight text-xs flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-green-500"></span>
                          5. Publicados
                      </h3>
                      <span className="bg-green-100 text-green-800 text-xs font-bold px-2 py-0.5 rounded-full border border-green-200">
                          {data.published.length}
                      </span>
                  </div>
              </div>
              <div className="p-2 overflow-y-auto space-y-2 flex-1 scrollbar-thin scrollbar-thumb-slate-200">
                  {data.published.map(item => (
                      <DiscoveryCard 
                         key={item.id} 
                         discovery={item} 
                         onDelete={handleDelete}
                      />
                  ))}
              </div>
          </div>

       </div>
    </div>
  );
});

export default PipelineView;