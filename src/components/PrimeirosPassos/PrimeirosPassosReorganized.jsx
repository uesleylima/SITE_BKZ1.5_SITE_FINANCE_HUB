import { 
  Rocket, 
  BarChart3, 
  ClipboardList, 
  TrendingUp, 
  LineChart,
  User, 
  BookOpen, 
  Target, 
  Brain, 
  Trophy, 
  Eye, 
  Gem, 
  DollarSign, 
  CreditCard 
} from 'lucide-react';
import MegaButtonCollapsible from './MegaButtonCollapsible';
import SidebarButtonItem from './SidebarButtonItem';

export default function PrimeirosPassosReorganized() {
  return (
    <div className="space-y-0 w-full">
      {/* Main Mega Button - PRIMEIROS PASSOS */}
      <MegaButtonCollapsible
        title="PRIMEIROS PASSOS"
        icon={Rocket}
        isMain={true}
        defaultOpen={true}
      >
        {/* Nested Mega Button 1: Diagnóstico Financeiro */}
        <MegaButtonCollapsible
          title="Diagnóstico Financeiro"
          icon={BarChart3}
          isNested={true}
          defaultOpen={false}
        >
          <SidebarButtonItem
            icon={LineChart}
            label="Dashboard"
            href="/dashboard"
            isNested={true}
          />
          <SidebarButtonItem
            icon={User}
            label="Entendendo você"
            href="/entendendo-voce"
            isNested={true}
          />
          <SidebarButtonItem
            icon={BookOpen}
            label="Aprenda com a gente"
            href="/aprenda-com-a-gente"
            isNested={true}
          />
        </MegaButtonCollapsible>

        {/* Nested Mega Button 2: Planejamento Financeiro */}
        <MegaButtonCollapsible
          title="Planejamento Financeiro"
          icon={ClipboardList}
          isNested={true}
          defaultOpen={false}
        >
          <SidebarButtonItem
            icon={Target}
            label="Metas Financeiras"
            href="/metas-financeiras"
            isNested={true}
          />
          <SidebarButtonItem
            icon={Brain}
            label="Finanças Pessoais"
            href="/financas/dashboard"
            isNested={true}
          />
          <SidebarButtonItem
            icon={Trophy}
            label="Metas e Objetivos"
            href="/metas-objetivos"
            isNested={true}
          />
        </MegaButtonCollapsible>

        {/* Nested Mega Button 3: Resumo Financeiro */}
        <MegaButtonCollapsible
          title="Resumo Financeiro"
          icon={TrendingUp}
          isNested={true}
          defaultOpen={false}
        >
          <SidebarButtonItem
            icon={Eye}
            label="Visão Geral"
            href="/visao-geral"
            isNested={true}
          />
          <SidebarButtonItem
            icon={Gem}
            label="Patrimônio"
            href="/patrimonio"
            isNested={true}
          />
          <SidebarButtonItem
            icon={DollarSign}
            label="Receitas"
            href="/receitas"
            isNested={true}
          />
          <SidebarButtonItem
            icon={CreditCard}
            label="Despesas"
            href="/despesas"
            isNested={true}
          />
        </MegaButtonCollapsible>
      </MegaButtonCollapsible>
    </div>
  );
}