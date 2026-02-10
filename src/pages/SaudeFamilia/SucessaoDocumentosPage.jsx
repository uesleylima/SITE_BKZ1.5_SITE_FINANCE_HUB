
import React, { useState, useEffect } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { ArrowRight, FileText, Users, Scale, Folder, Upload, Trash2, ExternalLink } from 'lucide-react';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { saudeFamiliaService } from '@/services/saudeFamiliaService';
import { useToast } from '@/components/ui/use-toast';

const ChecklistCard = ({ title, description, icon: Icon, onClick, count }) => (
  <div className="sf-card rounded-xl p-6 flex flex-col justify-between">
    <div className="flex items-start gap-4">
      <div className="w-12 h-12 rounded-lg sf-icon-wrapper flex items-center justify-center flex-shrink-0">
        <Icon size={24} />
      </div>
      <div>
        <h3 className="text-lg font-bold sf-text-primary mb-1">{title}</h3>
        <p className="text-sm sf-text-secondary mb-4">{description}</p>
        <div className="text-xs font-semibold bg-slate-100 dark:bg-slate-700/50 text-slate-600 dark:text-slate-300 inline-block px-2 py-1 rounded">
           {count} Itens Cadastrados
        </div>
      </div>
    </div>
    <div className="mt-6 flex justify-end">
      <Button variant="outline" onClick={onClick} className="sf-btn-outline gap-2">
        Configurar <ArrowRight size={14} />
      </Button>
    </div>
  </div>
);

