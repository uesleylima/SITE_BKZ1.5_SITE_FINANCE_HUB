import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Search, MapPin, HeartHandshake as Handshake, Plus, ArrowRight } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { pipedriveService } from '@/services/pipedriveActivityService';
import { useToast } from '@/components/ui/use-toast';

const MOCK_PROFILES = [
  { id: 1, nome: 'Ricardo Silva', cargo: 'CEO @ TechCorp', local: 'São Paulo, SP', tipo: 'Investidor', tags: ['Tecnologia', 'Venture Capital'] },
  { id: 2, nome: 'Amanda Costa', cargo: 'Diretora @ AgroBiz', local: 'Goiânia, GO', tipo: 'Parceiro', tags: ['Agronegócio', 'Exportação'] },
  { id: 3, nome: 'Grupo Safra', cargo: 'Private Banking', local: 'São Paulo, SP', tipo: 'Institucional', tags: ['Financeiro'] },
];

const MOCK_OPPORTUNITIES = [
  { id: 1, titulo: 'Rodada Seed - Fintech', tipo: 'Investimento', descricao: 'Buscamos investidores estratégicos para expansão.', autor: 'Ricardo Silva' },
  { id: 2, titulo: 'Parceria Logística', tipo: 'Parceria', descricao: 'Procuramos parceiros para escoamento de safra no MT.', autor: 'Amanda Costa' },
];

export default function Networking() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [newOpp, setNewOpp] = useState({ titulo: '', descricao: '', tipo: 'Parceria' });
  
  const handleCreate = async () => {
     try {
       await pipedriveService.criarOportunidadeNetworking({
         userId: user.id,
         ...newOpp
       });
       toast({ title: "Oportunidade Publicada", description: "Visível para a rede selecionada." });
       setCreateOpen(false);
       setNewOpp({ titulo: '', descricao: '', tipo: 'Parceria' });
     } catch (e) {
       toast({ variant: "destructive", title: "Erro", description: "Falha ao publicar." });
     }
  };

  return (
    <Card className="w-full border-slate-200 shadow-sm bg-white">
      <CardHeader>
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
           <div>
              <CardTitle className="text-lg font-bold text-[#0B2859] flex items-center gap-2">
                 <Handshake className="w-5 h-5 text-[#C5A059]" />
                 NETWORKING
              </CardTitle>
              <CardDescription>Conecte-se com clientes e parceiros do ecossistema Safra.</CardDescription>
           </div>
           <Button size="sm" onClick={() => setCreateOpen(true)} className="bg-[#0B2859] text-white">
              <Plus className="w-4 h-4 mr-2" /> Publicar Oportunidade
           </Button>
        </div>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="conexoes" className="w-full">
           <TabsList className="mb-6 w-full md:w-auto grid grid-cols-2 md:inline-flex">
              <TabsTrigger value="conexoes">Buscar Conexões</TabsTrigger>
              <TabsTrigger value="oportunidades">Mural de Oportunidades</TabsTrigger>
           </TabsList>

           <TabsContent value="conexoes" className="space-y-6">
              <div className="relative">
                 <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                 <Input 
                   placeholder="Buscar por nome, cargo ou empresa..." 
                   value={searchTerm}
                   onChange={e => setSearchTerm(e.target.value)}
                   className="pl-10 h-10"
                 />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                 {MOCK_PROFILES.map(profile => (
                    <div key={profile.id} className="border border-slate-200 rounded-xl p-5 hover:border-[#0B2859] transition-colors bg-slate-50/50 hover:bg-white hover:shadow-md">
                       <div className="flex items-center gap-4 mb-4">
                          <div className="w-12 h-12 rounded-full bg-slate-200 flex items-center justify-center text-slate-500 font-bold text-lg">
                             {profile.nome.charAt(0)}
                          </div>
                          <div>
                             <h4 className="font-bold text-base text-slate-800 leading-tight">{profile.nome}</h4>
                             <p className="text-xs text-slate-500 mt-0.5">{profile.cargo}</p>
                          </div>
                       </div>
                       <div className="space-y-3 mb-5">
                          <div className="flex items-center gap-2 text-xs text-slate-500 bg-white p-2 rounded border border-slate-100">
                             <MapPin className="w-3.5 h-3.5 text-slate-400" /> {profile.local}
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                             {profile.tags.map(tag => (
                                <Badge key={tag} variant="secondary" className="text-[10px] h-6 px-2">{tag}</Badge>
                             ))}
                          </div>
                       </div>
                       <Button size="sm" variant="outline" className="w-full text-xs hover:bg-[#0B2859] hover:text-white transition-colors">Conectar</Button>
                    </div>
                 ))}
              </div>
           </TabsContent>

           <TabsContent value="oportunidades" className="space-y-4">
               <div className="grid grid-cols-1 gap-4">
                  {MOCK_OPPORTUNITIES.map(opp => (
                     <div key={opp.id} className="border border-slate-200 rounded-xl p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:bg-slate-50 transition-colors">
                        <div>
                           <div className="flex items-center gap-2 mb-2">
                              <Badge className="bg-[#0B2859] text-[10px] font-bold">{opp.tipo}</Badge>
                              <span className="text-xs text-slate-400">Publicado por {opp.autor}</span>
                           </div>
                           <h4 className="font-bold text-slate-800 text-lg">{opp.titulo}</h4>
                           <p className="text-sm text-slate-500 mt-1 max-w-2xl">{opp.descricao}</p>
                        </div>
                        <Button size="sm" variant="ghost" className="text-[#0B2859] whitespace-nowrap hover:bg-blue-50">
                           Tenho Interesse <ArrowRight className="w-4 h-4 ml-2" />
                        </Button>
                     </div>
                  ))}
               </div>
           </TabsContent>
        </Tabs>
      </CardContent>

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
         <DialogContent>
            <DialogHeader>
               <DialogTitle>Publicar Oportunidade</DialogTitle>
               <DialogDescription>Compartilhe uma oportunidade com a rede.</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
               <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase">Título</label>
                  <Input 
                     placeholder="Ex: Investimento em Startup de Logística" 
                     value={newOpp.titulo}
                     onChange={e => setNewOpp({...newOpp, titulo: e.target.value})}
                  />
               </div>
               <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase">Descrição</label>
                  <Textarea 
                     placeholder="Descreva o que você busca ou oferece..." 
                     value={newOpp.descricao}
                     onChange={e => setNewOpp({...newOpp, descricao: e.target.value})}
                     className="min-h-[100px]"
                  />
               </div>
            </div>
            <DialogFooter>
               <Button onClick={handleCreate} className="bg-[#0B2859] text-white">Publicar</Button>
            </DialogFooter>
         </DialogContent>
      </Dialog>
    </Card>
  );
}