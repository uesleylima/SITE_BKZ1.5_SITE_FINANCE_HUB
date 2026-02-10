import React, { useState, useEffect } from 'react';
import AdminTopBar from '@/components/Admin/AdminTopBar';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { investimentoService } from '@/services/investimentoService';
import { Loader2, TrendingUp, Building2, Wallet, PieChart, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import ResumoFinanceiro from '@/components/Jornada/SeusInvestimentos/ResumoFinanceiro';

export default function ControlePrincipal() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [carteira, setCarteira] = useState(null);
  const [totais, setTotais] = useState(null);

  useEffect(() => {
    if (user) loadData();
  }, [user]);

  const loadData = async () => {
    try {
      setLoading(true);
      const cart = await investimentoService.obterOuCriarCarteira(user.id);
      setCarteira(cart);
      
      // Calculate totals using the service logic locally or fetch from a hypothetical summary endpoint
      // For now, let's reuse the logic we built in GridInvestimentos by fetching items
      const [inst, rf, fun, rv, ext, alt, res, neg, imov] = await Promise.all([
        investimentoService.listarItens('instituicoes_financeiras', cart.id),
        investimentoService.listarItens('investimentos_renda_fixa', cart.id),
        investimentoService.listarItens('investimentos_fundos', cart.id),
        investimentoService.listarItens('investimentos_renda_variavel', cart.id),
        investimentoService.listarItens('investimentos_exterior', cart.id),
        investimentoService.listarItens('investimentos_alternativos', cart.id),
        investimentoService.listarItens('reserva_emergencia', cart.id),
        investimentoService.listarItens('participacoes_negocio', cart.id),
        investimentoService.listarItens('bens_imoveis', cart.id),
      ]);

      const sum = (arr, field = 'valor_atual') => arr.reduce((acc, i) => acc + (Number(i[field]) || 0), 0);
      const sumImoveis = imov.reduce((acc, i) => acc + (Number(i.valor_estimado) || 0), 0);
      const sumInst = inst.reduce((acc, i) => acc + (Number(i.saldo_total) || 0), 0);
      const sumReserva = res.reduce((acc, i) => acc + (Number(i.valor_total) || 0), 0);
      
      const summary = {
          instituicoes: sumInst,
          rendaFixa: sum(rf),
          rendaVariavel: sum(rv),
          fundos: sum(fun),
          exterior: sum(ext, 'valor_atual_brl'),
          alternativos: sum(alt),
          reserva: sumReserva,
          negocios: sum(neg),
          imoveis: sumImoveis,
          totalGeral: cart?.valor_total || 0
      };
      setTotais(summary);

    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="flex justify-center items-center h-screen"><Loader2 className="w-8 h-8 animate-spin text-blue-600" /></div>;

  return (
    <div className="flex flex-col min-h-screen bg-slate-50">
      <AdminTopBar 
        title="Controle Principal" 
        breadcrumbs={[{ label: 'Admin', path: '/admin' }, { label: 'Controle Principal' }]} 
      />
      
      <div className="p-8 admin-container-xl space-y-8">
         <div className="flex justify-between items-end">
            <div>
                <h1 className="text-3xl font-bold text-slate-900">Dashboard Patrimonial</h1>
                <p className="text-slate-500">Visão consolidada de todos os ativos cadastrados.</p>
            </div>
            <div className="text-right">
                <p className="text-sm text-slate-500 mb-1">Última atualização</p>
                <p className="font-medium text-slate-800">{new Date().toLocaleDateString()} às {new Date().toLocaleTimeString()}</p>
            </div>
         </div>

         <ResumoFinanceiro totais={totais} />

         <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Rentabilidade (Est.)</CardTitle>
                    <TrendingUp className="h-4 w-4 text-green-500" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold text-green-600">+12.5%</div>
                    <p className="text-xs text-muted-foreground flex items-center">
                        <ArrowUpRight className="w-3 h-3 mr-1" /> +2.1% no último mês
                    </p>
                </CardContent>
            </Card>

            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Liquidez Imediata</CardTitle>
                    <Wallet className="h-4 w-4 text-blue-500" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold text-slate-800">
                        {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(totais?.reserva || 0)}
                    </div>
                    <p className="text-xs text-muted-foreground">Disponível em D+0 ou D+1</p>
                </CardContent>
            </Card>

            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Imobilizado</CardTitle>
                    <Building2 className="h-4 w-4 text-orange-500" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold text-slate-800">
                         {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(totais?.imoveis || 0)}
                    </div>
                    <p className="text-xs text-muted-foreground">
                        {(totais.imoveis / totais.totalGeral * 100).toFixed(1)}% do patrimônio total
                    </p>
                </CardContent>
            </Card>
         </div>

         <Card>
            <CardHeader>
                <CardTitle>Detalhamento por Classe</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="space-y-4">
                    {[
                        { name: 'Renda Fixa', val: totais.rendaFixa, color: 'bg-blue-500' },
                        { name: 'Renda Variável', val: totais.rendaVariavel, color: 'bg-green-500' },
                        { name: 'Fundos de Investimento', val: totais.fundos, color: 'bg-purple-500' },
                        { name: 'Exterior', val: totais.exterior, color: 'bg-cyan-500' },
                        { name: 'Alternativos', val: totais.alternativos, color: 'bg-yellow-500' },
                    ].map(item => (
                        <div key={item.name} className="flex items-center">
                            <div className={`w-3 h-3 rounded-full ${item.color} mr-3`}></div>
                            <div className="flex-1">
                                <p className="text-sm font-medium text-slate-700">{item.name}</p>
                            </div>
                            <div className="text-right">
                                <p className="text-sm font-bold text-slate-900">{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(item.val)}</p>
                            </div>
                            <div className="w-20 text-right">
                                <span className="text-xs text-slate-500 font-medium">{(item.val / totais.totalGeral * 100).toFixed(1)}%</span>
                            </div>
                        </div>
                    ))}
                </div>
            </CardContent>
         </Card>
      </div>
    </div>
  );
}