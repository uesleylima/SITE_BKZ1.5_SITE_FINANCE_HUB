import React from 'react';
import { Rocket, TrendingUp, Shield, Heart, BarChart3, Lock, Zap, Target, PieChart, Wallet, AlertCircle, CheckCircle } from 'lucide-react';
import MegaButtonCollapsible from '../PrimeirosPassos/MegaButtonCollapsible';
import SidebarButtonItem from '../PrimeirosPassos/SidebarButtonItem';

export default function ComecaPorAquiReorganized() {
  return (
    <div className="space-y-4">
      {/* Main Mega Button */}
      <MegaButtonCollapsible
        title="COMEÇA POR AQUI"
        icon={Rocket}
        isMain={true}
        defaultOpen={true}
      >
        {/* Nested Mega Button 1: Investimento */}
        <MegaButtonCollapsible
          title="💰 INVESTIMENTO"
          icon={TrendingUp}
          isMain={false}
          defaultOpen={false}
        >
          <SidebarButtonItem
            icon={BarChart3}
            label="Análise de Investimentos"
            href="/analise-investimentos"
            isNested={true}
          />
          <SidebarButtonItem
            icon={PieChart}
            label="Carteira de Investimentos"
            href="/carteira-investimentos"
            isNested={true}
          />
          <SidebarButtonItem
            icon={Target}
            label="Metas de Investimento"
            href="/metas-investimento"
            isNested={true}
          />
          <SidebarButtonItem
            icon={TrendingUp}
            label="Rentabilidade"
            href="/rentabilidade"
            isNested={true}
          />
        </MegaButtonCollapsible>

        {/* Nested Mega Button 2: Solidez */}
        <MegaButtonCollapsible
          title="🏛️ SOLIDEZ"
          icon={Shield}
          isMain={false}
          defaultOpen={false}
        >
          <SidebarButtonItem
            icon={Lock}
            label="Segurança Financeira"
            href="/seguranca-financeira"
            isNested={true}
          />
          <SidebarButtonItem
            icon={Wallet}
            label="Reserva de Emergência"
            href="/reserva-emergencia"
            isNested={true}
          />
          <SidebarButtonItem
            icon={CheckCircle}
            label="Saúde Financeira"
            href="/saude-financeira"
            isNested={true}
          />
          <SidebarButtonItem
            icon={AlertCircle}
            label="Riscos e Alertas"
            href="/riscos-alertas"
            isNested={true}
          />
        </MegaButtonCollapsible>

        {/* Nested Mega Button 3: Proteção */}
        <MegaButtonCollapsible
          title="🛡️ PROTEÇÃO"
          icon={Heart}
          isMain={false}
          defaultOpen={false}
        >
          <SidebarButtonItem
            icon={Shield}
            label="Seguros"
            href="/seguros"
            isNested={true}
          />
          <SidebarButtonItem
            icon={Lock}
            label="Proteção Patrimonial"
            href="/protecao-patrimonial"
            isNested={true}
          />
          <SidebarButtonItem
            icon={Heart}
            label="Proteção Familiar"
            href="/protecao-familiar"
            isNested={true}
          />
          <SidebarButtonItem
            icon={Zap}
            label="Plano de Contingência"
            href="/plano-contingencia"
            isNested={true}
          />
        </MegaButtonCollapsible>
      </MegaButtonCollapsible>
    </div>
  );
}