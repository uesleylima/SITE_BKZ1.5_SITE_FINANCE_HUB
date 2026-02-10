import React from 'react';
import { Link } from 'react-router-dom';

export default function GridPrimeirosPassos() {
  const steps = [
    {
      id: 1,
      title: "1. DIAGNÓSTICO",
      desc: "Entenda sua situação",
      imgAlt: "Pessoa analisando gráficos financeiros em um tablet",
      path: "/financas/dashboard"
    },
    {
      id: 2,
      title: "2. PERFIL",
      desc: "Seu estilo investidor",
      imgAlt: "Homem de negócios confiante olhando para o horizonte",
      path: "/entendendo-voce"
    },
    {
      id: 3,
      title: "3. METAS",
      desc: "Defina seus objetivos",
      imgAlt: "Alvo com uma flecha no centro sobre mesa de escritório",
      path: "/metas-objetivos"
    },
    {
      id: 4,
      title: "4. ESTRATÉGIA",
      desc: "O plano ideal",
      imgAlt: "Peças de xadrez dispostas estrategicamente em tabuleiro",
      path: "/planejamento"
    },
    {
      id: 5,
      title: "5. APORTE",
      desc: "Comece a investir",
      imgAlt: "Mão colocando moeda em cofrinho de porco dourado",
      path: "/investimentos"
    },
    {
      id: 6,
      title: "6. EVOLUÇÃO",
      desc: "Acompanhe resultados",
      imgAlt: "Gráfico financeiro em ascensão com seta verde",
      path: "/dashboard"
    }
  ];

  return (
    <div className="grid grid-cols-2 gap-2 p-1 pr-3">
      {steps.map((step) => (
        <Link 
          key={step.id} 
          to={step.path}
          className="group relative flex flex-col items-center p-2 rounded-lg bg-white border border-slate-200 hover:border-blue-400 hover:shadow-md transition-all text-center no-underline"
        >
          <div className="w-full aspect-video mb-2 rounded-md overflow-hidden bg-slate-100 relative shadow-inner">
             <img 
               alt={step.imgAlt} 
               className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110 opacity-90 group-hover:opacity-100"
              src="https://images.unsplash.com/photo-1697119317868-72a1c1517bde" />
             <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          </div>
          <h4 className="text-[10px] font-bold text-slate-800 uppercase tracking-wide mb-0.5 group-hover:text-blue-700 transition-colors">{step.title}</h4>
          <p className="text-[9px] text-slate-500 leading-tight">{step.desc}</p>
        </Link>
      ))}
    </div>
  );
}