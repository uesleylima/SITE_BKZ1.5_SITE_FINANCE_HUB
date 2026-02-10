
import React, { useState } from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Search, ChevronRight, AlertTriangle, FileText } from 'lucide-react';

const ALL_TIPS = [
    { id: 1, title: "Dependentes", category: "Deduções", risk: "low", content: "Incluir dependentes permite dedução de R$ 2.275,08 por pessoa, mas exige declarar todos os rendimentos deles." },
    { id: 2, title: "Despesas Médicas", category: "Saúde", risk: "medium", content: "Sem limite de valor. Inclui médicos, dentistas, psicólogos, fisioterapeutas, fonoaudiólogos, terapeutas ocupacionais e hospitais." },
    { id: 3, title: "Instrução", category: "Educação", risk: "low", content: "Limite individual de R$ 3.561,50. Válido para ensino infantil, fundamental, médio, superior e técnico." },
    { id: 4, title: "PGBL", category: "Previdência", risk: "low", content: "Dedução de até 12% da renda bruta tributável. O IR incide sobre o total no resgate." },
    { id: 5, title: "VGBL", category: "Previdência", risk: "low", content: "Não dedutível na declaração, mas IR incide apenas sobre rendimentos no resgate. Ideal para quem faz declaração simplificada." },
    { id: 6, title: "Isenção Ações", category: "Renda Variável", risk: "high", content: "Vendas de ações até R$ 20 mil no mês são isentas de IR para ganho de capital (exceto Day Trade)." },
    { id: 7, title: "FIIs", category: "Renda Variável", risk: "medium", content: "Rendimentos mensais de FIIs são geralmente isentos para pessoa física, mas ganho de capital na venda paga 20%." },
    { id: 8, title: "Carnê-Leão", category: "Autônomos", risk: "high", content: "Obrigatório para recebimentos de pessoas físicas ou do exterior. Deve ser pago mensalmente." },
    { id: 9, title: "Doações Incentivadas", category: "Social", risk: "low", content: "Você pode destinar até 6% do imposto devido para fundos da criança, adolescente e idoso." },
    { id: 10, title: "Imóvel Residencial", category: "Bens", risk: "medium", content: "Isenção de ganho de capital na venda de único imóvel até R$ 440 mil." },
    { id: 11, title: "Reforma de Imóvel", category: "Bens", risk: "low", content: "Benfeitorias comprovadas com nota fiscal aumentam o custo de aquisição e reduzem imposto futuro na venda." },
    { id: 12, title: "Malha Fina", category: "Risco", risk: "high", content: "Omissão de rendimentos e divergência médica são as principais causas de retenção na malha fina." },
];

export default function IrTipsDrawer({ open, onOpenChange }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(null);

  const categories = [...new Set(ALL_TIPS.map(t => t.category))];

  const filteredTips = ALL_TIPS.filter(tip => {
      const matchesSearch = tip.title.toLowerCase().includes(searchTerm.toLowerCase()) || tip.content.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = selectedCategory ? tip.category === selectedCategory : true;
      return matchesSearch && matchesCategory;
  });

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full sm:max-w-xl bg-slate-900 border-l border-slate-800 text-white p-0">
         <div className="h-full flex flex-col">
            <SheetHeader className="p-6 border-b border-slate-800">
                <SheetTitle className="text-white text-xl">Biblioteca de Dicas IR</SheetTitle>
                <SheetDescription className="text-slate-400">
                    Guia completo de oportunidades e regras fiscais.
                </SheetDescription>
                
                <div className="mt-4 space-y-3">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                        <Input 
                            placeholder="Buscar dica..." 
                            className="pl-9 bg-slate-800 border-slate-700 text-white focus-visible:ring-blue-500"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                        <Button 
                            variant="outline" 
                            size="sm" 
                            className={`border-slate-700 ${!selectedCategory ? 'bg-blue-600 border-blue-600 text-white' : 'text-slate-300 hover:text-white'}`}
                            onClick={() => setSelectedCategory(null)}
                        >
                            Todos
                        </Button>
                        {categories.map(cat => (
                            <Button 
                                key={cat}
                                variant="outline" 
                                size="sm" 
                                className={`border-slate-700 whitespace-nowrap ${selectedCategory === cat ? 'bg-blue-600 border-blue-600 text-white' : 'text-slate-300 hover:text-white'}`}
                                onClick={() => setSelectedCategory(cat)}
                            >
                                {cat}
                            </Button>
                        ))}
                    </div>
                </div>
            </SheetHeader>

            <ScrollArea className="flex-1 p-6">
                <div className="space-y-4">
                    {filteredTips.map((tip) => (
                        <div key={tip.id} className="bg-slate-800/40 border border-slate-700/50 rounded-lg p-4 hover:bg-slate-800/60 transition-colors">
                            <div className="flex justify-between items-start mb-2">
                                <h4 className="font-bold text-white">{tip.title}</h4>
                                <Badge variant="secondary" className="bg-slate-700 text-slate-300 hover:bg-slate-600">{tip.category}</Badge>
                            </div>
                            <p className="text-sm text-slate-400 leading-relaxed mb-4">{tip.content}</p>
                            
                            <div className="flex items-center justify-between pt-3 border-t border-slate-700/50">
                                <div className="flex items-center gap-2">
                                    {tip.risk === 'high' && <Badge variant="outline" className="border-red-500/30 text-red-400 bg-red-500/10 text-[10px]">Risco Alto</Badge>}
                                    <div className="flex items-center text-xs text-slate-500">
                                        <FileText className="w-3 h-3 mr-1" /> Regra 2024
                                    </div>
                                </div>
                                <Button size="sm" variant="ghost" className="h-8 text-blue-400 hover:text-blue-300">
                                    Simular Impacto <ChevronRight className="w-4 h-4 ml-1" />
                                </Button>
                            </div>
                        </div>
                    ))}
                    {filteredTips.length === 0 && (
                        <div className="text-center py-10 text-slate-500">
                            Nenhuma dica encontrada para sua busca.
                        </div>
                    )}
                </div>
            </ScrollArea>
         </div>
      </SheetContent>
    </Sheet>
  );
}
