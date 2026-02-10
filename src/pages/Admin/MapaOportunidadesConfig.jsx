import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { 
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow 
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Plus, Edit, Trash2, Loader2 } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import AdminTopBar from '@/components/Admin/AdminTopBar';

// Simple Generic CRUD Table Component
const GenericCrudTable = ({ tableName, columns, title }) => {
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(false);
    const [deleteId, setDeleteId] = useState(null);
    const { toast } = useToast();

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        setLoading(true);
        const { data: result } = await supabase.from(tableName).select('*').order('created_at', { ascending: false });
        if (result) setData(result);
        setLoading(false);
    };

    const handleDelete = async () => {
        if (!deleteId) return;
        const { error } = await supabase.from(tableName).delete().eq('id', deleteId);
        if (!error) {
            toast({ title: 'Deletado com sucesso' });
            setDeleteId(null);
            loadData();
        } else {
            toast({ title: 'Erro ao deletar', variant: 'destructive' });
        }
    };

    return (
        <>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle>{title}</CardTitle>
                    <Button size="sm"><Plus className="w-4 h-4 mr-2"/> Adicionar</Button>
                </CardHeader>
                <CardContent>
                    {loading ? <Loader2 className="animate-spin" /> : (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    {columns.map(c => <TableHead key={c.key}>{c.label}</TableHead>)}
                                    <TableHead className="text-right">Ações</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {data.map(item => (
                                    <TableRow key={item.id}>
                                        {columns.map(c => (
                                            <TableCell key={c.key}>
                                                {c.render ? c.render(item[c.key]) : item[c.key]}
                                            </TableCell>
                                        ))}
                                        <TableCell className="text-right space-x-2">
                                            <Button size="icon" variant="ghost"><Edit className="w-4 h-4"/></Button>
                                            <Button 
                                                size="icon" 
                                                variant="ghost" 
                                                onClick={() => setDeleteId(item.id)}
                                            >
                                                <Trash2 className="w-4 h-4 text-red-500"/>
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    )}
                </CardContent>
            </Card>

            <AlertDialog open={!!deleteId} onOpenChange={(open) => !open && setDeleteId(null)}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Confirmar exclusão</AlertDialogTitle>
                        <AlertDialogDescription>
                            Tem certeza que deseja deletar este item? Esta ação não pode ser desfeita.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <div className="flex gap-3 justify-end">
                        <AlertDialogCancel>Cancelar</AlertDialogCancel>
                        <AlertDialogAction onClick={handleDelete} className="bg-red-600 hover:bg-red-700">
                            Deletar
                        </AlertDialogAction>
                    </div>
                </AlertDialogContent>
            </AlertDialog>
        </>
    );
};

export default function MapaOportunidadesConfig() {
  return (
    <div className="flex flex-col min-h-screen">
       <AdminTopBar 
          title="Configuração do Mapa" 
          breadcrumbs={[{ label: 'Admin', path: '/admin' }, { label: 'Configurações', path: '/admin/configuracoes' }, { label: 'Mapa' }]} 
       />
       
       <div className="p-8 space-y-8 bg-slate-50 flex-1">
          <div>
              <h1 className="text-3xl font-bold text-slate-900">Configuração do Mapa</h1>
              <p className="text-slate-500">Gerencie oportunidades, teses e categorias.</p>
          </div>

          <Tabs defaultValue="opportunities">
              <TabsList className="bg-white">
                  <TabsTrigger value="opportunities">Oportunidades</TabsTrigger>
                  <TabsTrigger value="theses">Teses</TabsTrigger>
                  <TabsTrigger value="houses">Casas de Análise</TabsTrigger>
                  <TabsTrigger value="classes">Classes de Ativo</TabsTrigger>
              </TabsList>

              <TabsContent value="opportunities" className="mt-6">
                  <GenericCrudTable 
                      tableName="opportunities" 
                      title="Oportunidades Ativas"
                      columns={[
                          { key: 'ticker', label: 'Ticker' },
                          { key: 'company', label: 'Empresa' },
                          { key: 'house', label: 'Casa', render: (v) => <Badge variant="outline">{v}</Badge> },
                          { key: 'bkz_score', label: 'Score BKZ' },
                          { key: 'is_active', label: 'Status', render: (v) => v ? <Badge className="bg-green-500">Ativo</Badge> : <Badge variant="secondary">Inativo</Badge> }
                      ]}
                  />
              </TabsContent>

              <TabsContent value="theses" className="mt-6">
                  <GenericCrudTable 
                      tableName="investment_thesis" 
                      title="Teses de Investimento"
                      columns={[
                          { key: 'name', label: 'Nome' },
                          { key: 'description', label: 'Descrição' }
                      ]}
                  />
              </TabsContent>

              <TabsContent value="houses" className="mt-6">
                  <GenericCrudTable 
                      tableName="analysis_houses" 
                      title="Casas de Análise"
                      columns={[
                          { key: 'name', label: 'Nome' },
                          { key: 'logo_url', label: 'Logo URL' }
                      ]}
                  />
              </TabsContent>

              <TabsContent value="classes" className="mt-6">
                  <GenericCrudTable 
                      tableName="asset_classes" 
                      title="Classes de Ativo"
                      columns={[
                          { key: 'name', label: 'Nome' },
                          { key: 'icon', label: 'Ícone' }
                      ]}
                  />
              </TabsContent>
          </Tabs>
       </div>
    </div>
  );
}