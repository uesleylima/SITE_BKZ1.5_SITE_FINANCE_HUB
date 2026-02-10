
import React, { useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Trash2, Plus, User, Heart, Users } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import ToggleButton from '../ToggleButton';
import { cn } from '@/lib/utils';

export default function UnderstandingYouPhase1({ formData, onUpdate, onAddListItem, onRemoveListItem }) {
  const pessoal = formData?.nome_completo ? {
      nome: formData.nome_completo,
      cpf: formData.cpf,
      dataNascimento: formData.data_nascimento,
      estadoCivil: formData.estado_civil,
      telefone: formData.telefone,
      email: formData.email
  } : {
      // Fallback for when data hasn't been mapped from root yet or empty
      nome: '', cpf: '', dataNascimento: '', estadoCivil: 'Solteiro(a)', telefone: '', email: ''
  };
  
  // Mapping back to root level for updates, since hook uses flat structure for these
  const updatePessoal = (field, value) => {
      // Map friendly names to DB columns
      const map = {
          nome: 'nome_completo',
          cpf: 'cpf',
          dataNascimento: 'data_nascimento',
          estadoCivil: 'estado_civil',
          telefone: 'telefone',
          email: 'email'
      };
      onUpdate(map[field], value);
  };

  const conjuge = formData?.conjuge || { nome: '', cpf: '', dataNascimento: '', profissao: '' };
  const familia = formData?.familia || { 
      temFilhos: false, filhos: [], 
      paiVivo: true, nomePai: '', 
      maeViva: true, nomeMae: '', 
      temIrmaos: false, irmaos: [], 
      temOutrosDependentes: false, dependentes: [] 
  };

  const isMarried = pessoal.estadoCivil === 'Casado(a)' || pessoal.estadoCivil === 'União Estável';

  const calculateAge = (dob) => {
    if (!dob) return '';
    const birthDate = new Date(dob);
    const difference = Date.now() - birthDate.getTime();
    const ageDate = new Date(difference);
    return Math.abs(ageDate.getUTCFullYear() - 1970);
  };

  const handleAddFilho = () => {
    // Check if onAddListItem supports nested path, otherwise do manual update
    const novoFilho = { id: Date.now(), nome: '', dataNascimento: '', idade: '' };
    const novosFilhos = [...(familia.filhos || []), novoFilho];
    onUpdate('familia', { ...familia, filhos: novosFilhos, temFilhos: true });
  };

  const handleUpdateFilho = (index, field, value) => {
    const updatedFilhos = [...(familia.filhos || [])];
    updatedFilhos[index] = { ...updatedFilhos[index], [field]: value };
    
    if (field === 'dataNascimento') {
        updatedFilhos[index].idade = calculateAge(value);
    }
    
    onUpdate('familia', { ...familia, filhos: updatedFilhos });
  };
  
  const handleRemoveFilho = (index) => {
      const updatedFilhos = (familia.filhos || []).filter((_, i) => i !== index);
      onUpdate('familia', { ...familia, filhos: updatedFilhos });
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
      
      {/* Dados Pessoais */}
      <Card className="bg-slate-900/50 border-slate-800 p-6 space-y-6">
        <div className="flex items-center gap-3 mb-2 border-b border-slate-800 pb-4">
           <div className="p-2 bg-cyan-500/10 rounded-lg">
               <User className="w-5 h-5 text-cyan-400" />
           </div>
           <div>
               <h3 className="text-lg font-bold text-white">Dados Pessoais</h3>
               <p className="text-xs text-slate-400">Suas informações básicas de identificação</p>
           </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label className="text-slate-300 text-xs uppercase tracking-wide font-semibold">Nome Completo</Label>
            <Input 
              value={pessoal.nome || ''}
              onChange={(e) => updatePessoal('nome', e.target.value)}
              placeholder="Seu nome completo" 
              className="bg-slate-800 border-slate-700 text-white placeholder:text-slate-400 focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition-all h-11"
            />
          </div>
          <div className="space-y-2">
            <Label className="text-slate-300 text-xs uppercase tracking-wide font-semibold">CPF</Label>
            <Input 
              value={pessoal.cpf || ''}
              onChange={(e) => updatePessoal('cpf', e.target.value)}
              placeholder="000.000.000-00" 
              className="bg-slate-800 border-slate-700 text-white placeholder:text-slate-400 focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition-all h-11"
            />
          </div>
          <div className="space-y-2">
            <Label className="text-slate-300 text-xs uppercase tracking-wide font-semibold">Data de Nascimento</Label>
            <Input 
              type="date"
              value={pessoal.dataNascimento || ''}
              onChange={(e) => updatePessoal('dataNascimento', e.target.value)}
              className="bg-slate-800 border-slate-700 text-white placeholder:text-slate-400 focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition-all h-11"
            />
          </div>
          <div className="space-y-2">
             <Label className="text-slate-300 text-xs uppercase tracking-wide font-semibold">Estado Civil</Label>
             <select 
                value={pessoal.estadoCivil || ''}
                onChange={(e) => updatePessoal('estadoCivil', e.target.value)}
                className="w-full h-11 px-3 rounded-md bg-slate-800 border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/20 text-sm transition-all"
             >
                <option value="Solteiro(a)">Solteiro(a)</option>
                <option value="Casado(a)">Casado(a)</option>
                <option value="União Estável">União Estável</option>
                <option value="Divorciado(a)">Divorciado(a)</option>
                <option value="Viúvo(a)">Viúvo(a)</option>
             </select>
          </div>
          <div className="space-y-2">
            <Label className="text-slate-300 text-xs uppercase tracking-wide font-semibold">Telefone / WhatsApp</Label>
            <Input 
              value={pessoal.telefone || ''}
              onChange={(e) => updatePessoal('telefone', e.target.value)}
              placeholder="(00) 00000-0000" 
              className="bg-slate-800 border-slate-700 text-white placeholder:text-slate-400 focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition-all h-11"
            />
          </div>
          <div className="space-y-2">
            <Label className="text-slate-300 text-xs uppercase tracking-wide font-semibold">Email Principal</Label>
            <Input 
              type="email"
              value={pessoal.email || ''}
              onChange={(e) => updatePessoal('email', e.target.value)}
              placeholder="seu@email.com" 
              className="bg-slate-800 border-slate-700 text-white placeholder:text-slate-400 focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition-all h-11"
            />
          </div>
        </div>
      </Card>

      {/* Dados do Cônjuge - Condicional */}
      {isMarried && (
        <Card className="bg-slate-900/50 border-slate-800 p-6 space-y-6 animate-in fade-in slide-in-from-top-4">
          <div className="flex items-center gap-3 mb-2 border-b border-slate-800 pb-4">
             <div className="p-2 bg-pink-500/10 rounded-lg">
                <Heart className="w-5 h-5 text-pink-400" />
             </div>
             <div>
                 <h3 className="text-lg font-bold text-white">Dados do Cônjuge</h3>
                 <p className="text-xs text-slate-400">Informações do seu parceiro(a)</p>
             </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label className="text-slate-300 text-xs uppercase tracking-wide font-semibold">Nome do Cônjuge</Label>
              <Input 
                value={conjuge.nome || ''}
                onChange={(e) => onUpdate('conjuge', { ...conjuge, nome: e.target.value })}
                className="bg-slate-800 border-slate-700 text-white placeholder:text-slate-400 focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500 h-11"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-slate-300 text-xs uppercase tracking-wide font-semibold">CPF</Label>
              <Input 
                value={conjuge.cpf || ''}
                onChange={(e) => onUpdate('conjuge', { ...conjuge, cpf: e.target.value })}
                className="bg-slate-800 border-slate-700 text-white placeholder:text-slate-400 focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500 h-11"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-slate-300 text-xs uppercase tracking-wide font-semibold">Data de Nascimento</Label>
              <Input 
                type="date"
                value={conjuge.dataNascimento || ''}
                onChange={(e) => onUpdate('conjuge', { ...conjuge, dataNascimento: e.target.value })}
                className="bg-slate-800 border-slate-700 text-white placeholder:text-slate-400 focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500 h-11"
              />
            </div>
             <div className="space-y-2">
              <Label className="text-slate-300 text-xs uppercase tracking-wide font-semibold">Profissão</Label>
              <Input 
                value={conjuge.profissao || ''}
                onChange={(e) => onUpdate('conjuge', { ...conjuge, profissao: e.target.value })}
                className="bg-slate-800 border-slate-700 text-white placeholder:text-slate-400 focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500 h-11"
              />
            </div>
          </div>
        </Card>
      )}

      {/* Estrutura Familiar */}
      <Card className="bg-slate-900/50 border-slate-800 p-6 space-y-6">
        <div className="flex items-center gap-3 mb-2 border-b border-slate-800 pb-4">
           <div className="p-2 bg-yellow-500/10 rounded-lg">
               <Users className="w-5 h-5 text-yellow-400" />
           </div>
           <div>
               <h3 className="text-lg font-bold text-white">Estrutura Familiar</h3>
               <p className="text-xs text-slate-400">Composição da sua família e dependentes</p>
           </div>
        </div>

        {/* Filhos */}
        <div className="space-y-4">
            <div className="flex items-center justify-between bg-slate-800/30 border border-slate-700/50 p-3 rounded-lg">
                <div className="space-y-1">
                    <Label className="text-slate-200 font-medium">Possui Filhos?</Label>
                    <p className="text-xs text-slate-500">Dependentes financeiros ou não</p>
                </div>
                <ToggleButton 
                   value={familia.temFilhos}
                   onChange={(val) => onUpdate('familia', { ...familia, temFilhos: val })}
                />
            </div>

            {familia.temFilhos && (
                <div className="space-y-3 pl-4 border-l-2 border-slate-700/50 animate-in fade-in slide-in-from-top-2">
                    {(familia.filhos || []).map((filho, index) => (
                        <div key={index} className="flex gap-3 items-end p-3 bg-slate-800/30 rounded border border-slate-700/50 hover:border-slate-700 transition-all">
                            <div className="flex-1 space-y-1">
                                <Label className="text-[10px] uppercase text-slate-300 font-bold">Nome</Label>
                                <Input 
                                    value={filho.nome || ''}
                                    onChange={(e) => handleUpdateFilho(index, 'nome', e.target.value)}
                                    className="h-9 text-sm bg-slate-800 border-slate-700 text-white placeholder:text-slate-400 focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500"
                                    placeholder="Nome do filho(a)"
                                />
                            </div>
                            <div className="w-32 space-y-1">
                                <Label className="text-[10px] uppercase text-slate-300 font-bold">Nascimento</Label>
                                <Input 
                                    type="date"
                                    value={filho.dataNascimento || ''}
                                    onChange={(e) => handleUpdateFilho(index, 'dataNascimento', e.target.value)}
                                    className="h-9 text-sm bg-slate-800 border-slate-700 text-white placeholder:text-slate-400 focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500"
                                />
                            </div>
                            <div className="w-16 space-y-1">
                                <Label className="text-[10px] uppercase text-slate-300 font-bold">Idade</Label>
                                <div className="h-9 flex items-center justify-center bg-slate-800 border border-slate-700 rounded-md text-sm text-cyan-400 font-bold">
                                    {filho.idade || '-'}
                                </div>
                            </div>
                            <Button 
                                variant="ghost" 
                                size="icon"
                                className="h-9 w-9 text-slate-500 hover:text-red-400 hover:bg-red-500/10"
                                onClick={() => handleRemoveFilho(index)}
                            >
                                <Trash2 className="w-4 h-4" />
                            </Button>
                        </div>
                    ))}
                    <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={handleAddFilho}
                        className="w-full border-dashed border-slate-700 bg-transparent text-slate-400 hover:text-cyan-400 hover:border-cyan-500/50 hover:bg-cyan-500/5"
                    >
                        <Plus className="w-4 h-4 mr-2" /> Adicionar Filho
                    </Button>
                </div>
            )}
        </div>

        <Separator className="bg-slate-700/50" />

        {/* Pais */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
                 <div className="flex items-center justify-between bg-slate-800/30 border border-slate-700/50 p-3 rounded-lg">
                    <Label className="text-slate-200 font-medium">Mãe Viva?</Label>
                    <ToggleButton 
                       value={familia.maeViva}
                       onChange={(val) => onUpdate('familia', { ...familia, maeViva: val })}
                    />
                 </div>
                 {familia.maeViva && (
                    <div className="space-y-2 animate-in fade-in slide-in-from-top-2">
                        <Label className="text-slate-300 text-xs">Nome da Mãe</Label>
                        <Input 
                          value={familia.nomeMae || ''}
                          onChange={(e) => onUpdate('familia', { ...familia, nomeMae: e.target.value })}
                          className="bg-slate-800 border-slate-700 text-white placeholder:text-slate-400 focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 h-10" 
                        />
                    </div>
                 )}
            </div>

            <div className="space-y-4">
                 <div className="flex items-center justify-between bg-slate-800/30 border border-slate-700/50 p-3 rounded-lg">
                    <Label className="text-slate-200 font-medium">Pai Vivo?</Label>
                    <ToggleButton 
                       value={familia.paiVivo}
                       onChange={(val) => onUpdate('familia', { ...familia, paiVivo: val })}
                    />
                 </div>
                 {familia.paiVivo && (
                    <div className="space-y-2 animate-in fade-in slide-in-from-top-2">
                         <Label className="text-slate-300 text-xs">Nome do Pai</Label>
                        <Input 
                          value={familia.nomePai || ''}
                          onChange={(e) => onUpdate('familia', { ...familia, nomePai: e.target.value })}
                          className="bg-slate-800 border-slate-700 text-white placeholder:text-slate-400 focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 h-10" 
                        />
                    </div>
                 )}
            </div>
        </div>

        <Separator className="bg-slate-700/50" />

        {/* Irmãos e Outros Dependentes */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
                <div className="flex items-center justify-between bg-slate-800/30 border border-slate-700/50 p-3 rounded-lg">
                    <Label className="text-slate-200 font-medium">Possui Irmãos?</Label>
                    <ToggleButton 
                       value={familia.temIrmaos}
                       onChange={(val) => onUpdate('familia', { ...familia, temIrmaos: val })}
                    />
                </div>
                {familia.temIrmaos && (
                    <div className="space-y-2 pl-3 border-l-2 border-slate-700/50">
                         {(familia.irmaos || []).map((irmao, idx) => (
                             <div key={idx} className="flex gap-2">
                                <Input 
                                    placeholder="Nome do irmão(ã)" 
                                    value={irmao.nome || ''}
                                    onChange={(e) => {
                                        const updated = [...(familia.irmaos || [])];
                                        updated[idx] = { ...updated[idx], nome: e.target.value };
                                        onUpdate('familia', { ...familia, irmaos: updated });
                                    }}
                                    className="h-10 text-sm bg-slate-800 border-slate-700 text-white placeholder:text-slate-400 focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500"
                                />
                                <Button size="icon" variant="ghost" className="h-10 w-10 border border-slate-700 text-slate-500 hover:text-red-400 hover:bg-red-500/10" onClick={() => {
                                     const updated = (familia.irmaos || []).filter((_, i) => i !== idx);
                                     onUpdate('familia', { ...familia, irmaos: updated });
                                }}>
                                    <Trash2 className="w-4 h-4" />
                                </Button>
                             </div>
                         ))}
                         <Button size="sm" variant="ghost" className="w-full text-xs text-cyan-400 hover:text-cyan-300 hover:bg-cyan-950/30" onClick={() => {
                             const updated = [...(familia.irmaos || []), { nome: '' }];
                             onUpdate('familia', { ...familia, irmaos: updated });
                         }}>
                             <Plus className="w-3 h-3 mr-1" /> Adicionar Irmão
                         </Button>
                    </div>
                )}
            </div>

            <div className="space-y-4">
                <div className="flex items-center justify-between bg-slate-800/30 border border-slate-700/50 p-3 rounded-lg">
                    <Label className="text-slate-200 font-medium">Outros Dependentes?</Label>
                    <ToggleButton 
                       value={familia.temOutrosDependentes}
                       onChange={(val) => onUpdate('familia', { ...familia, temOutrosDependentes: val })}
                    />
                </div>
                {familia.temOutrosDependentes && (
                    <div className="space-y-2 pl-3 border-l-2 border-slate-700/50">
                         {(familia.dependentes || []).map((dep, idx) => (
                             <div key={idx} className="flex gap-2">
                                <Input 
                                    placeholder="Nome" 
                                    value={dep.nome || ''}
                                    onChange={(e) => {
                                        const updated = [...(familia.dependentes || [])];
                                        updated[idx] = { ...updated[idx], nome: e.target.value };
                                        onUpdate('familia', { ...familia, dependentes: updated });
                                    }}
                                    className="h-10 text-sm bg-slate-800 border-slate-700 text-white placeholder:text-slate-400 focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 flex-1"
                                />
                                <Input 
                                    placeholder="Relação" 
                                    value={dep.relacao || ''}
                                    onChange={(e) => {
                                        const updated = [...(familia.dependentes || [])];
                                        updated[idx] = { ...updated[idx], relacao: e.target.value };
                                        onUpdate('familia', { ...familia, dependentes: updated });
                                    }}
                                    className="h-10 text-sm bg-slate-800 border-slate-700 text-white placeholder:text-slate-400 focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 w-24"
                                />
                                <Button size="icon" variant="ghost" className="h-10 w-10 border border-slate-700 text-slate-500 hover:text-red-400 hover:bg-red-500/10" onClick={() => {
                                     const updated = (familia.dependentes || []).filter((_, i) => i !== idx);
                                     onUpdate('familia', { ...familia, dependentes: updated });
                                }}>
                                    <Trash2 className="w-4 h-4" />
                                </Button>
                             </div>
                         ))}
                         <Button size="sm" variant="ghost" className="w-full text-xs text-cyan-400 hover:text-cyan-300 hover:bg-cyan-950/30" onClick={() => {
                             const updated = [...(familia.dependentes || []), { nome: '', relacao: '' }];
                             onUpdate('familia', { ...familia, dependentes: updated });
                         }}>
                             <Plus className="w-3 h-3 mr-1" /> Adicionar Dependente
                         </Button>
                    </div>
                )}
            </div>
        </div>

      </Card>
    </div>
  );
}
