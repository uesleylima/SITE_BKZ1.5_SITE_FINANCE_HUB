import React, { useState, useEffect } from 'react';
import { 
  UploadCloud, 
  Trash2, 
  FileText, 
  Plus, 
  Edit2, 
  CheckCircle2, 
  AlertCircle,
  X,
  Eye,
  EyeOff,
  Save,
  Loader2
} from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { opportunityManagementService } from '@/services/opportunityManagementService';
import { useAuth } from '@/contexts/SupabaseAuthContext';

const CATEGORIES = [
  { id: 'fundos', label: 'Fundos' },
  { id: 'renda-fixa', label: 'Renda Fixa' },
  { id: 'acoes-opcoes-futuros', label: 'Renda Variável' },
  { id: 'coe', label: 'COE' },
  { id: 'ofertas-publicas', label: 'Ofertas Públicas' },
  { id: 'tesouro-direto', label: 'Tesouro Direto' },
  { id: 'previdencia', label: 'Previdência' }
];

const SUB_CATEGORIES = {
  'fundos': [
    { id: 'renda-fixa', label: 'Fundo Renda Fixa' },
    { id: 'multimercado', label: 'Fundo Multimercado' },
    { id: 'renda-variavel', label: 'Fundo Renda Variável' }
  ]
};

