import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Shield, TrendingUp, Zap, CheckCircle2, AlertCircle, Lock, ArrowUpRight, Target, Loader2, Globe } from 'lucide-react';
import { motion } from 'framer-motion';

const CARTEIRA_INFO = {
  'Ultra Conservadora': {
    description: "Preservação máxima de capital",
    risk: "Muito Baixo",
    returnRange: "6% - 10% a.a.",
    icon: Lock,
    color: "blue"
  },
  'Conservadora': {
    description: "Foco em preservação e renda estável",
    risk: "Baixo",
    returnRange: "8% - 12% a.a.",
    icon: Shield,
    color: "green"
  },
  'Moderada': {
    description: "Equilíbrio entre segurança e crescimento",
    risk: "Médio",
    returnRange: "12% - 18% a.a.",
    icon: TrendingUp,
    color: "amber"
  },
  'Agressiva': {
    description: "Maximização de retorno a longo prazo",
    risk: "Alto",
    returnRange: "18% - 30% a.a.",
    icon: Zap,
    color: "red"
  }
};

const CarteirasCard = ({ carteira, type, onSelect, isSelected, isSaving }) => {
  const info = CARTEIRA_INFO[type] || CARTEIRA_INFO['Moderada'];
  const Icon = info.icon;

  const hasData = !!carteira;

  const { 
    data_relatorio,
    // New nested fields
    renda_fixa_pos_fixado = 0,
    renda_fixa_prefixado = 0,
    renda_fixa_juro_real = 0,
    multimercado_multiestrategia = 0,
    renda_variavel_local = 0,
    renda_variavel_internacional_acoes = 0,
    renda_variavel_internacional_renda_fixa = 0,
    alternativos_imobiliario = 0,
    alternativos_outros = 0
  } = carteira || {};

  // Calculate section totals
  const totalRF = Number(renda_fixa_pos_fixado) + Number(renda_fixa_prefixado) + Number(renda_fixa_juro_real);
  const totalMulti = Number(multimercado_multiestrategia);
  const totalRV = Number(renda_variavel_local);
  const totalIntl = Number(renda_variavel_internacional_acoes) + Number(renda_variavel_internacional_renda_fixa);
  const totalAlt = Number(alternativos_imobiliario) + Number(alternativos_outros);

  const totalPercentage = totalRF + totalMulti + totalRV + totalIntl + totalAlt;

  const getHeaderColor = () => {
    switch(type) {
        case 'Ultra Conservadora': return 'bg-blue-50 border-blue-100 dark:bg-blue-900/20 dark:border-blue-800';
        case 'Conservadora': return 'bg-green-50 border-green-100 dark:bg-green-900/20 dark:border-green-800';
        case 'Moderada': return 'bg-amber-50 border-amber-100 dark:bg-amber-900/20 dark:border-amber-800';
        case 'Agressiva': return 'bg-red-50 border-red-100 dark:bg-red-900/20 dark:border-red-800';
        default: return 'bg-slate-50';
    }
  };

  const getTextColor = (baseColor) => {
      switch(baseColor) {
          case 'blue': return 'text-blue-600 dark:text-blue-400';
          case 'green': return 'text-green-600 dark:text-green-400';
          case 'amber': return 'text-amber-600 dark:text-amber-400';
          case 'red': return 'text-red-600 dark:text-red-400';
          default: return 'text-slate-600';
      }
  };

  const RenderSubItem = ({ label, value, colorClass = "bg-slate-200" }) => (
      value > 0 ? (
          <div className="flex items-center gap-2 text-xs mt-1 pl-3 border-l-2 border-slate-100 dark:border-slate-800">
              <span className="text-slate-500 w-24 truncate">{label}</span>
              <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                  <div className={`h-full rounded-full ${colorClass}`} style={{ width: `${value > 100 ? 100 : value}%` }}></div>
              </div>
              <span className="font-semibold w-10 text-right">{Number(value).toFixed(1)}%</span>
          </div>
      ) : null
  );

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
        <Card className={`max-w-4xl mx-auto shadow-lg overflow-hidden border-2 ${isSelected ? 'border-green-500 ring-4 ring-green-500/10' : 'border-slate-100 dark:border-slate-800'}`}>
            <CardHeader className={`border-b ${getHeaderColor()}`}>
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div className="flex items-center gap-4">
                        <div className={`p-3 bg-white rounded-xl shadow-sm dark:bg-slate-800 ${getTextColor(info.color)}`}>
                            <Icon className="w-8 h-8" />
                        </div>
                        <div>
                            <CardTitle className="text-2xl font-bold">{type}</CardTitle>
                            <CardDescription className="text-base font-medium mt-1">
                                {info.description}
                            </CardDescription>
                        </div>
                    </div>
                    {isSelected && (
                        <Badge className="bg-green-600 text-white hover:bg-green-700 gap-1 px-4 py-1.5 text-sm shadow-sm shrink-0">
                            <CheckCircle2 className="w-4 h-4"/> Carteira Ativa
                        </Badge>
                    )}
                </div>
            </CardHeader>
            
            <CardContent className="p-6 md:p-8 space-y-6">
                
                {!hasData ? (
                    <div className="py-12 flex flex-col items-center justify-center text-center border-2 border-dashed rounded-xl bg-slate-50 dark:bg-slate-900/30 dark:border-slate-800">
                        <AlertCircle className="w-8 h-8 text-slate-400 mb-4" />
                        <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-1">Aguardando dados</h3>
                        <p className="text-slate-500 max-w-sm">
                            Ainda não há dados de alocação publicados para este perfil no mês atual.
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {/* Column 1 */}
                        <div className="space-y-6">
                            {/* RENDA FIXA */}
                            <div className="space-y-2">
                                <div className="flex justify-between items-center pb-1 border-b border-amber-100">
                                    <h4 className="font-bold text-amber-600 uppercase text-sm flex items-center gap-2">
                                        <Shield className="w-4 h-4"/> Renda Fixa
                                    </h4>
                                    <span className="font-bold text-amber-700">{totalRF.toFixed(1)}%</span>
                                </div>
                                <RenderSubItem label="Pós-Fixado" value={renda_fixa_pos_fixado} colorClass="bg-amber-400" />
                                <RenderSubItem label="Prefixado" value={renda_fixa_prefixado} colorClass="bg-amber-400" />
                                <RenderSubItem label="Juro Real" value={renda_fixa_juro_real} colorClass="bg-amber-400" />
                            </div>

                             {/* MULTIMERCADO */}
                             <div className="space-y-2">
                                <div className="flex justify-between items-center pb-1 border-b border-purple-100">
                                    <h4 className="font-bold text-purple-600 uppercase text-sm flex items-center gap-2">
                                        <TrendingUp className="w-4 h-4"/> Multimercado
                                    </h4>
                                    <span className="font-bold text-purple-700">{totalMulti.toFixed(1)}%</span>
                                </div>
                                <RenderSubItem label="Multiestratégia" value={multimercado_multiestrategia} colorClass="bg-purple-400" />
                            </div>
                        </div>

                        {/* Column 2 */}
                        <div className="space-y-6">
                             {/* RENDA VARIÁVEL */}
                             <div className="space-y-2">
                                <div className="flex justify-between items-center pb-1 border-b border-green-100">
                                    <h4 className="font-bold text-green-600 uppercase text-sm flex items-center gap-2">
                                        <Zap className="w-4 h-4"/> Renda Variável
                                    </h4>
                                    <span className="font-bold text-green-700">{totalRV.toFixed(1)}%</span>
                                </div>
                                <RenderSubItem label="Local" value={renda_variavel_local} colorClass="bg-green-500" />
                            </div>

                             {/* INTERNACIONAL */}
                             <div className="space-y-2">
                                <div className="flex justify-between items-center pb-1 border-b border-indigo-100">
                                    <h4 className="font-bold text-indigo-600 uppercase text-sm flex items-center gap-2">
                                        <Globe className="w-4 h-4"/> Internacional
                                    </h4>
                                    <span className="font-bold text-indigo-700">{totalIntl.toFixed(1)}%</span>
                                </div>
                                <RenderSubItem label="Ações" value={renda_variavel_internacional_acoes} colorClass="bg-indigo-400" />
                                <RenderSubItem label="Renda Fixa" value={renda_variavel_internacional_renda_fixa} colorClass="bg-indigo-400" />
                            </div>

                            {/* ALTERNATIVOS */}
                            <div className="space-y-2">
                                <div className="flex justify-between items-center pb-1 border-b border-slate-200">
                                    <h4 className="font-bold text-slate-600 uppercase text-sm flex items-center gap-2">
                                        <Target className="w-4 h-4"/> Alternativos
                                    </h4>
                                    <span className="font-bold text-slate-700">{totalAlt.toFixed(1)}%</span>
                                </div>
                                <RenderSubItem label="Imobiliário" value={alternativos_imobiliario} colorClass="bg-slate-400" />
                                <RenderSubItem label="Outros" value={alternativos_outros} colorClass="bg-slate-400" />
                            </div>
                        </div>
                    </div>
                )}
            </CardContent>

            <CardFooter className="bg-slate-50 dark:bg-slate-900 border-t p-6 flex flex-col sm:flex-row justify-between items-center gap-4">
                <div className="text-xs text-slate-500">
                    <span className="font-semibold">Relatório Base: </span>
                    {data_relatorio ? new Date(data_relatorio).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }) : '---'}
                </div>
                <Button 
                    className={`font-bold shadow-lg transition-all min-w-[160px] ${
                        isSelected 
                        ? 'bg-green-600 hover:bg-green-700 text-white cursor-default' 
                        : 'bg-slate-900 hover:bg-slate-800 text-white'
                    }`}
                    onClick={() => hasData && !isSaving && !isSelected && onSelect(carteira)}
                    disabled={isSelected || !hasData || isSaving}
                >
                    {isSaving ? (
                        <span className="flex items-center gap-2"><Loader2 className="w-4 h-4 animate-spin"/> Salvando...</span>
                    ) : isSelected ? (
                        <span className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4"/> Carteira Ativa</span>
                    ) : (
                        "Usar Esta Carteira"
                    )}
                </Button>
            </CardFooter>
        </Card>
    </motion.div>
  );
};

export default CarteirasCard;