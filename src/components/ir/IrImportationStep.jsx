
import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useIrInteligente } from '@/hooks/useIrInteligente';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { 
  ChevronDown, 
  Wallet, 
  Users, 
  Stethoscope, 
  Landmark, 
  CheckCircle2, 
  AlertTriangle,
  ArrowRight,
  RefreshCw,
  Loader2,
  ListChecks,
  AlertCircle
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { calculateCardCompleteness } from '@/utils/irCompleteness';

export default function IrImportationStep() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { 
    assets, dependents, deductions, incomes, liabilities, profile,
    syncAllSources, loading 
  } = useIrInteligente();
  
  const [expandedCard, setExpandedCard] = useState(null);
  const [expandedModules, setExpandedModules] = useState({});

  const toggleCard = (id) => {
    setExpandedCard(expandedCard === id ? null : id);
  };

  const toggleModule = (moduleId) => {
    setExpandedModules(prev => ({
      ...prev,
      [moduleId]: !prev[moduleId]
    }));
  };

  const handleSync = async () => {
      await syncAllSources();
  };

  // Construct Data Object for Utility
  const irData = useMemo(() => ({
    assets: assets || [],
    dependents: dependents || [],
    incomes: incomes || [],
    deductions: deductions || [],
    liabilities: liabilities || [],
    user: user || {},
    profile: profile || null
  }), [assets, dependents, deductions, incomes, liabilities, user, profile]);

  // Legacy Helpers preserved for visual B & D blocks but using new data
  const getImportedItems = (type) => {
    switch (type) {
      case 'patrimonio':
        return assets?.slice(0, 3).map(a => a.description || a.code) || [];
      case 'dependentes':
        return dependents?.map(d => d.name) || [];
      case 'medica':
        return deductions?.filter(d => d.category === 'health').slice(0, 3).map(d => d.description || d.provider_name) || [];
      case 'bancaria':
        return incomes?.slice(0, 3).map(i => i.source_name) || [];
      default:
        return [];
    }
  };

  const getMissingItems = (type) => {
    switch (type) {
      case 'patrimonio':
        return (!assets || assets.length === 0) ? ['Bens Imóveis', 'Veículos', 'Aplicações Financeiras'] : [];
      case 'dependentes':
        return (!dependents || dependents.length === 0) ? ['Cônjuge', 'Filhos', 'Pais'] : [];
      case 'medica':
        const hasHealth = deductions?.some(d => d.category === 'health');
        return !hasHealth ? ['Plano de Saúde', 'Recibos Médicos', 'Dentista'] : [];
      case 'bancaria':
        return (!incomes || incomes.length === 0) ? ['Informe de Rendimentos', 'Saldos Bancários'] : [];
      default:
        return [];
    }
  };

  // Helper to get routes for modules
  const getModuleRoute = (moduleKey) => {
    if (['declarante', 'dependente', 'alimentando'].includes(moduleKey)) {
        return '/saude-familia/familia-dependentes';
    }
    if (['rend_tributavel_pj', 'rend_tributavel_pf', 'restituicao', 'atividade_rural'].includes(moduleKey)) {
        return '/financas/dashboard';
    }
    if (['bem_direito', 'divida_onus', 'rend_isento', 'rend_exclusivo', 'renda_variavel', 'ganho_capital', 'rend_exterior'].includes(moduleKey)) {
        return '/jornada-r1/investimentos';
    }
    if (['pagamento_deducao', 'doacao'].includes(moduleKey)) {
        return '/saude-familia/plano-saude';
    }
    return '/jornada-r1/investimentos';
  };

  const cards = [
    {
      id: 'patrimonio',
      title: 'Patrimônio & Investimentos',
      icon: Wallet,
    },
    {
      id: 'dependentes',
      title: 'Identificação & Família',
      icon: Users,
    },
    {
      id: 'medica',
      title: 'Despesas Médicas',
      icon: Stethoscope,
    },
    {
      id: 'bancaria',
      title: 'Movimentação Bancária',
      icon: Landmark,
    }
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-2">
          <div>
            <h3 className="text-xl font-bold text-white mb-1">Conectando Fontes de Dados</h3>
            <p className="text-slate-400 text-sm">Verifique os dados importados automaticamente do seu perfil BKZ.</p>
          </div>
          <Button 
             onClick={handleSync} 
             disabled={loading}
             className="bg-blue-600 hover:bg-blue-700 text-white border-none shadow-lg shadow-blue-500/20"
          >
             {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <RefreshCw className="w-4 h-4 mr-2" />}
             Sincronizar Dados
          </Button>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {cards.map((card) => {
          // Use NEW Utility for completeness
          const completenessData = calculateCardCompleteness(card.id, irData);
          const { percentage, status, details } = completenessData;
          
          const imported = getImportedItems(card.id);
          const missing = getMissingItems(card.id);
          const isExpanded = expandedCard === card.id;

          // Count items for display
          let count = 0;
          if (card.id === 'patrimonio') count = assets?.length || 0;
          if (card.id === 'dependentes') count = dependents?.length || 0;
          if (card.id === 'medica') count = deductions?.filter(d => d.category === 'health').length || 0;
          if (card.id === 'bancaria') count = incomes?.length || 0;

          return (
            <div 
              key={card.id}
              className={cn(
                "rounded-xl border backdrop-blur-sm transition-all duration-300 overflow-hidden",
                "bg-slate-800/30 border-slate-700/50 hover:bg-slate-800/40"
              )}
            >
              {/* Header */}
              <div 
                onClick={() => toggleCard(card.id)}
                className="p-4 flex items-center justify-between cursor-pointer group select-none"
              >
                <div className="flex items-center gap-4">
                  <div className={cn(
                    "w-10 h-10 rounded-lg flex items-center justify-center transition-colors",
                    percentage >= 100 ? "bg-green-500/20 text-green-400" : "bg-blue-500/20 text-blue-400"
                  )}>
                    <card.icon size={20} />
                  </div>
                  <div>
                    <h4 className="text-white font-medium group-hover:text-blue-400 transition-colors">{card.title}</h4>
                    <p className="text-xs text-slate-400">
                      {count > 0 ? `${count} itens identificados` : "Nenhum dado importado"}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center gap-4">
                  <div className="hidden md:flex flex-col items-end gap-1 min-w-[100px]">
                     <div className="flex items-center gap-2 text-xs">
                        <span className={percentage >= 100 ? "text-green-400 font-medium" : "text-slate-400"}>
                          {percentage}% Cobertura
                        </span>
                     </div>
                     <Progress value={percentage} className="h-1.5 w-24 bg-slate-700" />
                  </div>
                  <div className={`transition-transform duration-300 ${isExpanded ? 'rotate-180 text-blue-400' : 'text-slate-400'}`}>
                    <ChevronDown className="w-5 h-5" />
                  </div>
                </div>
              </div>

              {/* Expanded Content */}
              <div className={cn(
                "grid transition-all duration-300 ease-in-out",
                isExpanded ? "grid-rows-[1fr] opacity-100 border-t border-slate-700/50" : "grid-rows-[0fr] opacity-0"
              )}>
                <div className="overflow-hidden">
                  <div className="p-4 bg-slate-900/30 space-y-6">
                    
                    {/* Progress Mobile */}
                    <div className="md:hidden space-y-2 mb-4">
                       <div className="flex justify-between text-xs text-slate-400">
                          <span>Cobertura</span>
                          <span>{percentage}%</span>
                       </div>
                       <Progress value={percentage} className="h-2 bg-slate-700" />
                    </div>

                    {/* Bloco A & B: Imported & Missing (Existing Logic Preserved) */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Imported Items */}
                      <div className="space-y-2">
                        <h5 className="text-xs font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-2">
                          <div className="w-1.5 h-1.5 rounded-full bg-green-500"></div>
                          Bloco A: Itens Identificados
                        </h5>
                        {imported.length > 0 ? (
                          <ul className="space-y-2 pl-3 border-l border-slate-800">
                            {imported.map((item, idx) => (
                              <li key={idx} className="flex items-start gap-2 text-sm text-slate-300">
                                <CheckCircle2 className="w-3.5 h-3.5 text-green-500 mt-1 shrink-0" />
                                <span className="truncate">{item}</span>
                              </li>
                            ))}
                            {count > 3 && (
                               <li className="text-xs text-slate-500 pl-6">+ {count - 3} outros itens</li>
                            )}
                          </ul>
                        ) : (
                          <p className="text-sm text-slate-500 italic pl-3">Nenhum item encontrado.</p>
                        )}
                      </div>

                      {/* Missing Items */}
                      <div className="space-y-2">
                        <h5 className="text-xs font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-2">
                          <div className="w-1.5 h-1.5 rounded-full bg-yellow-500"></div>
                          Bloco B: Pendências / Atenção
                        </h5>
                        {missing.length > 0 ? (
                          <ul className="space-y-2 pl-3 border-l border-slate-800">
                            {missing.map((item, idx) => (
                              <li key={idx} className="flex items-start gap-2 text-sm text-slate-300">
                                <AlertTriangle className="w-3.5 h-3.5 text-yellow-500 mt-1 shrink-0" />
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <p className="text-sm text-green-400/80 flex items-center gap-2 pl-3">
                            <CheckCircle2 className="w-4 h-4" /> Tudo parece correto!
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Bloco C: Module Coverage (NEW) */}
                    <div className="pt-4 border-t border-slate-800">
                       <h5 className="text-xs font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-2 mb-4">
                          <ListChecks className="w-4 h-4" />
                          Bloco C: Cobertura na Declaração
                       </h5>
                       
                       <div className="grid grid-cols-1 gap-3">
                          {details.map((moduleItem) => {
                             const isModExpanded = expandedModules[moduleItem.key];
                             const modScore = moduleItem.result.percentage;
                             const modStatus = moduleItem.result.status;
                             
                             return (
                                <div key={moduleItem.key} className="bg-slate-800/50 rounded-lg border border-slate-700/50 overflow-hidden">
                                   <div 
                                      className="p-3 flex items-center justify-between cursor-pointer hover:bg-slate-800 transition-colors"
                                      onClick={() => toggleModule(moduleItem.key)}
                                   >
                                      <div className="flex items-center gap-3">
                                         <div className={cn("w-2 h-2 rounded-full", modScore > 0 ? "bg-green-500" : "bg-slate-600")} />
                                         <div>
                                            <p className="text-sm font-medium text-slate-200">{moduleItem.title}</p>
                                            <div className="flex items-center gap-2 mt-0.5">
                                               <Progress value={modScore} className="h-1 w-16 bg-slate-900" />
                                               <span className="text-[10px] text-slate-400">{modScore}%</span>
                                            </div>
                                         </div>
                                      </div>
                                      
                                      <div className="flex items-center gap-3">
                                         <Badge variant="outline" className={cn(
                                            "text-[10px] border-none",
                                            modStatus === 'Completo' ? "bg-green-500/10 text-green-400" :
                                            modStatus === 'Parcial' ? "bg-yellow-500/10 text-yellow-400" :
                                            "bg-slate-700 text-slate-400"
                                         )}>
                                            {modStatus}
                                         </Badge>
                                         <ChevronDown className={cn("w-4 h-4 text-slate-500 transition-transform", isModExpanded && "rotate-180")} />
                                      </div>
                                   </div>

                                   {isModExpanded && (
                                      <div className="px-3 pb-3 pt-0 bg-slate-800/30 border-t border-slate-700/30">
                                          <div className="mt-2 text-xs text-slate-400 mb-3">
                                             <p>{moduleItem.description}</p>
                                          </div>
                                          
                                          {moduleItem.essentialFields && (
                                              <div className="mb-3">
                                                  <p className="text-[10px] font-bold text-slate-500 uppercase mb-1">Campos Essenciais:</p>
                                                  <div className="flex flex-wrap gap-1">
                                                      {moduleItem.essentialFields.map(field => (
                                                          <span key={field} className="text-[10px] bg-slate-900 px-1.5 py-0.5 rounded text-slate-400 border border-slate-700">
                                                              {field.replace(/_/g, ' ')}
                                                          </span>
                                                      ))}
                                                  </div>
                                              </div>
                                          )}
                                          
                                          <Button 
                                             size="sm" 
                                             variant="outline"
                                             onClick={(e) => {
                                                 e.stopPropagation();
                                                 navigate(getModuleRoute(moduleItem.key));
                                             }}
                                             className="w-full text-xs h-7 border-slate-600 text-slate-300 hover:bg-slate-700 hover:text-white"
                                          >
                                             Revisar no BKZ <ArrowRight className="ml-1.5 w-3 h-3" />
                                          </Button>
                                      </div>
                                   )}
                                </div>
                             );
                          })}
                       </div>
                    </div>

                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
