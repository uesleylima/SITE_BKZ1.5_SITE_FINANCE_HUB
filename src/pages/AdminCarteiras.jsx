import React, { useState, useEffect } from 'react';
import { carteirasService } from '@/services/carteirasService';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/components/ui/use-toast';
import { Trash2, Edit, Plus } from 'lucide-react';

// Refactored to be a clean component without Layout, for use in AdminPanel
const AdminCarteiras = () => {
  const { toast } = useToast();
  const [carteiras, setCarteiras] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  
  const [formData, setFormData] = useState({
    nome: '',
    provedora: 'Safra',
    tipo: 'Ações',
    retorno_12m: '',
    volatilidade: 'Média',
    dividend_yield: '',
    descricao: ''
  });

  useEffect(() => {
    loadCarteiras();
  }, []);

  const loadCarteiras = async () => {
    setLoading(true);
    try {
      const data = await carteirasService.getCarteiras();
      setCarteiras(data);
    } catch (e) {
      toast({ title: "Erro", description: "Falha ao carregar carteiras.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (isEditMode) {
        await carteirasService.updateCarteira(formData.id, formData);
        toast({ title: "Atualizado", description: "Carteira atualizada com sucesso." });
      } else {
        await carteirasService.createCarteira(formData);
        toast({ title: "Criado", description: "Nova carteira criada com sucesso." });
      }
      setIsModalOpen(false);
      loadCarteiras();
      resetForm();
    } catch (error) {
      toast({ title: "Erro", description: "Falha ao salvar carteira.", variant: "destructive" });
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Tem certeza que deseja excluir esta carteira?")) {
      try {
        await carteirasService.deleteCarteira(id);
        toast({ title: "Excluído", description: "Carteira removida." });
        loadCarteiras();
      } catch (error) {
        toast({ title: "Erro", description: "Falha ao excluir.", variant: "destructive" });
      }
    }
  };

  const openEdit = (carteira) => {
    setFormData(carteira);
    setIsEditMode(true);
    setIsModalOpen(true);
  };

  const resetForm = () => {
    setFormData({
      nome: '',
      provedora: 'Safra',
      tipo: 'Ações',
      retorno_12m: '',
      volatilidade: 'Média',
      dividend_yield: '',
      descricao: ''
    });
    setIsEditMode(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold">Carteiras Recomendadas (Hub)</h2>
        <Dialog open={isModalOpen} onOpenChange={(open) => {
          setIsModalOpen(open);
          if(!open) resetForm();
        }}>
          <DialogTrigger asChild>
            <Button className="bg-slate-900 text-white"><Plus className="w-4 h-4 mr-2" /> Nova Carteira</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{isEditMode ? 'Editar Carteira' : 'Nova Carteira'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 pt-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Nome</Label>
                  <Input value={formData.nome} onChange={e => setFormData({...formData, nome: e.target.value})} required />
                </div>
                <div className="space-y-2">
                  <Label>Provedora</Label>
                  <Select value={formData.provedora} onValueChange={v => setFormData({...formData, provedora: v})}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Safra">Safra</SelectItem>
                      <SelectItem value="BTG">BTG</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                 <div className="space-y-2">
                  <Label>Tipo</Label>
                  <Select value={formData.tipo} onValueChange={v => setFormData({...formData, tipo: v})}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Ações">Ações</SelectItem>
                      <SelectItem value="Dividendos">Dividendos</SelectItem>
                      <SelectItem value="BTR">BTR</SelectItem>
                      <SelectItem value="Fundos Imob">Fundos Imob</SelectItem>
                      <SelectItem value="Small Caps">Small Caps</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Volatilidade</Label>
                  <Select value={formData.volatilidade} onValueChange={v => setFormData({...formData, volatilidade: v})}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Baixa">Baixa</SelectItem>
                      <SelectItem value="Média">Média</SelectItem>
                      <SelectItem value="Alta">Alta</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Retorno 12m (%)</Label>
                  <Input type="number" step="0.1" value={formData.retorno_12m} onChange={e => setFormData({...formData, retorno_12m: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <Label>Dividend Yield (%)</Label>
                  <Input type="number" step="0.1" value={formData.dividend_yield} onChange={e => setFormData({...formData, dividend_yield: e.target.value})} />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Descrição</Label>
                <Textarea value={formData.descricao} onChange={e => setFormData({...formData, descricao: e.target.value})} />
              </div>

              <Button type="submit" className="w-full bg-slate-900 text-white">{isEditMode ? 'Salvar Alterações' : 'Criar Carteira'}</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nome</TableHead>
              <TableHead>Provedora</TableHead>
              <TableHead>Tipo</TableHead>
              <TableHead>Retorno</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {carteiras.map(carteira => (
              <TableRow key={carteira.id}>
                <TableCell className="font-medium">{carteira.nome}</TableCell>
                <TableCell>{carteira.provedora}</TableCell>
                <TableCell>{carteira.tipo}</TableCell>
                <TableCell>{carteira.retorno_12m}%</TableCell>
                <TableCell className="text-right space-x-2">
                  <Button variant="ghost" size="sm" onClick={() => openEdit(carteira)}>
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button variant="ghost" size="sm" className="text-red-500" onClick={() => handleDelete(carteira.id)}>
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
            {carteiras.length === 0 && !loading && (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-8 text-slate-500">Nenhuma carteira encontrada</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
};

export default AdminCarteiras;