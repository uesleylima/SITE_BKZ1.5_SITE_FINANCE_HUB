
import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ArrowRight, Receipt, FileCheck, BrainCircuit, Heart, BookOpen, Building, PiggyBank, CheckCircle2, AlertCircle } from 'lucide-react';
import IrWizard from './IrInteligente/IrWizard';
import { useIrInteligente } from '@/hooks/useIrInteligente';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import IrTipOfDay from '@/components/ir/IrTipOfDay';

const ProgressRing = ({ radius, stroke, progress }) => {
  const normalizedRadius = radius - stroke * 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  return (
    <div className="relative flex items-center justify-center">
      <svg height={radius * 2} width={radius * 2} className="transform -rotate-90">
        <circle
          stroke="rgba(30, 41, 59, 0.5)"
          strokeWidth={stroke}
          fill="transparent"
          r={normalizedRadius}
          cx={radius}
          cy={radius}
        />
        <circle
          stroke="url(#gradient)"
          strokeWidth={stroke}
          strokeDasharray={circumference + ' ' + circumference}
          style={{ strokeDashoffset, transition: 'stroke-dashoffset 0.5s ease-in-out' }}
          strokeLinecap="round"
          fill="transparent"
          r={normalizedRadius}
          cx={radius}
          cy={radius}
        />
        <defs>
          <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#3b82f6" />
            <stop offset="100%" stopColor="#8b5cf6" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute text-center">
        <span className="text-2xl font-bold text-white">{Math.round(progress)}%</span>
      </div>
    </div>
  );
};

const OpportunityMapCard = ({ icon: Icon, title, status, value, colorClass }) => (
    <div className="bg-slate-900/50 rounded-lg p-3 border border-slate-800 flex items-center justify-between hover:border-slate-700 transition-colors">
        <div className="flex items-center gap-3">
            <div className={`p-2 rounded-md ${colorClass} bg-opacity-20`}>
                <Icon size={16} className={colorClass.replace('bg-', 'text-')} />
            </div>
            <div>
                <p className="text-sm font-medium text-white">{title}</p>
                <p className="text-xs text-slate-500">{status}</p>
            </div>
        </div>
        {value && <span className="text-xs font-bold text-slate-300">{value}</span>}
    </div>
);

