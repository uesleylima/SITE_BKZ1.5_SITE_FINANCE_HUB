
import React from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle2, Circle, ArrowRight, ShieldCheck, Search } from 'lucide-react';

export default function IrOpportunitiesEmpty() {
  const commonItems = [
    { label: 'Rendimentos', status: 'checked' },
    { label: 'Dependentes', status: 'unchecked' },
    { label: 'Despesas Médicas', status: 'unchecked' },
    { label: 'Dados Bancários', status: 'checked' },
  ];

  const genericOpportunities = [
    { title: 'Dedução por Dependente', desc: 'R$ 2.275,08 por dependente legal.' },
    { title: 'PGBL Otimizado', desc: 'Até 12% da renda bruta dedutível.' },
    { title: 'Despesas com Saúde', desc: 'Sem limite de teto para deduções.' },
    { title: 'Livro Caixa', desc: 'Essencial para profissionais liberais.' },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <Card className="bg-slate-800/30 border-slate-700/50 p-8 rounded-xl text-center">
        <div className="w-16 h-16 bg-green-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
            <ShieldCheck className="w-8 h-8 text-green-400" />
        </div>
        <h3 className="text-xl font-bold text-white mb-2">Tudo Limpo por Aqui!</h3>
        <p className="text-slate-400 max-w-lg mx-auto mb-6">
            Não encontramos inconsistências críticas ou oportunidades óbvias perdidas com os dados atuais. Isso é um ótimo sinal!
        </p>
        
        <div className="flex justify-center gap-4 flex-wrap mb-8">
            {commonItems.map((item, idx) => (
                <div key={idx} className="flex items-center gap-2 bg-slate-900/50 px-3 py-1.5 rounded-full border border-slate-800">
                    {item.status === 'checked' ? (
                        <CheckCircle2 className="w-4 h-4 text-green-500" />
                    ) : (
                        <Circle className="w-4 h-4 text-slate-500" />
                    )}
                    <span className="text-sm text-slate-300">{item.label}</span>
                </div>
            ))}
        </div>
        
        <Button variant="outline" className="border-slate-600 text-slate-300 hover:text-white hover:bg-slate-700">
            <Search className="w-4 h-4 mr-2" /> Fazer nova varredura completa
        </Button>
      </Card>

      <div>
          <h4 className="text-lg font-bold text-white mb-4 pl-1">Oportunidades Comuns que Você Pode Explorar</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {genericOpportunities.map((opp, idx) => (
                  <div key={idx} className="bg-slate-800/20 border border-slate-700/30 p-4 rounded-lg flex justify-between items-center hover:bg-slate-800/40 transition-colors cursor-pointer group">
                      <div>
                          <p className="font-bold text-slate-200">{opp.title}</p>
                          <p className="text-sm text-slate-500">{opp.desc}</p>
                      </div>
                      <Button size="sm" variant="ghost" className="text-slate-400 group-hover:text-blue-400">
                          <ArrowRight className="w-4 h-4" />
                      </Button>
                  </div>
              ))}
          </div>
      </div>
    </div>
  );
}
