import React, { useState, useEffect } from 'react';
import { simuladorService } from '@/services/simuladorService';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Loader2, Plus, Save } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';

export default function SimuladorConfig() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState([]);
  const [simulators, setSimulators] = useState([]);
  const [settings, setSettings] = useState({});

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [cats, sims, sets] = await Promise.all([
        simuladorService.fetchAllCategoriesAdmin(),
        simuladorService.fetchAllSimulatorsAdmin(),
        simuladorService.fetchSimulationSettings()
      ]);
      setCategories(cats);
      setSimulators(sims);
      setSettings(sets);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  if (loading) return <div className="p-8"><Loader2 className="animate-spin" /></div>;

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-8">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Configuração do Simulador</h1>
        <Button onClick={loadData} variant="outline">Atualizar</Button>
      </div>

      <Tabs defaultValue="categories">
        <TabsList>
          <TabsTrigger value="categories">Categorias</TabsTrigger>
          <TabsTrigger value="simulators">Simuladores</TabsTrigger>
          <TabsTrigger value="settings">Parâmetros Gerais</TabsTrigger>
        </TabsList>

        <TabsContent value="categories" className="space-y-4 mt-4">
           <Card>
             <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Categorias</CardTitle>
                <Button size="sm"><Plus className="w-4 h-4 mr-2" /> Nova Categoria</Button>
             </CardHeader>
             <CardContent>
                <div className="space-y-2">
                   {categories.map(cat => (
                      <div key={cat.id} className="flex items-center justify-between p-3 border rounded-lg">
                         <div className="flex items-center gap-3">
                            <span className="font-medium">{cat.name}</span>
                         </div>
                         <div className="flex items-center gap-4">
                            <span className="text-sm text-gray-500">{cat.description}</span>
                         </div>
                      </div>
                   ))}
                </div>
             </CardContent>
           </Card>
        </TabsContent>

        <TabsContent value="simulators" className="space-y-4 mt-4">
           <Card>
             <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Simuladores</CardTitle>
                <Button size="sm"><Plus className="w-4 h-4 mr-2" /> Novo Simulador</Button>
             </CardHeader>
             <CardContent>
                <div className="space-y-2">
                   {simulators.map(sim => (
                      <div key={sim.id} className="flex items-center justify-between p-3 border rounded-lg bg-white">
                         <div>
                            <span className="font-medium block">{sim.name}</span>
                            <span className="text-xs text-gray-500">{sim.simulation_categories?.name}</span>
                         </div>
                      </div>
                   ))}
                </div>
             </CardContent>
           </Card>
        </TabsContent>
        
        <TabsContent value="settings" className="space-y-4 mt-4">
           <Card>
             <CardHeader>
                <CardTitle>Configurações Globais</CardTitle>
             </CardHeader>
             <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                   <div className="space-y-2">
                      <label className="text-sm font-medium">Idade Mínima Timeline</label>
                      <Input defaultValue={settings.timeline_config?.min_age} />
                   </div>
                   <div className="space-y-2">
                      <label className="text-sm font-medium">Idade Máxima Timeline</label>
                      <Input defaultValue={settings.timeline_config?.max_age} />
                   </div>
                </div>
                <Button><Save className="w-4 h-4 mr-2" /> Salvar Alterações</Button>
             </CardContent>
           </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}