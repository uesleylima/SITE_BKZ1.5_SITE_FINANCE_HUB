
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '@/components/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Heart, Shield, Users, BookOpen, FileText, Calendar, ArrowRight, CheckCircle, AlertTriangle, XCircle } from 'lucide-react';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { saudeFamiliaService } from '@/services/saudeFamiliaService';

const KpiCard = ({ icon: Icon, title, status, onClick }) => {
  let statusColor = "bg-slate-700 text-slate-400";
  let StatusIcon = AlertTriangle;
  
  if (status === 'OK') {
    statusColor = "bg-green-500/20 text-green-600 border border-green-500/30";
    StatusIcon = CheckCircle;
  } else if (status === 'Revisar' || status === 'Incompleto') {
    statusColor = "bg-yellow-500/20 text-yellow-600 border border-yellow-500/30";
    StatusIcon = AlertTriangle;
  } else if (status === 'Ausente') {
    statusColor = "bg-red-500/20 text-red-600 border border-red-500/30";
    StatusIcon = XCircle;
  }

  return (
    <div 
      onClick={onClick}
      className="sf-card rounded-xl p-5 cursor-pointer transition-all duration-300 group"
    >
      <div className="flex items-center justify-between mb-3">
        <div className="w-10 h-10 rounded-full sf-icon-wrapper flex items-center justify-center transition-colors">
          <Icon size={20} />
        </div>
        <div className={`px-2.5 py-1 rounded-full text-xs font-semibold flex items-center gap-1.5 ${statusColor}`}>
          <StatusIcon size={12} />
          {status}
        </div>
      </div>
      <h3 className="sf-text-primary font-semibold text-sm">{title}</h3>
    </div>
  );
};

const MegaCard = ({ icon: Icon, title, description, path, onClick }) => (
  <div 
    onClick={onClick}
    className="sf-card p-8 rounded-2xl cursor-pointer transition-all duration-300 group flex flex-col h-full"
  >
    <div className="mb-6">
      <Icon size={32} className="text-[#3F8CFF]" />
    </div>
    <h3 className="text-xl font-bold sf-text-primary mb-2 group-hover:text-[#3F8CFF] transition-colors">{title}</h3>
    <p className="sf-text-secondary mb-6 text-sm leading-relaxed flex-grow">{description}</p>
    <div className="mt-auto">
      <span className="text-sm font-semibold text-[#3F8CFF] flex items-center gap-2 group-hover:translate-x-1 transition-transform">
        Acessar <ArrowRight size={16} />
      </span>
    </div>
  </div>
);

