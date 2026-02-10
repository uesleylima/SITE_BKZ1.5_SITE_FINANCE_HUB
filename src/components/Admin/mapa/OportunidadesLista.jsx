import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useToast } from '@/components/ui/use-toast';
import { Loader2, Edit, Trash2, Search, RefreshCw, Plus } from 'lucide-react';
import { getOpportunities, deleteOpportunity, updateOpportunity } from '@/utils/adminOportunidades';
import OportunidadesForm from './OportunidadesForm';

const OportunidadesLista = () => {
  const { toast } = useToast();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [editingItem, setEditingItem] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    const { data: result, error } = await getOpportunities();
    if (result) setData(result);
    if (error) toast({ variant: "destructive", title: "Erro ao carregar", description: error.message });
    setLoading(false);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Tem certeza que deseja excluir esta oportunidade?")) return;
    
    const { error } = await deleteOpportunity(id);
    if (!error) {
       setData(data.filter(item => item.id !== id));
       toast({ title: "Excluído com sucesso" });
    } else {
       toast({ variant: "destructive", title: "Erro ao excluir", description: error.message });
    }
  };

  const handleToggleActive = async (item) => {
    const { error } = await updateOpportunity(item.id, { is_active: !item.is_active });
    if (!error) {
      setData(data.map(d => d.id === item.id ? { ...d, is_active: !d.is_active } : d));
    }
  };

  const filteredData = data.filter(item => 
    item.ticker?.toLowerCase().includes(search.toLowerCase()) ||
    item.name?.toLowerCase().includes(search.toLowerCase()) ||
    item.house?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
         <div className="relative w-64">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-slate-400" />
            <Input 
              placeholder="Buscar ticker, nome..." 
              value={search} 
              onChange={e => setSearch(e.target.value)} 
              className="pl-8"
            />
         </div>
         <Button variant="outline" size="sm" onClick={fetchData}>
            <RefreshCw className="h-4 w-4 mr-2" /> Atualizar
         </Button>
      </div>

      <div className="border rounded-lg bg-white dark:bg-slate-900 overflow-hidden">
         <Table>
            <TableHeader>
               <TableRow>
                  <TableHead>Ticker</TableHead>
                  <TableHead>Nome</TableHead>
                  <TableHead>Casa</TableHead>
                  <TableHead>Score BKZ</TableHead>
                  <TableHead>Retorno</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
               </TableRow>
            </TableHeader>
            <TableBody>
               {loading ? (
                  <TableRow>
                     <TableCell colSpan={7} className="text-center py-8 text-slate-500">
                        <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" />
                        Carregando oportunidades...
                     </TableCell>
                  </TableRow>
               ) : filteredData.length === 0 ? (
                  <TableRow>
                     <TableCell colSpan={7} className="text-center py-8 text-slate-500">
                        Nenhuma oportunidade encontrada.
                     </TableCell>
                  </TableRow>
               ) : (
                  filteredData.map((item) => (
                     <TableRow key={item.id}>
                        <TableCell className="font-bold">{item.ticker}</TableCell>
                        <TableCell className="max-w-[150px] truncate" title={item.name}>{item.name}</TableCell>
                        <TableCell>{item.house}</TableCell>
                        <TableCell>
                           <Badge variant="outline" className={item.bkz_score >= 7 ? "bg-green-100 text-green-800 border-green-200" : "bg-yellow-100 text-yellow-800 border-yellow-200"}>
                              {item.bkz_score}
                           </Badge>
                        </TableCell>
                        <TableCell className="text-green-600 font-medium">+{item.expected_return}%</TableCell>
                        <TableCell>
                           <div 
                              className={`w-2 h-2 rounded-full ${item.is_active ? 'bg-green-500' : 'bg-slate-300'} cursor-pointer`} 
                              title="Clique para alternar"
                              onClick={() => handleToggleActive(item)}
                           />
                        </TableCell>
                        <TableCell className="text-right">
                           <div className="flex justify-end gap-2">
                              <Button variant="ghost" size="icon" onClick={() => setEditingItem(item)}>
                                 <Edit className="w-4 h-4 text-blue-600" />
                              </Button>
                              <Button variant="ghost" size="icon" onClick={() => handleDelete(item.id)}>
                                 <Trash2 className="w-4 h-4 text-red-600" />
                              </Button>
                           </div>
                        </TableCell>
                     </TableRow>
                  ))
               )}
            </TableBody>
         </Table>
      </div>

      <Dialog open={!!editingItem} onOpenChange={(open) => !open && setEditingItem(null)}>
         <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
               <DialogTitle>Editar Oportunidade: {editingItem?.ticker}</DialogTitle>
            </DialogHeader>
            {editingItem && (
               <OportunidadesForm 
                  initialData={editingItem} 
                  onSuccess={() => {
                     setEditingItem(null);
                     fetchData();
                  }}
                  onCancel={() => setEditingItem(null)}
               />
            )}
         </DialogContent>
      </Dialog>
    </div>
  );
};

export default OportunidadesLista;