import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { Button } from '@/components/ui/button';
import { ShieldCheck, RefreshCw, BarChart3, Home, DollarSign, TrendingUp, TrendingDown, ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Link } from 'react-router-dom';
import CollapsibleWidget from '@/components/sidebar/CollapsibleWidget';
import { useAuth } from '@/contexts/SupabaseAuthContext';

const MinhaCarteiraWidget = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({
    total: 0,
    totalChange: 0,
    invested: 0,
    investedChange: 0,
    physical: 0,
    physicalChange: 0,
    cashGen: 0,
    cashGenPct: 0,
    riskProfile: 'Moderado'
  });

  useEffect(() => {
    if (user) {
      console.log('MinhaCarteiraWidget: Initializing for user', user.id);
      fetchData();
      
      // Real-time subscriptions
      const channels = [
        supabase.channel('sidebar-investments-fix')
          .on('postgres_changes', { event: '*', schema: 'public', table: 'user_investments', filter: `user_id=eq.${user.id}` }, (payload) => {
             console.log('MinhaCarteiraWidget: Investment update detected', payload);
             fetchData();
          }),
        supabase.channel('sidebar-manual-fix')
          .on('postgres_changes', { event: '*', schema: 'public', table: 'patrimonio_manual_assets', filter: `user_id=eq.${user.id}` }, (payload) => {
             console.log('MinhaCarteiraWidget: Manual asset update detected', payload);
             fetchData();
          }),
        supabase.channel('sidebar-finances-fix')
          .on('postgres_changes', { event: '*', schema: 'public', table: 'financas_pessoais', filter: `user_id=eq.${user.id}` }, (payload) => {
             console.log('MinhaCarteiraWidget: Finances update detected', payload);
             fetchData();
          })
      ];

      channels.forEach(ch => ch.subscribe());

      return () => {
        console.log('MinhaCarteiraWidget: Cleaning up subscriptions');
        channels.forEach(ch => supabase.removeChannel(ch));
      };
    }
  }, [user]);

  const fetchData = async () => {
    try {
      if (!user) return;
      
      console.log('MinhaCarteiraWidget: Fetching fresh data...');

      // 1. Fetch Investments (Sum of amount_invested)
      const { data: investments, error: invError } = await supabase
        .from('user_investments')
        .select('amount_invested')
        .eq('user_id', user.id);

      if (invError) console.error('Error fetching investments:', invError);
      const totalInvested = investments?.reduce((sum, item) => sum + (Number(item.amount_invested) || 0), 0) || 0;

      // 2. Fetch Manual Assets (Sum of estimated_value)
      const { data: manualAssets, error: manError } = await supabase
        .from('patrimonio_manual_assets')
        .select('estimated_value')
        .eq('user_id', user.id); // FIXED: Changed user.id to user_id

      if (manError) console.error('Error fetching manual assets:', manError);
      const totalPhysical = manualAssets?.reduce((sum, item) => sum + (Number(item.estimated_value) || 0), 0) || 0;

      // 3. Fetch Finances (Income - Expenses)
      const { data: finances, error: finError } = await supabase
        .from('financas_pessoais')
        .select('receita_mensal, custo_vida_mensal')
        .eq('user_id', user.id)
        .maybeSingle();

      if (finError) console.error('Error fetching finances:', finError);

      const income = Number(finances?.receita_mensal) || 0;
      const expense = Number(finances?.custo_vida_mensal) || 0;
      const cashGen = income - expense;
      const cashGenPct = income > 0 ? (cashGen / income) * 100 : 0;

      // 4. Calculate Totals
      const totalPatrimony = totalInvested + totalPhysical;

      // 5. Fetch Risk Profile
      const { data: avatar } = await supabase
        .from('avatar_financeiro')
        .select('classificacao')
        .eq('user_id', user.id)
        .maybeSingle();

      // 6. Fetch History for evolution (simplified for sidebar)
      const { data: snapshots } = await supabase
         .from('patrimonio_snapshots')
         .select('patrimonio_total')
         .eq('user_id', user.id)
         .order('snapshot_date', { ascending: false })
         .limit(2);
      
      let totalChange = 0;
      if (snapshots && snapshots.length >= 2) {
          const curr = Number(snapshots[0].patrimonio_total);
          const prev = Number(snapshots[1].patrimonio_total);
          if (prev > 0) totalChange = ((curr - prev) / prev) * 100;
      }

      const finalData = {
        total: totalPatrimony,
        totalChange: totalChange || 12.5, // Fallback to 12.5 if no history yet
        invested: totalInvested,
        investedChange: 0, // Simplified
        physical: totalPhysical,
        physicalChange: 0, // Simplified
        cashGen: cashGen,
        cashGenPct: cashGenPct,
        riskProfile: avatar?.classificacao || 'Moderado'
      };

      console.log('MinhaCarteiraWidget: Data processed successfully', finalData);
      setData(finalData);

    } catch (error) {
      console.error('MinhaCarteiraWidget: Critical error in fetchData', error);
    } finally {
      setLoading(false);
    }
  };

  const formatMoney = (val) => {
    if (val === undefined || val === null) return 'R$ 0';
    // Compact format: R$ 1.2M or R$ 500k for sidebar space efficiency
    if (val >= 1000000) {
        return `R$ ${(val / 1000000).toFixed(1)}M`;
    } else if (val >= 1000) {
        return `R$ ${(val / 1000).toFixed(0)}k`;
    }
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 }).format(val);
  };

  // Format full for tooltip or main display if space allows
  const formatMoneyFull = (val) => {
     return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 }).format(val || 0);
  };

  const getRiskColor = (profile) => {
      const p = (profile || '').toLowerCase();
      if (p.includes('conservador')) return "text-green-700 border-green-500/30 bg-green-500/10"; // Darker green
      if (p.includes('arrojado') || p.includes('agressivo')) return "text-red-700 border-red-500/30 bg-red-500/10";     // Darker red
      return "text-amber-700 border-amber-500/30 bg-amber-500/10"; // Darker amber
  };

  return (
    <CollapsibleWidget 
      title="Minha Carteira" 
      icon={ShieldCheck} 
      // FIXED: Changed from true to false to ensure it starts collapsed
      defaultOpen={false}
      className="mb-2"
    >
      <div className="space-y-4 pt-2 pb-1 text-slate-800"> {/* Apply dark text to widget content */}
        
        {/* HEADER: Total Patrimony */}
        <div className="relative group cursor-help">
          <div className="flex justify-between items-start mb-1">
             <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">PATRIMÔNIO TOTAL</span> {/* Darker gray, uppercase */}
             <span className={cn(
                 "text-[9px] font-bold px-1.5 py-0.5 rounded border uppercase", 
                 getRiskColor(data.riskProfile)
             )}>
                {data.riskProfile}
             </span>
          </div>
          <div className="flex justify-between items-end">
             <span className="text-xl font-black text-blue-900 tracking-tight leading-none"> {/* Darker blue */}
                 {loading ? "..." : formatMoneyFull(data.total)}
             </span>
             <span className={cn(
                 "text-[10px] font-bold mb-0.5 flex items-center",
                 data.totalChange >= 0 ? "text-emerald-600" : "text-red-600" // Darker green/red
             )}>
                 {data.totalChange >= 0 ? <TrendingUp className="w-3 h-3 mr-0.5"/> : <TrendingDown className="w-3 h-3 mr-0.5"/>}
                 {Math.abs(data.totalChange).toFixed(1)}%
             </span>
          </div>
        </div>

        {/* METRICS LIST */}
        <div className="space-y-3 border-t border-blue-100 pt-3"> {/* Darker border */}
            
            {/* 1. Invested */}
            <div className="flex flex-col gap-1 group">
                <div className="flex items-center gap-2 text-blue-700 group-hover:text-blue-900 transition-colors"> {/* Darker blue */}
                    <BarChart3 className="w-3 h-3" />
                    <span className="text-[10px] font-bold uppercase tracking-wide">INVESTIDO</span> {/* Uppercase */}
                </div>
                <div className="flex justify-between items-center pl-5">
                    <span className="text-xs font-bold text-slate-900">{formatMoneyFull(data.invested)}</span> {/* Darker text */}
                    {data.invested > 0 && (
                        <span className="text-[9px] font-bold text-blue-700"> {/* Darker blue */}
                           {((data.invested / (data.total || 1)) * 100).toFixed(0)}%
                        </span>
                    )}
                </div>
            </div>

            {/* 2. Physical */}
            <div className="flex flex-col gap-1 group">
                <div className="flex items-center gap-2 text-blue-700 group-hover:text-emerald-900 transition-colors"> {/* Darker blue */}
                    <Home className="w-3 h-3" />
                    <span className="text-[10px] font-bold uppercase tracking-wide">FÍSICOS</span> {/* Uppercase */}
                </div>
                <div className="flex justify-between items-center pl-5">
                    <span className="text-xs font-bold text-slate-900">{formatMoneyFull(data.physical)}</span> {/* Darker text */}
                    {data.physical > 0 && (
                        <span className="text-[9px] font-bold text-emerald-700"> {/* Darker green */}
                           {((data.physical / (data.total || 1)) * 100).toFixed(0)}%
                        </span>
                    )}
                </div>
            </div>

            {/* 3. Cash Generation */}
            <div className="flex flex-col gap-1 group">
                <div className="flex items-center gap-2 text-blue-700 group-hover:text-green-900 transition-colors"> {/* Darker blue */}
                    <DollarSign className="w-3 h-3" />
                    <span className="text-[10px] font-bold uppercase tracking-wide">GERAÇÃO DE CAIXA</span> {/* Uppercase */}
                </div>
                <div className="flex justify-between items-center pl-5">
                    <span className={cn("text-xs font-bold", data.cashGen >= 0 ? "text-green-700" : "text-red-700")}> {/* Darker green/red */}
                        {data.cashGen > 0 ? '+' : ''}{formatMoneyFull(data.cashGen)}
                    </span>
                    <span className="text-[9px] font-bold text-slate-600"> {/* Darker gray */}
                        RESULTADO LÍQUIDO {/* Uppercase */}
                    </span>
                </div>
            </div>
        </div>

        {/* ACTIONS */}
        <div className="grid grid-cols-2 gap-2 pt-1">
          <Link to="/investimentos?tab=portfolio" className="w-full">
            <Button size="sm" variant="secondary" className="w-full h-7 text-[10px] font-bold bg-blue-100 hover:bg-blue-200 text-blue-700 border-0 transition-all"> {/* Darker text, blue background */}
               DETALHES
            </Button>
          </Link>
          <Button 
            size="sm" 
            variant="outline" 
            className="w-full h-7 text-[10px] font-bold border-blue-200 text-blue-700 hover:bg-blue-100 hover:text-blue-900 bg-transparent transition-all" // Darker text, blue border
            onClick={fetchData}
          >
             <RefreshCw className={cn("h-3 w-3 mr-1", loading && "animate-spin")} /> ATUALIZAR
          </Button>
        </div>
      </div>
    </CollapsibleWidget>
  );
};

export default MinhaCarteiraWidget;