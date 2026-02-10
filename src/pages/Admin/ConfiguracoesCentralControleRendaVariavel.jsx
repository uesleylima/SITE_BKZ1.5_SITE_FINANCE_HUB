import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/use-toast';
import { 
  Plus, 
  Pencil, 
  Trash2, 
  Save, 
  X, 
  Loader2,
  RefreshCw 
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter
} from "@/components/ui/dialog";
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';

export default function ConfiguracoesCentralControleRendaVariavel() {
  const [opportunities, setOpportunities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeMode, setActiveMode] = useState('DAY_TRADE');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    ticker: '',
    nome: '',
    setor: '',
    universo: 'BR',
    tipo_operacao: 'DAY_TRADE',
    bkz_score: 50,
    retorno_esperado: 0,
    risco_perda: 0,
    liquidez: 'ALTA',
    preco_entrada: 0,
    preco_alvo: 0,
    stop_loss: 0,
    status: 'ativo',
    tese: '',
    destaque: false,
    tags: '' // Will split by comma
  });

  useEffect(() => {
    fetchOpportunities();
  }, [activeMode]);

  const fetchOpportunities = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('rv_oportunidades')
      .select('*')
      .eq('tipo_operacao', activeMode)
      .order('created_at', { ascending: false });

    if (error) {
      toast({ variant: 'destructive', title: 'Erro', description: 'Falha ao buscar oportunidades.' });
    } else {
      setOpportunities(data || []);
    }
    setLoading(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const payload = {
      ...formData,
      tipo_operacao: activeMode,
      tags: typeof formData.tags === 'string' ? formData.tags.split(',').map(t => t.trim()).filter(Boolean) : formData.tags
    };

    try {
      if (editingId) {
        const { error } = await supabase
          .from('rv_oportunidades')
          .update(payload)
          .eq('id', editingId);
        if (error) throw error;
        toast({ title: 'Sucesso', description: 'Oportunidade atualizada.' });
      } else {
        const { error } = await supabase
          .from('rv_oportunidades')
          .insert([payload]);
        if (error) throw error;
        toast({ title: 'Sucesso', description: 'Oportunidade criada.' });
      }
      setIsDialogOpen(false);
      fetchOpportunities();
      resetForm();
    } catch (error) {
      console.error(error);
      toast({ variant: 'destructive', title: 'Erro', description: error.message });
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Tem certeza que deseja excluir?')) return;
    
    const { error } = await supabase.from('rv_oportunidades').delete().eq('id', id);
    if (error) {
       toast({ variant: 'destructive', title: 'Erro', description: 'Não foi possível excluir.' });
    } else {
       toast({ title: 'Deletado', description: 'Item removido com sucesso.' });
       fetchOpportunities();
    }
  };

  const handleEdit = (item) => {
    setEditingId(item.id);
    setFormData({
      ...item,
      tags: item.tags ? item.tags.join(', ') : ''
    });
    setIsDialogOpen(true);
  };

  const resetForm = () => {
    setEditingId(null);
    setFormData({
      ticker: '', nome: '', setor: '', universo: 'BR', tipo_operacao: activeMode,
      bkz_score: 50, retorno_esperado: 0, risco_perda: 0, liquidez: 'ALTA',
      preco_entrada: 0, preco_alvo: 0, stop_loss: 0, status: 'ativo',
      tese: '', destaque: false, tags: ''
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-4">
          <Select value={activeMode} onValueChange={setActiveMode}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Modo" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="DAY_TRADE">Day Trade</SelectItem>
              <SelectItem value="SWING_TRADE">Swing Trade</SelectItem>
              <SelectItem value="POSITION_TRADE">Position Trade</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="icon" onClick={fetchOpportunities} disabled={loading}>
             <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </Button>
        </div>
        
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
           <DialogTrigger asChild>
              <Button onClick={resetForm} className="bg-blue-600 hover:bg-blue-700">
                <Plus className="w-4 h-4 mr-2" /> Nova Oportunidade
              </Button>
           </DialogTrigger>
           <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                 <DialogTitle>{editingId ? 'Editar Oportunidade' : 'Nova Oportunidade'}</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4 py-4">
                 <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                       <Label>Ticker</Label>
                       <Input required value={formData.ticker} onChange={e => setFormData({...formData, ticker: e.target.value})} placeholder="PETR4" />
                    </div>
                    <div className="space-y-2">
                       <Label>Nome da Empresa</Label>
                       <Input required value={formData.nome} onChange={e => setFormData({...formData, nome: e.target.value})} placeholder="Petrobras" />
                    </div>
                 </div>
                 
                 <div className="grid grid-cols-3 gap-4">
                    <div className="space-y-2">
                       <Label>Universo</Label>
                       <Select value={formData.universo} onValueChange={v => setFormData({...formData, universo: v})}>
                          <SelectTrigger><SelectValue /></SelectTrigger>
                          <SelectContent>
                             <SelectItem value="BR">Brasil</SelectItem>
                             <SelectItem value="US">EUA</SelectItem>
                             <SelectItem value="CRYPTO">Cripto</SelectItem>
                             <SelectItem value="FII">FII</SelectItem>
                          </SelectContent>
                       </Select>
                    </div>
                    <div className="space-y-2">
                       <Label>Setor</Label>
                       <Input value={formData.setor} onChange={e => setFormData({...formData, setor: e.target.value})} />
                    </div>
                    <div className="space-y-2">
                       <Label>Liquidez</Label>
                       <Select value={formData.liquidez} onValueChange={v => setFormData({...formData, liquidez: v})}>
                          <SelectTrigger><SelectValue /></SelectTrigger>
                          <SelectContent>
                             <SelectItem value="ALTA">Alta</SelectItem>
                             <SelectItem value="MEDIA">Média</SelectItem>
                             <SelectItem value="BAIXA">Baixa</SelectItem>
                          </SelectContent>
                       </Select>
                    </div>
                 </div>

                 <div className="grid grid-cols-4 gap-4">
                    <div className="space-y-2">
                       <Label>Entrada (R$)</Label>
                       <Input type="number" step="0.01" value={formData.preco_entrada} onChange={e => setFormData({...formData, preco_entrada: e.target.value})} />
                    </div>
                    <div className="space-y-2">
                       <Label>Alvo (R$)</Label>
                       <Input type="number" step="0.01" value={formData.preco_alvo} onChange={e => setFormData({...formData, preco_alvo: e.target.value})} />
                    </div>
                    <div className="space-y-2">
                       <Label>Stop (R$)</Label>
                       <Input type="number" step="0.01" value={formData.stop_loss} onChange={e => setFormData({...formData, stop_loss: e.target.value})} />
                    </div>
                    <div className="space-y-2">
                       <Label>BKZ Score</Label>
                       <Input type="number" max="100" value={formData.bkz_score} onChange={e => setFormData({...formData, bkz_score: e.target.value})} />
                    </div>
                 </div>

                 <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                       <Label>Retorno Esperado (%)</Label>
                       <Input type="number" step="0.1" value={formData.retorno_esperado} onChange={e => setFormData({...formData, retorno_esperado: e.target.value})} />
                    </div>
                    <div className="space-y-2">
                       <Label>Risco Perda (%)</Label>
                       <Input type="number" step="0.1" value={formData.risco_perda} onChange={e => setFormData({...formData, risco_perda: e.target.value})} />
                    </div>
                 </div>

                 <div className="space-y-2">
                    <Label>Tese de Investimento</Label>
                    <Textarea value={formData.tese} onChange={e => setFormData({...formData, tese: e.target.value})} rows={3} />
                 </div>

                 <div className="space-y-2">
                    <Label>Tags (separadas por vírgula)</Label>
                    <Input value={formData.tags} onChange={e => setFormData({...formData, tags: e.target.value})} placeholder="Tech, Growth, Dividendos" />
                 </div>

                 <div className="flex items-center justify-between pt-2">
                    <div className="flex items-center space-x-2">
                       <Switch id="destaque" checked={formData.destaque} onCheckedChange={c => setFormData({...formData, destaque: c})} />
                       <Label htmlFor="destaque">Destaque</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                       <Label>Status:</Label>
                       <Select value={formData.status} onValueChange={v => setFormData({...formData, status: v})}>
                          <SelectTrigger className="w-[120px]"><SelectValue /></SelectTrigger>
                          <SelectContent>
                             <SelectItem value="ativo">Ativo</SelectItem>
                             <SelectItem value="pendente">Pendente</SelectItem>
                             <SelectItem value="encerrado">Encerrado</SelectItem>
                             <SelectItem value="cancelado">Cancelado</SelectItem>
                          </SelectContent>
                       </Select>
                    </div>
                 </div>

                 <DialogFooter>
                    <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>Cancelar</Button>
                    <Button type="submit" disabled={loading}>{loading ? <Loader2 className="animate-spin w-4 h-4" /> : 'Salvar'}</Button>
                 </DialogFooter>
              </form>
           </DialogContent>
        </Dialog>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Ticker</TableHead>
              <TableHead>Empresa</TableHead>
              <TableHead>Score</TableHead>
              <TableHead>Retorno</TableHead>
              <TableHead>Risco</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
               <TableRow>
                  <TableCell colSpan={7} className="text-center py-8">Carregando...</TableCell>
               </TableRow>
            ) : opportunities.length === 0 ? (
               <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-slate-500">Nenhuma oportunidade encontrada.</TableCell>
               </TableRow>
            ) : (
               opportunities.map((op) => (
                  <TableRow key={op.id}>
                     <TableCell className="font-medium">{op.ticker} {op.destaque && <Badge variant="secondary" className="ml-2 text-[10px]">Star</Badge>}</TableCell>
                     <TableCell>{op.nome}</TableCell>
                     <TableCell>
                        <span className={op.bkz_score > 80 ? 'text-green-600 font-bold' : ''}>{op.bkz_score}</span>
                     </TableCell>
                     <TableCell className="text-green-600">+{op.retorno_esperado}%</TableCell>
                     <TableCell className="text-red-500">-{op.risco_perda}%</TableCell>
                     <TableCell>
                        <Badge variant={op.status === 'ativo' ? 'default' : 'secondary'} className={op.status === 'ativo' ? 'bg-green-500 hover:bg-green-600' : ''}>
                           {op.status}
                        </Badge>
                     </TableCell>
                     <TableCell className="text-right">
                        <Button variant="ghost" size="icon" onClick={() => handleEdit(op)}>
                           <Pencil className="w-4 h-4 text-blue-500" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => handleDelete(op.id)}>
                           <Trash2 className="w-4 h-4 text-red-500" />
                        </Button>
                     </TableCell>
                  </TableRow>
               ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}