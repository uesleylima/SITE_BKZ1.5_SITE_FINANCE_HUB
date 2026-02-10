import React from 'react';
import { motion } from 'framer-motion';
import { formatBRL } from '@/utils/currency';
import { 
  TrendingUp, Coins, PieChart, ShieldCheck, DollarSign, Gift, Clock,
  Home, ShoppingCart, CreditCard, AlertTriangle, TrendingDown
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { 
  calcularGeracaoCaixa, 
  calcularTaxaPoupanca, 
  calcularIndiceGastos, 
  calcularMargemSeguranca,
  calcularBreakdownReceitas,
  calcularBreakdownGastos
} from '@/utils/financasUtils';
import { CATEGORIAS_RECEITAS, CATEGORIAS_GASTOS } from '@/utils/financasConstants';

export default function BalancaVisual({ totalReceitas, totalGastos, onOtimizar, dados }) {
  const geracaoCaixa = calcularGeracaoCaixa(totalReceitas, totalGastos);
  const isPositive = geracaoCaixa >= 0;
  
  const taxaPoupanca = calcularTaxaPoupanca(geracaoCaixa, totalReceitas);
  const indiceGastos = calcularIndiceGastos(totalGastos, totalReceitas);
  const margemSeguranca = calcularMargemSeguranca(geracaoCaixa, totalReceitas);

  const breakdownReceitas = calcularBreakdownReceitas(dados?.receitas);
  const breakdownGastos = calcularBreakdownGastos(dados?.gastos);

  const sum = totalReceitas + totalGastos || 1;
  const diff = totalReceitas - totalGastos;
  
  // Percentuais para bolhas e rotação
  const percentualReceita = (totalReceitas / sum) * 100;
  const percentualGastos = (totalGastos / sum) * 100;
  
  // Tamanho dinâmico das bolhas (20px a 80px)
  const tamanhoReceita = 20 + (percentualReceita / 100) * 60;
  const tamanhoGastos = 20 + (percentualGastos / 100) * 60;

  // Lógica de rotação corrigida: Mais pesado (valor maior) desce.
  // Receitas (Esquerda) > Gastos (Direita) -> Esquerda desce -> Rotação Negativa (CCW)
  // Gastos (Direita) > Receitas (Esquerda) -> Direita desce -> Rotação Positiva (CW)
  const percentualDiff = (Math.abs(diff) / sum) * 100;
  const rotationMagnitude = Math.min(percentualDiff * 0.5, 25); // Limitando a 25 graus
  const rotation = diff > 0 ? -rotationMagnitude : rotationMagnitude;

  const iconMap = {
    receitas: { fixas: DollarSign, variaveis: TrendingUp, extraordinarias: Gift, futuras: Clock },
    gastos: { fixos: Home, variaveis: ShoppingCart, financeiros: CreditCard, urgencia: AlertTriangle }
  };

  return (
    <div className="h-full flex flex-col items-center py-6 px-4 bg-slate-50 rounded-xl border border-slate-200 relative overflow-hidden shadow-inner">
      <div className="absolute top-0 left-0 w-full h-full opacity-30 pointer-events-none">
         <div className="absolute top-[-50px] left-[-50px] w-64 h-64 bg-emerald-200/50 rounded-full blur-3xl" />
         <div className="absolute bottom-[-50px] right-[-50px] w-64 h-64 bg-rose-200/50 rounded-full blur-3xl" />
      </div>

      <div className="w-full grid grid-cols-3 gap-3 mb-6 relative z-10">
         <div className="bg-white p-3 rounded-xl shadow-sm border border-emerald-100 flex flex-col items-center justify-center">
            <div className="flex items-center gap-1 mb-1">
                <Coins className="w-3 h-3 text-emerald-500" />
                <p className="text-[10px] text-slate-500 font-bold uppercase">Poupança</p>
            </div>
            <p className={`text-lg font-black ${isPositive ? 'text-emerald-600' : 'text-rose-600'}`}>
                {taxaPoupanca.toFixed(0)}%
            </p>
         </div>
         <div className="bg-white p-3 rounded-xl shadow-sm border border-rose-100 flex flex-col items-center justify-center">
            <div className="flex items-center gap-1 mb-1">
                <PieChart className="w-3 h-3 text-rose-500" />
                <p className="text-[10px] text-slate-500 font-bold uppercase">Gastos</p>
            </div>
            <p className={`text-lg font-black ${indiceGastos > 90 ? 'text-rose-600' : 'text-slate-700'}`}>
                {indiceGastos.toFixed(0)}%
            </p>
         </div>
         <div className="bg-white p-3 rounded-xl shadow-sm border border-blue-100 flex flex-col items-center justify-center">
            <div className="flex items-center gap-1 mb-1">
                <ShieldCheck className="w-3 h-3 text-blue-500" />
                <p className="text-[10px] text-slate-500 font-bold uppercase">Margem</p>
            </div>
            <p className={`text-lg font-black ${margemSeguranca < 10 ? 'text-rose-600' : 'text-blue-600'}`}>
                {margemSeguranca.toFixed(0)}%
            </p>
         </div>
      </div>

      <div className="flex-1 w-full flex flex-col items-center justify-center relative min-h-[220px]">
        <motion.div 
            key={isPositive ? 'pos' : 'neg'}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`mb-10 px-4 py-1.5 rounded-full text-xs font-bold shadow-sm border ${
                Math.abs(diff) < 100 ? 'bg-slate-100 text-slate-600 border-slate-200' :
                isPositive ? 'bg-emerald-100 text-emerald-700 border-emerald-200' : 
                'bg-rose-100 text-rose-700 border-rose-200'
            }`}
        >
            {Math.abs(diff) < 100 ? "Você está no equilíbrio ⚖️" :
             isPositive ? "Você está gerando caixa! 🎉" : 
             "Você está perdendo dinheiro 😞"}
        </motion.div>

        {/* Balança */}
        <motion.div 
            className="relative w-64 h-3 bg-slate-800 rounded-full flex items-center justify-between shadow-2xl"
            animate={{ rotate: rotation }}
            transition={{ type: "spring", stiffness: 50, damping: 12 }}
        >
            {/* Lado Esquerdo - Receitas */}
            <div className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-1/2 flex flex-col items-center">
                <motion.div 
                    className="rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 shadow-[0_10px_20px_rgba(16,185,129,0.3)] border-4 border-white flex flex-col items-center justify-center z-10"
                    animate={{ width: tamanhoReceita, height: tamanhoReceita }}
                    transition={{ duration: 0.5 }}
                >
                   <DollarSign className="text-white" style={{ width: tamanhoReceita * 0.4, height: tamanhoReceita * 0.4 }} />
                </motion.div>
                
                {/* Legenda Receitas */}
                <motion.div 
                    className="absolute top-full mt-2 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-md shadow-sm border border-emerald-100 text-center min-w-[80px]"
                    animate={{ rotate: -rotation }} // Contra-rotacionar texto para manter horizontal
                >
                    <p className="text-[10px] font-bold text-emerald-700">{formatBRL(totalReceitas)}</p>
                    <p className="text-[8px] text-slate-500 font-semibold">({percentualReceita.toFixed(0)}%)</p>
                </motion.div>

                {/* Haste Visual */}
                <div className="h-20 w-1 bg-slate-300 -mt-10 -z-10 absolute top-1/2 left-1/2 -translate-x-1/2" />
            </div>

            {/* Lado Direito - Gastos */}
            <div className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 flex flex-col items-center">
                 <motion.div 
                    className="rounded-full bg-gradient-to-br from-rose-400 to-rose-600 shadow-[0_10px_20px_rgba(244,63,94,0.3)] border-4 border-white flex flex-col items-center justify-center z-10"
                    animate={{ width: tamanhoGastos, height: tamanhoGastos }}
                    transition={{ duration: 0.5 }}
                >
                   <TrendingDown className="text-white" style={{ width: tamanhoGastos * 0.4, height: tamanhoGastos * 0.4 }} />
                </motion.div>

                {/* Legenda Gastos */}
                <motion.div 
                    className="absolute top-full mt-2 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-md shadow-sm border border-rose-100 text-center min-w-[80px]"
                    animate={{ rotate: -rotation }} // Contra-rotacionar texto para manter horizontal
                >
                    <p className="text-[10px] font-bold text-rose-700">{formatBRL(totalGastos)}</p>
                    <p className="text-[8px] text-slate-500 font-semibold">({percentualGastos.toFixed(0)}%)</p>
                </motion.div>

                {/* Haste Visual */}
                <div className="h-20 w-1 bg-slate-300 -mt-10 -z-10 absolute top-1/2 left-1/2 -translate-x-1/2" />
            </div>
            
            {/* Pivô Central */}
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 bg-slate-600 rounded-full border-2 border-slate-400 z-20" />
        </motion.div>

        {/* Base da Balança */}
        <div className="mt-[-2px]">
             <svg width="100" height="60" viewBox="0 0 100 60">
                <path d="M50 0 L100 60 L0 60 Z" fill="#1e293b" />
             </svg>
        </div>
      </div>

      {/* Breakdown Visualization */}
      <div className="w-full grid grid-cols-2 gap-4 mb-6 relative z-10 mt-6">
        {/* Receitas Breakdown */}
        <div className="bg-white rounded-xl p-4 shadow-sm border border-emerald-100">
          <h4 className="text-xs font-bold text-emerald-700 mb-3 uppercase flex items-center gap-1">
            <TrendingUp className="w-3 h-3" /> Receitas
          </h4>
          <div className="space-y-2">
            {Object.entries(CATEGORIAS_RECEITAS).map(([catId, catData]) => {
              const valor = breakdownReceitas[catId] || 0;
              const percent = totalReceitas > 0 ? (valor / totalReceitas * 100) : 0;
              const IconComponent = iconMap.receitas[catId];
              return (
                <div key={catId} className="flex items-center gap-2">
                  <IconComponent className={`w-3 h-3 text-${catData.cor}`} />
                  <div className="flex-1">
                    <div className="flex justify-between text-[10px] mb-1">
                      <span className="text-slate-600 font-medium">{catData.nome}</span>
                      <span className="text-slate-700 font-bold">{percent.toFixed(0)}%</span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-1.5">
                      <div className={`bg-${catData.cor} h-1.5 rounded-full transition-all`} style={{ width: `${percent}%` }} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Gastos Breakdown */}
        <div className="bg-white rounded-xl p-4 shadow-sm border border-rose-100">
          <h4 className="text-xs font-bold text-rose-700 mb-3 uppercase flex items-center gap-1">
            <CreditCard className="w-3 h-3" /> Gastos
          </h4>
          <div className="space-y-2">
            {Object.entries(CATEGORIAS_GASTOS).map(([catId, catData]) => {
              const valor = breakdownGastos[catId] || 0;
              const percent = totalGastos > 0 ? (valor / totalGastos * 100) : 0;
              const IconComponent = iconMap.gastos[catId];
              return (
                <div key={catId} className="flex items-center gap-2">
                  <IconComponent className={`w-3 h-3 text-${catData.cor}`} />
                  <div className="flex-1">
                    <div className="flex justify-between text-[10px] mb-1">
                      <span className="text-slate-600 font-medium">{catData.nome}</span>
                      <span className="text-slate-700 font-bold">{percent.toFixed(0)}%</span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-1.5">
                      <div className={`bg-${catData.cor} h-1.5 rounded-full transition-all`} style={{ width: `${percent}%` }} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="w-full bg-white rounded-2xl shadow-lg border border-slate-200 p-6 text-center relative z-20 overflow-hidden">
         {isPositive && (
             <div className="absolute inset-0 bg-emerald-50 opacity-50 animate-pulse" />
         )}

         <div className="relative z-10">
            <h3 className="text-slate-500 font-bold uppercase tracking-widest text-xs mb-2">Geração de Caixa Mensal</h3>
            
            <motion.div 
                key={geracaoCaixa}
                initial={{ scale: 0.9 }}
                animate={{ scale: 1 }}
                className={`text-4xl font-black mb-2 flex items-center justify-center gap-2 ${isPositive ? 'text-emerald-600' : 'text-rose-600'}`}
            >
                {isPositive ? '+' : ''}{formatBRL(geracaoCaixa)}
            </motion.div>

            <div className="grid grid-cols-2 gap-3 text-left bg-slate-50 p-3 rounded-lg border border-slate-100 mb-4">
                <div className="flex flex-col">
                    <span className="text-[10px] font-bold text-slate-400 uppercase">Em 1 Ano</span>
                    <span className={`font-bold ${isPositive ? 'text-emerald-600' : 'text-rose-600'}`}>
                        {formatBRL(geracaoCaixa * 12)}
                    </span>
                </div>
                <div className="flex flex-col border-l border-slate-200 pl-3">
                    <span className="text-[10px] font-bold text-slate-400 uppercase">Em 5 Anos</span>
                    <span className={`font-bold ${isPositive ? 'text-emerald-600' : 'text-rose-600'}`}>
                        {formatBRL(geracaoCaixa * 60)}
                    </span>
                </div>
            </div>

            <Button 
                className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold h-11 shadow-lg shadow-slate-200"
                onClick={onOtimizar}
            >
                <TrendingUp className="w-4 h-4 mr-2" />
                Otimizar Caixa Agora
            </Button>
         </div>
      </div>

    </div>
  );
}