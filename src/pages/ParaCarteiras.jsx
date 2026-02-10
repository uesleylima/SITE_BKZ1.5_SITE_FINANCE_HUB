
import React from 'react';
import { Helmet } from 'react-helmet';
import DashboardLayout from '@/components/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Wallet, TrendingUp, BarChart3, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function ParaCarteiras() {
  return (
    <DashboardLayout>
      <Helmet>
        <title>Para Carteiras | Finance Hub</title>
      </Helmet>

      <div className="p-6 max-w-[1400px] mx-auto space-y-8">
        <div className="flex flex-col space-y-2">
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
            <Wallet className="w-8 h-8 text-amber-500" />
            Para Carteiras
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-lg">
            Análises, recomendações e gestão inteligente para seus portfólios.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="hover:shadow-md transition-shadow">
            <CardHeader>
              <div className="w-12 h-12 bg-amber-100 dark:bg-amber-900/20 rounded-lg flex items-center justify-center mb-4 text-amber-600">
                <TrendingUp size={24} />
              </div>
              <CardTitle>Rebalanceamento</CardTitle>
              <CardDescription>
                Ferramentas para ajustar sua alocação de ativos conforme seus objetivos.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant="outline" className="w-full">Acessar Ferramenta</Button>
            </CardContent>
          </Card>

          <Card className="hover:shadow-md transition-shadow">
            <CardHeader>
              <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center mb-4 text-blue-600">
                <BarChart3 size={24} />
              </div>
              <CardTitle>Análise de Performance</CardTitle>
              <CardDescription>
                Visualize a rentabilidade histórica e comparativa dos seus investimentos.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant="outline" className="w-full">Ver Relatórios</Button>
            </CardContent>
          </Card>

          <Card className="hover:shadow-md transition-shadow">
            <CardHeader>
              <div className="w-12 h-12 bg-green-100 dark:bg-green-900/20 rounded-lg flex items-center justify-center mb-4 text-green-600">
                <ArrowRight size={24} />
              </div>
              <CardTitle>Recomendações</CardTitle>
              <CardDescription>
                Sugestões de ativos baseadas no seu perfil de risco e cenário de mercado.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant="outline" className="w-full">Ver Sugestões</Button>
            </CardContent>
          </Card>
        </div>

        <div className="bg-slate-50 dark:bg-slate-900 rounded-xl p-8 text-center border border-dashed border-slate-300 dark:border-slate-700">
          <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-300 mb-2">
            Mais funcionalidades em breve
          </h3>
          <p className="text-slate-500 dark:text-slate-400">
            Estamos trabalhando para trazer mais ferramentas de gestão de carteiras para você.
          </p>
        </div>
      </div>
    </DashboardLayout>
  );
}
