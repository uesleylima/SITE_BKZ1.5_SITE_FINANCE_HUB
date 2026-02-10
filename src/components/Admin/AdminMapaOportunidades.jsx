import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Map, List, Plus, FileSpreadsheet, BarChart3, Settings } from 'lucide-react';
import OportunidadesLista from './mapa/OportunidadesLista';
import OportunidadesForm from './mapa/OportunidadesForm';
import ImportarCSV from './mapa/ImportarCSV';
import OportunidadesAnalytics from './mapa/OportunidadesAnalytics';

const AdminMapaOportunidades = () => {
  return (
    <div className="space-y-6">
      <Card className="border-l-4 border-l-blue-600">
         <CardHeader>
            <CardTitle className="flex items-center gap-2">
               <Map className="w-6 h-6 text-blue-600" />
               Mapa de Oportunidades - Administração
            </CardTitle>
            <CardDescription>
               Gerencie as recomendações do mapa, importe dados em massa e visualize estatísticas.
            </CardDescription>
         </CardHeader>
      </Card>

      <Tabs defaultValue="lista" className="w-full">
         <TabsList className="grid w-full grid-cols-4 lg:w-[600px] mb-6">
            <TabsTrigger value="lista"><List className="w-4 h-4 mr-2"/> Lista</TabsTrigger>
            <TabsTrigger value="criar"><Plus className="w-4 h-4 mr-2"/> Criar</TabsTrigger>
            <TabsTrigger value="importar"><FileSpreadsheet className="w-4 h-4 mr-2"/> Importar</TabsTrigger>
            <TabsTrigger value="analytics"><BarChart3 className="w-4 h-4 mr-2"/> Analytics</TabsTrigger>
         </TabsList>

         <TabsContent value="lista" className="space-y-4 animate-in fade-in-50">
            <OportunidadesLista />
         </TabsContent>

         <TabsContent value="criar" className="space-y-4 animate-in fade-in-50">
            <div className="max-w-4xl mx-auto">
               <h3 className="text-lg font-bold mb-4">Nova Oportunidade</h3>
               <OportunidadesForm />
            </div>
         </TabsContent>

         <TabsContent value="importar" className="space-y-4 animate-in fade-in-50">
            <ImportarCSV />
         </TabsContent>

         <TabsContent value="analytics" className="space-y-4 animate-in fade-in-50">
            <OportunidadesAnalytics />
         </TabsContent>
      </Tabs>
    </div>
  );
};

export default AdminMapaOportunidades;