
import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { TrendingUp, TrendingDown, DollarSign, Loader2, AlertCircle } from 'lucide-react';
import { supabase } from '@/lib/customSupabaseClient';
import { financasPessoaisService } from '@/services/financasPessoaisService';
import { formatarMoeda } from '@/utils/financasUtils';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

export default function GeracaoCaixaWidget({ userId }) {
    const [loading, setLoading] = useState(true);
    const [data, setData] = useState(null);
    const [previousData, setPreviousData] = useState(null);

    const fetchData = async () => {
        try {
            // Only set loading on initial fetch if no data
            if (!data) setLoading(true);
            
            const current = await financasPessoaisService.buscarGeracaoCaixaAtual(userId);
            const history = await financasPessoaisService.buscarGeracaoCaixaMensal(userId);
            
            // Current month data
            if (current) {
                setData(current);
            }

            // Previous month for comparison (assume history is ordered desc)
            if (history && history.length >= 2) {
                // history[0] should be current or latest, history[1] previous
                const today = new Date();
                const mesAno = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;
                
                if (history[0].mes_ano === mesAno) {
                     setPreviousData(history[1]);
                } else {
                     setPreviousData(history[0]); // Current month not saved yet, so latest is previous
                }
            } else if (history && history.length === 1) {
                 // Check if single record is current month or previous
                 const today = new Date();
                 const mesAno = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;
                 if (history[0].mes_ano !== mesAno) {
                     setPreviousData(history[0]);
                 }
            }

        } catch (error) {
            console.error("Failed to fetch cash generation:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (userId) {
            fetchData();

            // Realtime subscription
            const channel = supabase
                .channel('geracao_caixa_changes')
                .on(
                    'postgres_changes',
                    {
                        event: '*',
                        schema: 'public',
                        table: 'geracao_caixa_mensal',
                        filter: `user_id=eq.${userId}`
                    },
                    (payload) => {
                        console.log('Realtime update received:', payload);
                        fetchData(); // Refresh data on change
                    }
                )
                .subscribe();

            return () => {
                supabase.removeChannel(channel);
            };
        }
    }, [userId]);

    if (loading && !data) {
        return (
            <Card className="rounded-xl shadow-lg border border-slate-100 h-full min-h-[140px] flex items-center justify-center">
                <Loader2 className="w-8 h-8 text-slate-300 animate-spin" />
            </Card>
        );
    }

    const valor = data?.valor_geracao || 0;
    const percentual = data?.percentual_geracao || 0;
    const isPositive = valor >= 0;
    
    // Trend Calculation
    let trend = 'neutral'; // 'up', 'down', 'neutral'
    let trendValue = 0;
    
    if (previousData) {
        const prevVal = Number(previousData.valor_geracao);
        const currVal = Number(valor);
        
        if (currVal > prevVal) trend = 'up';
        else if (currVal < prevVal) trend = 'down';
        trendValue = Math.abs(currVal - prevVal);
    }

    return (
        <Card className="rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300 border border-slate-100 overflow-hidden relative group bg-white h-full">
            <div className={`absolute top-0 left-0 w-1 h-full ${isPositive ? 'bg-emerald-500' : 'bg-rose-500'}`} />
            
            <CardContent className="p-6 flex flex-col justify-between h-full">
                <div className="flex justify-between items-start mb-2">
                    <div className="flex flex-col">
                        <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wide flex items-center gap-2">
                            <DollarSign className="w-4 h-4" />
                            Geração de Caixa
                        </h3>
                        <p className="text-[10px] text-slate-400 font-medium mt-0.5">Resultado Líquido do Mês</p>
                    </div>
                    <div className={cn(
                        "px-2 py-1 rounded-full text-xs font-bold flex items-center gap-1",
                        isPositive ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"
                    )}>
                        {isPositive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                        {Math.abs(percentual).toFixed(1)}%
                    </div>
                </div>

                <div className="mt-2">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={valor}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            className={cn(
                                "text-3xl font-black tracking-tight",
                                isPositive ? "text-emerald-900" : "text-rose-900"
                            )}
                        >
                            {formatarMoeda(valor)}
                        </motion.div>
                    </AnimatePresence>
                </div>

                <div className="mt-3 flex items-center gap-2 text-xs">
                    {previousData ? (
                        <>
                            <span className={cn(
                                "font-bold flex items-center",
                                trend === 'up' ? "text-emerald-600" : trend === 'down' ? "text-rose-600" : "text-slate-500"
                            )}>
                                {trend === 'up' ? '▲' : trend === 'down' ? '▼' : '•'}
                                {' '}{formatarMoeda(trendValue)}
                            </span>
                            <span className="text-slate-400">vs mês anterior</span>
                        </>
                    ) : (
                        <span className="text-slate-400 flex items-center gap-1">
                            <AlertCircle className="w-3 h-3" />
                            Sem histórico anterior
                        </span>
                    )}
                </div>
                
                {/* Decorative background element */}
                <div className={cn(
                    "absolute -bottom-6 -right-6 w-24 h-24 rounded-full opacity-10 blur-xl pointer-events-none transition-colors",
                    isPositive ? "bg-emerald-500" : "bg-rose-500"
                )} />
            </CardContent>
        </Card>
    );
}
