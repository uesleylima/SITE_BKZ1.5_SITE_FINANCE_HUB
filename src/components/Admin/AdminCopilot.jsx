import React, { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Loader2, Bot, Play, Info } from 'lucide-react';
import { copilotService } from '@/services/copilotService';
import PipelineView from '@/components/copilot/PipelineView';
import StatusTab from '@/components/copilot/StatusTab';
import CopilotDebug from '@/components/copilot/CopilotDebug';
import NormalizationTab from '@/components/copilot/NormalizationTab';
import ValidationTab from '@/components/copilot/ValidationTab'; // NEW IMPORT
import { useToast } from '@/components/ui/use-toast';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';

export default function AdminCopilot() {
  const [activeTab, setActiveTab] = useState('pipeline');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const pipelineRef = useRef(null);
  const { toast } = useToast();

  const handleRunDiscovery = async () => {
    try {
      setLoading(true);
      setError(null);
      console.log('Starting discovery...');
      
      const result = await copilotService.runDiscovery();
      console.log('Discovery completed:', result);
      
      // Show success toast
      toast({
        title: 'Descoberta Iniciada',
        description: 'O processo de descoberta (Fase 1) foi concluído. Verifique o Pipeline.',
        className: 'bg-green-50 border-green-200'
      });

      // Refresh pipeline view WITHOUT reloading page
      if (pipelineRef.current?.refreshData) {
        await pipelineRef.current.refreshData();
      }

      // Automatically switch to pipeline tab if not already there
      if (activeTab !== 'pipeline') {
        setActiveTab('pipeline');
      }

    } catch (err) {
      console.error('Discovery error:', err);
      setError(err.message);
      toast({
        title: 'Erro na Descoberta',
        description: err.message,
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* HEADER & CONTROLS */}
      <Card className="border-l-4 border-l-purple-600 bg-gradient-to-r from-purple-50 to-white dark:from-slate-900 dark:to-slate-950 shadow-sm">
         <CardHeader className="pb-2">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <CardTitle className="flex items-center gap-2 text-purple-700 dark:text-purple-400 text-xl">
                    <Bot className="w-6 h-6" />
                    CoPilot - Motor de Descoberta AI
                    </CardTitle>
                    <CardDescription className="mt-1">
                    Monitore fontes e casas de análise, extraia dados e publique oportunidades.
                    </CardDescription>
                </div>
                
                <Button 
                    type="button"
                    onClick={handleRunDiscovery} 
                    disabled={loading}
                    className="bg-purple-600 hover:bg-purple-700 text-white shadow-md transition-all hover:scale-105"
                    size="lg"
                >
                    {loading ? (
                        <>
                            <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                            Executando Fase 1...
                        </>
                    ) : (
                        <>
                            <Play className="w-5 h-5 mr-2" />
                            Executar Descoberta (Fase 1)
                        </>
                    )}
                </Button>
            </div>
         </CardHeader>
         <CardContent>
            {error && (
                <div className="mt-2 p-3 bg-red-100 border border-red-200 rounded text-red-700 text-sm font-medium flex items-center gap-2">
                    <Info className="w-4 h-4" />
                    Erro ao executar: {error}
                </div>
            )}
         </CardContent>
      </Card>

      {/* MAIN TABS */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
         <div className="flex items-center justify-between border-b border-gray-200 pb-1 mb-4">
             <TabsList className="grid w-full grid-cols-5 lg:w-[750px]">
                <TabsTrigger value="pipeline">📋 Pipeline</TabsTrigger>
                <TabsTrigger value="normalization">✨ Normalization</TabsTrigger>
                <TabsTrigger value="validation">✔️ Validation</TabsTrigger>
                <TabsTrigger value="status">📊 Status</TabsTrigger>
                <TabsTrigger value="debug">🔍 Debug</TabsTrigger>
             </TabsList>
         </div>

         <div className="mt-0">
            <TabsContent value="pipeline" className="m-0">
                <PipelineView ref={pipelineRef} />
            </TabsContent>
            
            <TabsContent value="normalization" className="m-0">
                <NormalizationTab />
            </TabsContent>

            <TabsContent value="validation" className="m-0">
                <ValidationTab />
            </TabsContent>
            
            <TabsContent value="status" className="m-0">
                <StatusTab />
            </TabsContent>
            
            <TabsContent value="debug" className="m-0">
                <CopilotDebug />
            </TabsContent>
         </div>
      </Tabs>
    </div>
  );
}