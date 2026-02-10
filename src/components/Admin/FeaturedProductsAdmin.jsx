import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { GenericTable } from '@/components/admin/GenericTable';
import { useToast } from '@/components/ui/use-toast';
import { Plus, Save, Loader2 } from 'lucide-react';

const FeaturedProductsAdmin = () => {
  const { toast } = useToast();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    category: 'renda-fixa',
    title: '',
    description: '',
    link: '',
    active: true
  });
  const [editingId, setEditingId] = useState(null);

  const categories = [
    { id: 'renda-fixa', label: 'Renda Fixa' },
    { id: 'renda-variavel', label: 'Renda Variável' },
    { id: 'fundos', label: 'Fundos de Investimento' },
    { id: 'previdencia', label: 'Previdência' },
    { id: 'fmi', label: 'Fundo Imobiliário (FMI)' },
    { id: 'internacional', label: 'Internacional' },
    { id: 'cripto', label: 'Cripto' },
  ];

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.from('featured_products').select('*').order('created_at', { ascending: false });
      if (error) throw error;
      setProducts(data || []);
    } catch (error) {
      toast({ variant: 'destructive', title: 'Erro ao carregar produtos' });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const dataToSave = { ...formData };
      
      let error;
      if (editingId) {
        const { error: updateError } = await supabase
          .from('featured_products')
          .update(dataToSave)
          .eq('id', editingId);
        error = updateError;
      } else {
        const { error: insertError } = await supabase
          .from('featured_products')
          .insert([dataToSave]);
        error = insertError;
      }

      if (error) throw error;

      toast({ title: editingId ? 'Produto atualizado' : 'Produto criado' });
      setFormData({ category: 'renda-fixa', title: '', description: '', link: '', active: true });
      setEditingId(null);
      fetchProducts();
    } catch (error) {
      toast({ variant: 'destructive', title: 'Erro ao salvar', description: error.message });
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (item) => {
    setFormData({
      category: item.category,
      title: item.title,
      description: item.description,
      link: item.link,
      active: item.active
    });
    setEditingId(item.id);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Excluir este produto?')) return;
    try {
      await supabase.from('featured_products').delete().eq('id', id);
      fetchProducts();
      toast({ title: 'Removido com sucesso' });
    } catch (error) {
      toast({ variant: 'destructive', title: 'Erro ao remover' });
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <Card className="lg:col-span-1">
        <CardHeader>
          <CardTitle>{editingId ? 'Editar Produto' : 'Novo Destaque'}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>Categoria</Label>
              <Select 
                value={formData.category} 
                onValueChange={(val) => setFormData({...formData, category: val})}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {categories.map(c => <SelectItem key={c.id} value={c.id}>{c.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label>Título do Produto</Label>
              <Input 
                value={formData.title} 
                onChange={(e) => setFormData({...formData, title: e.target.value})}
                required 
                placeholder="Ex: CDB 120% CDI"
              />
            </div>

            <div className="space-y-2">
              <Label>Descrição Curta</Label>
              <Textarea 
                value={formData.description} 
                onChange={(e) => setFormData({...formData, description: e.target.value})}
                placeholder="Detalhes..."
              />
            </div>

            <div className="space-y-2">
              <Label>Link de Ação</Label>
              <Input 
                value={formData.link} 
                onChange={(e) => setFormData({...formData, link: e.target.value})}
                placeholder="https://..."
              />
            </div>

            <Button type="submit" className="w-full bg-slate-900 text-white" disabled={saving}>
              {saving ? <Loader2 className="animate-spin" /> : (editingId ? <Save className="mr-2 h-4 w-4"/> : <Plus className="mr-2 h-4 w-4"/>)}
              {editingId ? 'Atualizar' : 'Criar Destaque'}
            </Button>
            {editingId && (
              <Button type="button" variant="outline" className="w-full" onClick={() => { setEditingId(null); setFormData({ category: 'renda-fixa', title: '', description: '', link: '', active: true }); }}>
                Cancelar Edição
              </Button>
            )}
          </form>
        </CardContent>
      </Card>

      <div className="lg:col-span-2">
        <GenericTable 
          columns={[
            { header: 'Categoria', accessor: 'category' },
            { header: 'Produto', accessor: 'title' },
            { header: 'Status', render: (item) => item.active ? <span className="text-green-600 font-bold">Ativo</span> : <span className="text-red-500">Inativo</span> },
          ]}
          data={products}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      </div>
    </div>
  );
};

export default FeaturedProductsAdmin;