export default function SaudeFamiliaOverview() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [kpiStatus, setKpiStatus] = useState({
    cobertura: 'Ausente',
    seguros: 'Ausente',
    dependentes: 'Ausente'
  });

  useEffect(() => {
    const fetchKPIs = async () => {
      if (!user) return;
      try {
        const household = await saudeFamiliaService.getHousehold(user.id);
        const [prefs, policies, members, docs] = await Promise.all([
          saudeFamiliaService.getHealthPlanPreferences(user.id),
          saudeFamiliaService.getInsurancePolicies(household.id),
          saudeFamiliaService.getHouseholdMembers(household.id),
          saudeFamiliaService.getDocuments(household.id)
        ]);

        // 1. Cobertura de Saúde
        let cobStatus = 'Ausente';
        if (prefs) {
          if (prefs.plan_type && prefs.monthly_budget) cobStatus = 'OK';
          else cobStatus = 'Revisar';
        }

        // 2. Proteção por Seguros
        let segStatus = 'Ausente';
        const hasLife = policies.some(p => p.type === 'Vida' || p.type === 'vida');
        if (policies.length > 0) {
            segStatus = 'Revisar'; // Has something
            if (hasLife) segStatus = 'OK'; 
        }

        // 3. Dependentes & Documentos
        let depStatus = 'Ausente';
        if (members.length > 0 && docs.length > 0) depStatus = 'OK';
        else if (members.length > 0) depStatus = 'Incompleto';

        setKpiStatus({
          cobertura: cobStatus,
          seguros: segStatus,
          dependentes: depStatus
        });

      } catch (error) {
        console.error("Error fetching KPIs", error);
      } finally {
        setLoading(false);
      }
    };
    fetchKPIs();
  }, [user]);

  if (loading) {
    return (
      <DashboardLayout>
        <div className="animate-pulse space-y-8 max-w-7xl mx-auto sf-bg-page min-h-screen">
          <div className="h-32 bg-slate-800 rounded-2xl"></div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="h-24 bg-slate-800 rounded-xl"></div>
            <div className="h-24 bg-slate-800 rounded-xl"></div>
            <div className="h-24 bg-slate-800 rounded-xl"></div>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="sf-bg-page min-h-screen p-6 md:p-8">
        <div className="max-w-7xl mx-auto space-y-10 pb-20">
          
          {/* Hero Section */}
          <div className="sf-hero border border-white/10 rounded-3xl p-8 md:p-12 relative overflow-hidden">
            <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div>
                <h1 className="text-3xl md:text-4xl font-bold text-white mb-3 tracking-tight">Saúde & Família</h1>
                <p className="text-slate-300 text-lg max-w-xl">
                  Organize sua proteção: saúde, renda, dependentes e documentos em um só lugar.
                </p>
              </div>
              <Button 
                onClick={() => navigate('/saude-familia/plano-saude')}
                className="bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white shadow-lg hover:shadow-blue-500/25 border-0 h-12 px-8 rounded-full font-semibold transition-all duration-300"
              >
                Atualizar Diagnóstico
              </Button>
            </div>
            {/* Background Decor */}
            <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3 pointer-events-none"></div>
          </div>

          {/* KPIs Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <KpiCard 
              icon={Heart} 
              title="Cobertura de Saúde" 
              status={kpiStatus.cobertura} 
              onClick={() => navigate('/saude-familia/plano-saude')}
            />
            <KpiCard 
              icon={Shield} 
              title="Proteção por Seguros" 
              status={kpiStatus.seguros} 
              onClick={() => navigate('/saude-familia/seguros')}
            />
            <KpiCard 
              icon={Users} 
              title="Dependentes & Documentos" 
              status={kpiStatus.dependentes} 
              onClick={() => navigate('/saude-familia/familia-dependentes')}
            />
          </div>

          {/* Mega Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <MegaCard 
              icon={Heart} 
              title="Plano de Saúde" 
              description="Encontre o plano ideal, compare coberturas e otimize seus custos com saúde."
              onClick={() => navigate('/saude-familia/plano-saude')}
            />
            <MegaCard 
              icon={Shield} 
              title="Seguros" 
              description="Gerencie apólices de vida, residencial e outros bens para blindar seu patrimônio."
              onClick={() => navigate('/saude-familia/seguros')}
            />
            <MegaCard 
              icon={Users} 
              title="Família & Dependentes" 
              description="Cadastre dependentes para planejamento financeiro e gestão de benefícios."
              onClick={() => navigate('/saude-familia/familia-dependentes')}
            />
            <MegaCard 
              icon={BookOpen} 
              title="Educação" 
              description="Planeje o futuro educacional dos seus filhos com metas claras e aportes mensais."
              onClick={() => navigate('/saude-familia/educacao')}
            />
            <MegaCard 
              icon={FileText} 
              title="Sucessão & Documentos" 
              description="Centralize documentos vitais, beneficiários e diretivas de sucessão."
              onClick={() => navigate('/saude-familia/sucessao-documentos')}
            />
            <MegaCard 
              icon={Calendar} 
              title="Calendário de Saúde" 
              description="Não perca check-ups, vacinas e consultas importantes da família."
              onClick={() => navigate('/saude-familia/calendario')}
            />
          </div>

        </div>
      </div>
    </DashboardLayout>
  );
}