export default function SucessaoDocumentosPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [household, setHousehold] = useState(null);
  const [docs, setDocs] = useState([]);
  const [beneficiaries, setBeneficiaries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeModal, setActiveModal] = useState(null); // 'beneficiaries', 'documents'
  
  // Forms
  const [docFile, setDocFile] = useState(null);
  const [docTitle, setDocTitle] = useState('');
  const [docType, setDocType] = useState('Identidade');

  useEffect(() => {
     loadData();
  }, [user]);

  const loadData = async () => {
    if (!user) return;
    try {
       const hh = await saudeFamiliaService.getHousehold(user.id);
       setHousehold(hh);
       const [d, b] = await Promise.all([
          saudeFamiliaService.getDocuments(hh.id),
          saudeFamiliaService.getBeneficiaries(hh.id)
       ]);
       setDocs(d);
       setBeneficiaries(b);
    } catch (e) {
       console.error(e);
    } finally {
       setLoading(false);
    }
  };

  const handleUpload = async () => {
     if (!docFile || !docTitle) {
        toast({ title: "Erro", description: "Selecione um arquivo e dê um título." });
        return;
     }
     try {
        await saudeFamiliaService.uploadDocument(household.id, docFile, { title: docTitle, document_type: docType });
        toast({ title: "Sucesso", description: "Documento enviado." });
        setDocFile(null); setDocTitle('');
        loadData();
     } catch (e) {
        toast({ variant: "destructive", title: "Erro", description: "Falha no upload." });
     }
  };

  const handleDeleteDoc = async (id, path) => {
      try {
          await saudeFamiliaService.deleteDocument(id, path);
          toast({ title: "Removido", description: "Documento excluído." });
          loadData();
      } catch (e) {
          toast({ variant: "destructive", title: "Erro", description: "Falha ao excluir." });
      }
  };

  if (loading) return <DashboardLayout><div className="sf-text-primary">Carregando...</div></DashboardLayout>;

  return (
    <DashboardLayout>
      <div className="sf-bg-page min-h-screen p-6">
        <div className="max-w-6xl mx-auto space-y-10">
           <div>
               <h1 className="text-3xl font-bold sf-text-primary mb-2">Sucessão & Documentos</h1>
               <p className="sf-text-secondary">Centralize informações vitais para o futuro da sua família.</p>
           </div>

           <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <ChecklistCard 
                title="Beneficiários" 
                description="Defina quem recebe o quê em caso de ausência." 
                icon={Users} 
                count={beneficiaries.length}
                onClick={() => setActiveModal('beneficiaries')}
              />
              <ChecklistCard 
                title="Organização Documental" 
                description="Armazene cópias digitais seguras de documentos importantes." 
                icon={Folder} 
                count={docs.length}
                onClick={() => setActiveModal('documents')}
              />
              <ChecklistCard 
                title="Procurações" 
                description="Registre quem tem poderes legais para agir por você." 
                icon={Scale} 
                count={0}
                onClick={() => toast({ title: "Em breve", description: "Funcionalidade em desenvolvimento." })}
              />
               <ChecklistCard 
                title="Inventário de Contas" 
                description="Mapeie contas bancárias e digitais para facilidade de acesso." 
                icon={FileText} 
                count={0}
                onClick={() => toast({ title: "Em breve", description: "Funcionalidade em desenvolvimento." })}
              />
           </div>

           {/* Documents Modal / Subview (Simplified as inline section for now based on prompt flow) */}
           {activeModal === 'documents' && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
                 <div className="sf-modal-content rounded-2xl w-full max-w-3xl p-6 h-[80vh] flex flex-col border">
                    <div className="flex justify-between items-center mb-6 shrink-0">
                       <h2 className="text-2xl font-bold sf-text-primary">Documentos Digitais</h2>
                       <button onClick={() => setActiveModal(null)} className="sf-text-secondary hover:sf-text-primary"><span className="sr-only">Fechar</span>✕</button>
                    </div>
                    
                    <div className="flex-1 overflow-y-auto mb-6 pr-2 custom-scrollbar">
                        {docs.length === 0 ? (
                            <div className="text-center py-10 sf-text-muted border border-dashed border-slate-300 dark:border-slate-700 rounded-xl">
                                Nenhum documento armazenado.
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {docs.map(doc => (
                                    <div key={doc.id} className="flex items-center justify-between bg-slate-100 dark:bg-slate-800 p-4 rounded-lg border border-slate-200 dark:border-slate-700">
                                        <div className="flex items-center gap-3">
                                            <FileText className="text-blue-500" size={20} />
                                            <div>
                                                <p className="sf-text-primary font-medium">{doc.title}</p>
                                                <p className="text-xs sf-text-muted capitalize">{doc.document_type} • {new Date(doc.created_at).toLocaleDateString()}</p>
                                            </div>
                                        </div>
                                        <div className="flex gap-2">
                                            {/* In real app, generate signed URL here */}
                                            <button className="p-2 sf-text-secondary hover:sf-text-primary"><ExternalLink size={16} /></button> 
                                            <button onClick={() => handleDeleteDoc(doc.id, doc.file_path)} className="p-2 sf-text-secondary hover:text-red-500"><Trash2 size={16} /></button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="border-t border-slate-200 dark:border-slate-700 pt-6 shrink-0">
                        <h3 className="sf-text-primary font-bold mb-4">Upload de Novo Documento</h3>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                            <Input value={docTitle} onChange={e => setDocTitle(e.target.value)} placeholder="Título do Documento" className="sf-input" />
                            <select 
                               value={docType} onChange={e => setDocType(e.target.value)}
                               className="sf-input rounded-md px-3 text-sm h-10 w-full"
                            >
                               <option>Identidade</option>
                               <option>Apólice</option>
                               <option>Contrato</option>
                               <option>Testamento</option>
                               <option>Outro</option>
                            </select>
                            <Input type="file" onChange={e => setDocFile(e.target.files[0])} className="sf-input pt-1.5" />
                        </div>
                        <Button onClick={handleUpload} className="w-full sf-btn-primary"><Upload className="mr-2 h-4 w-4" /> Enviar Documento</Button>
                    </div>
                 </div>
              </div>
           )}
           
           {/* Beneficiaries Modal Placeholder */}
           {activeModal === 'beneficiaries' && (
               <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
                 <div className="sf-modal-content rounded-2xl w-full max-w-lg p-6 border">
                    <div className="flex justify-between items-center mb-6">
                       <h2 className="text-2xl font-bold sf-text-primary">Beneficiários</h2>
                       <button onClick={() => setActiveModal(null)} className="sf-text-secondary hover:sf-text-primary">✕</button>
                    </div>
                    <div className="text-center py-10 sf-text-muted">
                       <Users size={40} className="mx-auto mb-4 opacity-50" />
                       <p>Funcionalidade de gestão de beneficiários em implementação.</p>
                       <Button variant="outline" onClick={() => setActiveModal(null)} className="mt-4 sf-btn-outline">Fechar</Button>
                    </div>
                 </div>
              </div>
           )}

        </div>
      </div>
    </DashboardLayout>
  );
}