export default function ConfiguracoesCentralControleQueroInvestir() {
  const [activeCategory, setActiveCategory] = useState(CATEGORIES[0].id);
  const [opportunities, setOpportunities] = useState([]);
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingOpp, setEditingOpp] = useState(null);
  
  const { user } = useAuth();
  const { toast } = useToast();

  // Form State
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    priority: 5,
    highlight: false,
    subcategory: '',
    is_active: true,
    metadata: {}
  });

  useEffect(() => {
    fetchData();
  }, [activeCategory]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [oppsData, filesData] = await Promise.all([
        opportunityManagementService.getOpportunities(activeCategory),
        opportunityManagementService.getUploadsByCategory(activeCategory)
      ]);
      setOpportunities(oppsData || []);
      setFiles(filesData || []);
    } catch (error) {
      console.error("Error fetching data:", error);
      toast({
        title: "Erro ao carregar dados",
        description: "Não foi possível carregar as oportunidades ou arquivos. Verifique sua conexão.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!user || !user.id) {
      toast({
        title: "Acesso Negado",
        description: "Você precisa estar autenticado para realizar uploads.",
        variant: "destructive"
      });
      return;
    }

    setUploading(true);
    try {
      await opportunityManagementService.uploadFile(file, activeCategory, user.id);
      toast({ 
        title: "Sucesso",
        description: "Arquivo enviado com sucesso!" 
      });
      fetchData();
    } catch (error) {
      console.error("Upload error:", error);
      
      let errorMessage = "Falha ao enviar arquivo.";
      if (error.message && error.message.includes("policy")) {
        errorMessage = "Permissão negada. Você não tem permissão para enviar arquivos nesta seção.";
      } else if (error.message) {
        errorMessage = error.message;
      }

      toast({
        title: "Erro no envio",
        description: errorMessage,
        variant: "destructive"
      });
    } finally {
      setUploading(false);
      // Reset input
      e.target.value = null;
    }
  };

  const handleDeleteFile = async (file) => {
    if (!window.confirm('Tem certeza que deseja excluir este arquivo?')) return;
    
    if (!user) {
      toast({ title: "Erro", description: "Usuário não autenticado", variant: "destructive" });
      return;
    }

    try {
      await opportunityManagementService.deleteFile(file.id, file.file_path);
      toast({ title: "Arquivo removido com sucesso" });
      setFiles(files.filter(f => f.id !== file.id));
    } catch (error) {
      console.error("Delete error:", error);
      toast({ 
        title: "Erro ao remover", 
        description: "Não foi possível excluir o arquivo. Verifique se você tem permissão.",
        variant: "destructive" 
      });
    }
  };

  const handleSaveOpportunity = async () => {
    if (!user || !user.id) {
      toast({ title: "Erro", description: "Usuário não autenticado", variant: "destructive" });
      return;
    }

    try {
      const payload = {
        ...formData,
        category: activeCategory,
        created_by: user.id
      };

      if (editingOpp) {
        await opportunityManagementService.updateOpportunity(editingOpp.id, payload);
        toast({ title: "Oportunidade atualizada com sucesso!" });
      } else {
        await opportunityManagementService.createOpportunity(payload);
        toast({ title: "Oportunidade criada com sucesso!" });
      }
      setIsFormOpen(false);
      setEditingOpp(null);
      resetForm();
      fetchData();
    } catch (error) {
      console.error("Save error:", error);
      toast({ 
        title: "Erro ao salvar", 
        description: error.message || "Falha ao salvar oportunidade.", 
        variant: "destructive" 
      });
    }
  };

  const handleDeleteOpp = async (id) => {
    if (!window.confirm('Excluir esta oportunidade?')) return;
    try {
      await opportunityManagementService.deleteOpportunity(id);
      setOpportunities(opportunities.filter(o => o.id !== id));
      toast({ title: "Oportunidade excluída" });
    } catch (error) {
      console.error("Delete error:", error);
      toast({ 
        title: "Erro", 
        description: "Não foi possível excluir a oportunidade.",
        variant: "destructive" 
      });
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      priority: 5,
      highlight: false,
      subcategory: '',
      is_active: true,
      metadata: {}
    });
  };

  const handleEditClick = (opp) => {
    setEditingOpp(opp);
    setFormData({
      title: opp.title,
      description: opp.description,
      priority: opp.priority,
      highlight: opp.highlight,
      subcategory: opp.subcategory || '',
      is_active: opp.is_active,
      metadata: opp.metadata || {}
    });
    setIsFormOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Category Selector */}
      <div className="flex flex-wrap gap-2 pb-4 border-b border-slate-200">
        {CATEGORIES.map(cat => (
          <Button
            key={cat.id}
            variant={activeCategory === cat.id ? "default" : "outline"}
            onClick={() => setActiveCategory(cat.id)}
            className="rounded-full"
          >
            {cat.label}
          </Button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Opportunities List */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold text-slate-800">Oportunidades Cadastradas</h2>
            <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
              <DialogTrigger asChild>
                <Button onClick={() => { setEditingOpp(null); resetForm(); }}>
                  <Plus className="w-4 h-4 mr-2" /> Nova Oportunidade
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-lg">
                <DialogHeader>
                  <DialogTitle>{editingOpp ? 'Editar Oportunidade' : 'Nova Oportunidade'}</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label>Título</Label>
                    <Input 
                      value={formData.title} 
                      onChange={e => setFormData({...formData, title: e.target.value})}
                      placeholder="Ex: Fundo XP Macro"
                    />
                  </div>
                  
                  {activeCategory === 'fundos' && (
                    <div className="space-y-2">
                      <Label>Subcategoria</Label>
                      <Select 
                        value={formData.subcategory} 
                        onValueChange={val => setFormData({...formData, subcategory: val})}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione o tipo de fundo" />
                        </SelectTrigger>
                        <SelectContent>
                          {SUB_CATEGORIES['fundos'].map(sub => (
                            <SelectItem key={sub.id} value={sub.id}>{sub.label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}

                  <div className="space-y-2">
                    <Label>Descrição</Label>
                    <Textarea 
                      value={formData.description} 
                      onChange={e => setFormData({...formData, description: e.target.value})}
                      placeholder="Breve descrição do investimento..."
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Prioridade (1-10)</Label>
                      <Input 
                        type="number" min="1" max="10"
                        value={formData.priority} 
                        onChange={e => setFormData({...formData, priority: parseInt(e.target.value)})}
                      />
                    </div>
                    <div className="space-y-2">
                       <Label>Status</Label>
                       <div className="flex items-center space-x-2 pt-2">
                         <Switch 
                            checked={formData.is_active}
                            onCheckedChange={val => setFormData({...formData, is_active: val})}
                         />
                         <span className="text-sm text-slate-600">
                           {formData.is_active ? 'Ativo (Visível)' : 'Inativo (Oculto)'}
                         </span>
                       </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                     <Switch 
                        checked={formData.highlight}
                        onCheckedChange={val => setFormData({...formData, highlight: val})}
                     />
                     <Label>Marcar como Destaque</Label>
                  </div>
                  
                  <Button onClick={handleSaveOpportunity} className="w-full">
                    <Save className="w-4 h-4 mr-2" /> Salvar Oportunidade
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          <div className="bg-white border rounded-lg shadow-sm overflow-hidden">
            {loading ? (
              <div className="p-8 text-center text-slate-500">
                <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" />
                Carregando...
              </div>
            ) : opportunities.length === 0 ? (
              <div className="p-8 text-center text-slate-500">
                Nenhuma oportunidade cadastrada nesta categoria.
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Título</TableHead>
                    <TableHead>Prioridade</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {opportunities.map(opp => (
                    <TableRow key={opp.id}>
                      <TableCell>
                        <div className="font-medium">{opp.title}</div>
                        {opp.highlight && <Badge variant="secondary" className="text-xs bg-yellow-100 text-yellow-800">Destaque</Badge>}
                      </TableCell>
                      <TableCell>{opp.priority}</TableCell>
                      <TableCell>
                         {opp.is_active ? (
                           <Badge className="bg-green-100 text-green-700 hover:bg-green-200">Ativo</Badge>
                         ) : (
                           <Badge variant="outline" className="text-slate-500">Rascunho</Badge>
                         )}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button variant="ghost" size="icon" onClick={() => handleEditClick(opp)}>
                            <Edit2 className="w-4 h-4 text-blue-600" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => handleDeleteOpp(opp.id)}>
                            <Trash2 className="w-4 h-4 text-red-600" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </div>
        </div>

        {/* Right Column: File Manager */}
        <div className="space-y-4">
          <Card>
             <CardHeader className="pb-3">
                <CardTitle className="text-lg">Arquivos de Suporte</CardTitle>
                <CardDescription>PDFs, Imagens ou Planilhas para esta categoria.</CardDescription>
             </CardHeader>
             <CardContent>
                <div className="border-2 border-dashed border-slate-200 rounded-lg p-6 text-center hover:bg-slate-50 transition-colors relative">
                   <input 
                      type="file" 
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                      onChange={handleFileUpload}
                      disabled={uploading}
                   />
                   {uploading ? (
                     <Loader2 className="w-8 h-8 mx-auto text-blue-500 animate-spin mb-2" />
                   ) : (
                     <UploadCloud className="w-8 h-8 mx-auto text-slate-400 mb-2" />
                   )}
                   <p className="text-sm font-medium text-slate-700">
                     {uploading ? 'Enviando...' : 'Arraste ou clique para enviar'}
                   </p>
                   <p className="text-xs text-slate-500 mt-1">Max 10MB (PDF, XLSX, PNG)</p>
                </div>

                <div className="mt-4 space-y-2">
                   {files.map(file => (
                     <div key={file.id} className="flex items-center justify-between p-2 bg-slate-50 rounded border border-slate-100 text-sm">
                        <div className="flex items-center gap-2 overflow-hidden">
                           <FileText className="w-4 h-4 text-slate-400 flex-shrink-0" />
                           <span className="truncate max-w-[150px]" title={file.file_name}>{file.file_name}</span>
                        </div>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-6 w-6 text-slate-400 hover:text-red-500"
                          onClick={() => handleDeleteFile(file)}
                        >
                           <X className="w-3 h-3" />
                        </Button>
                     </div>
                   ))}
                   {files.length === 0 && (
                     <p className="text-xs text-center text-slate-400 py-2">Nenhum arquivo enviado.</p>
                   )}
                </div>
             </CardContent>
          </Card>
          
          <Card className="bg-blue-50 border-blue-100">
             <CardContent className="p-4">
                <div className="flex gap-3">
                   <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0" />
                   <div className="space-y-1">
                      <p className="text-sm font-medium text-blue-900">Sobre a Publicação</p>
                      <p className="text-xs text-blue-700 leading-relaxed">
                        Os itens marcados como "Ativo" aparecerão imediatamente no aplicativo do cliente. 
                        Use o botão "Rascunho" para preparar oportunidades sem revelar.
                      </p>
                   </div>
                </div>
             </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}