export default function IrInteligente() {
  const [showWizard, setShowWizard] = useState(false);
  const { completude, incomes, deductions, assets, dependents, syncAllSources } = useIrInteligente();
  const { user } = useAuth();

  // Task 9: Sync on Mount
  useEffect(() => {
    if (user && !showWizard) {
        // Trigger initial sync quietly
        syncAllSources().catch(console.error);
    }
  }, [user, showWizard, syncAllSources]);

  const getDynamicChips = () => {
    const chips = [];
    const hasIncomes = incomes && incomes.length > 0;
    const hasDeductions = deductions && deductions.length > 0;
    const hasAssets = assets && assets.length > 0;
    const healthDeductions = deductions?.some(d => d.category === 'health');

    if (dependents && dependents.length > 0) {
        chips.push({ label: `${dependents.length} Dependentes`, color: "text-blue-400 bg-blue-500/10" });
    }
    if (hasIncomes && !hasDeductions) {
        chips.push({ label: "Deduções não aproveitadas", color: "text-yellow-400 bg-yellow-500/10" });
    }
    if (hasAssets) {
        chips.push({ label: `${assets.length} Bens Identificados`, color: "text-purple-400 bg-purple-500/10" });
    }
    if (healthDeductions) {
        chips.push({ label: "Saúde Sincronizada", color: "text-green-400 bg-green-500/10" });
    }
    
    if(chips.length === 0) {
         chips.push({ label: "Analisando perfil...", color: "text-slate-400 bg-slate-500/10" });
    }
    
    return chips;
  };

  const dynamicChips = getDynamicChips();

  return (
    <div className="w-full relative z-10 min-h-screen bg-[#050815]">
         {/* Hero Section */}
         <section className="relative w-full overflow-hidden pt-32 pb-24 px-6 bg-[radial-gradient(circle_at_70%_18%,rgba(37,99,235,0.22)_0%,transparent_55%),linear-gradient(135deg,#050815_0%,#02040D_55%,#050815_100%)] after:content-[''] after:absolute after:inset-x-0 after:bottom-0 after:h-px after:bg-gradient-to-r after:from-transparent after:via-white/10 after:to-transparent">
             <div
               className="
                 absolute inset-0
                 bg-[url('https://images.unsplash.com/photo-1611450206852-05ef18194716')]
                 bg-no-repeat bg-center bg-cover
                 opacity-[0.18]
                 pointer-events-none
                 mix-blend-screen
                 [filter:brightness(1.05)_contrast(1.10)_saturate(1.20)]
               "
             />
             <div className="absolute inset-0 bg-gradient-to-r from-[#02040D]/85 via-[#02040D]/55 to-[#02040D]/30 pointer-events-none" />
             <div className="absolute right-[6%] top-[12%] w-[520px] h-[520px] bg-[radial-gradient(circle,rgba(37,99,235,0.18)_0%,transparent_60%)] blur-3xl pointer-events-none"></div>

             <div className="relative z-10 max-w-6xl mx-auto">
                 <div className="max-w-2xl">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-bold mb-6">
                        <BrainCircuit size={14} /> NOVO MÓDULO
                    </div>
                    
                    <h1 className="text-6xl font-bold text-white mb-2 leading-tight tracking-tight">
                        IR Inteligente <span className="text-blue-500">.</span>
                    </h1>
                    
                    <p className="text-xs text-slate-400 italic mt-3 mb-4">
                        Todas as recomendações devem ser validadas com seu contador ou assessor fiscal.
                    </p>
                    
                    <p className="text-lg text-slate-300 leading-relaxed mb-8 max-w-xl">
                        Transforme sua declaração de obrigação em oportunidade. Consolidamos seus dados financeiros para maximizar restituições e garantir compliance legal automaticamente.
                    </p>

                    <div className="flex flex-wrap gap-4 mt-8">
                         <Button 
                            onClick={() => setShowWizard(true)}
                            className="px-6 py-3 h-auto bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold rounded-full shadow-lg hover:shadow-xl hover:shadow-blue-500/20 transition-all duration-200"
                         >
                            {showWizard ? 'Continuar Processo' : 'Iniciar Declaração'}
                         </Button>
                         <Button 
                            variant="outline"
                            className="px-6 py-3 h-auto bg-slate-700/50 hover:bg-slate-600 text-white font-semibold rounded-full border border-slate-600 transition-all duration-200"
                         >
                            Gerar Pacote Contador
                         </Button>
                    </div>
                 </div>
             </div>
         </section>

         {/* Content Section */}
         <div className="w-full bg-black/10 border-t border-white/5 py-10">
            <div className="max-w-6xl mx-auto px-6">
                {!showWizard && <IrTipOfDay />}
                
                {showWizard ? (
                    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <IrWizard />
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative z-10 mt-6">
                        {/* KPI 1 - Status */}
                        <div className="rounded-xl bg-slate-800/30 border border-slate-700/50 p-6 backdrop-blur-sm hover:bg-slate-800/40 transition-colors duration-200 cursor-pointer group relative overflow-hidden" onClick={() => setShowWizard(true)}>
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <h3 className="text-xl font-bold text-white mb-1">Status</h3>
                                    <p className="text-slate-400 text-sm">Completude do perfil</p>
                                </div>
                                <ProgressRing radius={30} stroke={4} progress={completude || 0} />
                            </div>
                            
                            {completude >= 100 && (
                                <div className="mb-4 flex items-center gap-2 text-green-400 bg-green-500/10 p-2 rounded-lg border border-green-500/20">
                                    <CheckCircle2 size={16} />
                                    <span className="text-xs font-bold">Pronto para enviar</span>
                                </div>
                            )}

                            <div className="mt-4 pt-4 border-t border-slate-700/50">
                                <div className="grid grid-cols-2 gap-2">
                                    <OpportunityMapCard 
                                        icon={Heart} 
                                        title="Saúde" 
                                        status={deductions?.some(d => d.category === 'health') ? "Detectado" : "Pendente"} 
                                        colorClass={deductions?.some(d => d.category === 'health') ? "bg-green-500" : "bg-slate-500"} 
                                    />
                                    <OpportunityMapCard 
                                        icon={BookOpen} 
                                        title="Educação" 
                                        status={deductions?.some(d => d.category === 'education') ? "Detectado" : "Pendente"} 
                                        colorClass={deductions?.some(d => d.category === 'education') ? "bg-blue-500" : "bg-slate-500"} 
                                    />
                                    <OpportunityMapCard 
                                        icon={PiggyBank} 
                                        title="Invest" 
                                        status={assets?.length > 0 ? "Detectado" : "Pendente"} 
                                        colorClass={assets?.length > 0 ? "bg-purple-500" : "bg-slate-500"} 
                                    />
                                    <OpportunityMapCard 
                                        icon={Building} 
                                        title="Imóveis" 
                                        status={assets?.some(a => a.description?.toLowerCase().includes('imóvel')) ? "Detectado" : "Pendente"} 
                                        colorClass={assets?.some(a => a.description?.toLowerCase().includes('imóvel')) ? "bg-orange-500" : "bg-slate-500"} 
                                    />
                                </div>
                            </div>
                        </div>

                        {/* KPI 2 - Oportunidades */}
                        <div className="rounded-xl bg-slate-800/30 border border-slate-700/50 p-8 backdrop-blur-sm hover:bg-slate-800/40 transition-colors duration-200 group">
                            <div className="mb-6 w-12 h-12 bg-green-500/20 rounded-xl flex items-center justify-center text-green-400 group-hover:scale-110 transition-transform">
                                <Receipt />
                            </div>
                            <h3 className="text-xl font-bold text-white mb-2">Oportunidades Legais</h3>
                            <div className="flex items-baseline gap-2 mb-4">
                                <span className="text-3xl font-bold text-white">{dynamicChips.length}</span>
                                <span className="text-sm text-slate-400">sugestões encontradas</span>
                            </div>
                            
                            <div className="flex flex-wrap gap-2 mb-6">
                                {dynamicChips.map((chip, idx) => (
                                    <span key={idx} className={`text-xs px-2 py-1 rounded font-medium border border-current opacity-80 ${chip.color}`}>
                                        {chip.label}
                                    </span>
                                ))}
                            </div>

                            <Button variant="link" className="text-green-400 p-0 h-auto hover:text-green-300">Ver sugestões <ArrowRight size={14} className="ml-1" /></Button>
                        </div>

                        {/* KPI 3 - Pacote */}
                        <div className="rounded-xl bg-slate-800/30 border border-slate-700/50 p-8 backdrop-blur-sm hover:bg-slate-800/40 transition-colors duration-200 group">
                            <div className="mb-6 w-12 h-12 bg-purple-500/20 rounded-xl flex items-center justify-center text-purple-400 group-hover:scale-110 transition-transform">
                                <FileCheck />
                            </div>
                            <h3 className="text-xl font-bold text-white mb-2">Pacote Contador</h3>
                            <p className="text-slate-400 text-sm mb-6">Gere um PDF organizado com todos os comprovantes e resumo.</p>
                            <Button className="w-full bg-purple-600 hover:bg-purple-500 text-white group-hover:shadow-lg shadow-purple-900/20">
                                Gerar Arquivo
                            </Button>
                        </div>
                    </div>
                )}
            </div>
         </div>
      </div>
  );
}
