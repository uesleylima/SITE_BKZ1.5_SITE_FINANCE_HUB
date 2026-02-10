import React, { useMemo } from 'react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ReferenceLine } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { TrendingUp, Minus, Plus } from 'lucide-react';
import { calcularValorFuturo } from '@/hooks/useResumoFinanceiro';
import { cn } from '@/lib/utils';
import { useTheme } from '@/contexts/ThemeContext';

export default function GraficoProjecaoSection({ metrics, goals, financas, setAporteMensal, rates, onRateChange }) {
  const { patrimonioInvestido, monthlyContribution } = metrics;
  const { theme } = useTheme();
  
  // Convert percentage rates (e.g. 0.8) to decimals (e.g. 0.008) for calculation
  const decimalRates = {
    atual: (rates.atual || 0.8) / 100,
    otimizada: (rates.otimizada || 1.3) / 100,
    acelerada: (rates.acelerada || 1.4) / 100
  };

  const handleAporteChange = (amount) => {
    const newVal = monthlyContribution + amount;
    if (newVal >= 5000 && newVal <= 100000) {
      setAporteMensal(newVal);
    }
  };

  // Calculate Projection using centralized function
  const projections = useMemo(() => {
    const years = 15;
    const monthsTotal = years * 12;
    const data = [];
    
    const step = 3; 

    for (let i = 0; i <= monthsTotal; i += step) {
      data.push({
        month: i,
        currentScenario: calcularValorFuturo(patrimonioInvestido, decimalRates.atual, i, monthlyContribution),
        optimizedScenario: calcularValorFuturo(patrimonioInvestido, decimalRates.otimizada, i, monthlyContribution * 1.3),
        acceleratedScenario: calcularValorFuturo(patrimonioInvestido, decimalRates.acelerada, i, monthlyContribution * 1.5)
      });
    }
    return data;
  }, [patrimonioInvestido, monthlyContribution, decimalRates]);

  const monthlyExpenses = Number(financas?.custo_vida_mensal || 15000); 
  const emergencyFund = monthlyExpenses * 6;
  const financialIndependence = monthlyExpenses * 300; 
  const maintainLifestyle = monthlyExpenses * 12 * 20;

  const formatCurrency = (value) => {
    if (value >= 1000000) return `R$ ${(value / 1000000).toFixed(1)}M`;
    if (value >= 1000) return `R$ ${(value / 1000).toFixed(0)}k`;
    return `R$ ${value}`;
  };

  // Helper to find year of achievement
  const getAchievementYear = (targetValue) => {
      const match = projections.find(p => p.currentScenario >= targetValue);
      if (!match) return "15+ Anos";
      const years = (match.month / 12).toFixed(1);
      return `${years} Anos`;
  };

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      const year = (label / 12).toFixed(1);
      return (
        <div className="p-4 border shadow-xl rounded-lg text-sm z-50"
             style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}>
          <p className="font-bold mb-2" style={{ color: 'var(--text)' }}>Ano {year} ({label} meses)</p>
          {payload.map((entry, index) => (
            <div key={index} className="flex items-center gap-2 mb-1" style={{ color: entry.color }}>
              <div className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
              <span className="font-medium">{entry.name}:</span>
              <span>
                {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 }).format(entry.value)}
              </span>
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  const legendCards = [
    {
      key: 'atual',
      title: 'Caminho Atual',
      color: 'bg-blue-600',
      description: 'Rentabilidade Atual'
    },
    {
      key: 'otimizada',
      title: 'Caminho Otimizado',
      color: 'bg-emerald-600',
      description: 'Estratégia Eficiente'
    },
    {
      key: 'acelerada',
      title: 'Caminho Acelerado',
      color: 'bg-amber-600',
      description: 'Alta Performance'
    }
  ];

  return (
    <Card className="w-full shadow-md transition-colors" 
          style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}>
      <CardHeader>
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div className="flex items-center gap-2">
                <div className="p-2 rounded-lg" style={{ backgroundColor: 'var(--primary-light)' }}>
                    <TrendingUp className="w-5 h-5" style={{ color: 'var(--primary)' }} />
                </div>
                <div>
                    <CardTitle className="text-xl" style={{ color: 'var(--text)' }}>Projeção de Longo Prazo</CardTitle>
                    <CardDescription style={{ color: 'var(--text-muted)' }}>Baseado no seu patrimônio investido de {formatCurrency(patrimonioInvestido)}</CardDescription>
                </div>
            </div>

            <div className="flex items-center gap-3 p-2 rounded-lg border" 
                 style={{ backgroundColor: 'var(--bg-2)', borderColor: 'var(--border)' }}>
                <span className="text-sm font-semibold mr-2" style={{ color: 'var(--text-2)' }}>Aporte Mensal:</span>
                <Button 
                    variant="outline" size="icon" className="h-8 w-8"
                    onClick={() => handleAporteChange(-1000)}
                    disabled={monthlyContribution <= 5000}
                    style={{ borderColor: 'var(--border)', color: 'var(--text)' }}
                >
                    <Minus size={14} />
                </Button>
                <div className="w-32 text-center font-bold" style={{ color: 'var(--text)' }}>
                    {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 }).format(monthlyContribution)}
                </div>
                <Button 
                    variant="outline" size="icon" className="h-8 w-8"
                    onClick={() => handleAporteChange(1000)}
                    disabled={monthlyContribution >= 100000}
                    style={{ borderColor: 'var(--border)', color: 'var(--text)' }}
                >
                    <Plus size={14} />
                </Button>
            </div>
        </div>
      </CardHeader>
      <CardContent>
        
        {/* Legend Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          {legendCards.map((card) => (
            <div 
              key={card.key} 
              className={cn("p-4 rounded-lg border-l-4 shadow-sm")}
              style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="font-bold text-sm" style={{ color: 'var(--text)' }}>{card.title}</span>
                <div className={cn("w-3 h-3 rounded-full", card.color)} />
              </div>
              <div className="flex items-center gap-2">
                <Input
                  type="number"
                  step="0.01"
                  min="0"
                  max="10"
                  value={rates[card.key]}
                  onChange={(e) => onRateChange(card.key, parseFloat(e.target.value))}
                  className="h-8 w-20 text-right font-bold"
                  style={{ backgroundColor: 'var(--surface)', color: 'var(--text)', borderColor: 'var(--border)' }}
                />
                <span className="text-sm font-medium" style={{ color: 'var(--text-2)' }}>% ao mês</span>
              </div>
              <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>{card.description}</p>
            </div>
          ))}
        </div>

        <div className="h-[500px] w-full mt-4">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={projections}
              margin={{ top: 20, right: 30, left: 10, bottom: 20 }}
            >
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
              <XAxis 
                dataKey="month" 
                tickFormatter={(month) => `${Math.floor(month/12)}a`}
                stroke="var(--text-muted)"
                tick={{fontSize: 12}}
                minTickGap={30}
              />
              <YAxis 
                tickFormatter={formatCurrency}
                stroke="var(--text-muted)"
                tick={{fontSize: 12}}
                width={80}
              />
              <Tooltip content={<CustomTooltip />} />
              
              <ReferenceLine 
                y={financialIndependence} 
                stroke="var(--success)" 
                strokeDasharray="10 5" 
                label={{ position: 'insideTopLeft', value: '🎯 Independência', fill: 'var(--success)', fontSize: 12, fontWeight: 'bold' }} 
              />
              <ReferenceLine 
                y={emergencyFund} 
                stroke="var(--warning)" 
                strokeDasharray="5 5" 
                label={{ position: 'insideBottomLeft', value: '🛡️ Emergência', fill: 'var(--warning)', fontSize: 12, dy: -10 }} 
              />

              <Line 
                type="monotone" 
                dataKey="currentScenario" 
                stroke="#3B82F6" 
                strokeWidth={3} 
                dot={false}
                activeDot={{ r: 6 }} 
              />
              <Line 
                type="monotone" 
                dataKey="optimizedScenario" 
                stroke="#10B981" 
                strokeWidth={3} 
                dot={false} 
                strokeDasharray="5 5"
              />
              <Line 
                type="monotone" 
                dataKey="acceleratedScenario" 
                stroke="#F59E0B" 
                strokeWidth={3} 
                dot={false} 
                strokeDasharray="3 3"
              />

            </LineChart>
          </ResponsiveContainer>
        </div>
        
        {/* Goals Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
            {/* Card 1: Fundo de Emergência */}
            <div className="border-l-4 p-4 rounded-r-lg shadow-sm flex flex-col justify-between"
                 style={{ backgroundColor: 'var(--warning-light)', borderLeftColor: 'var(--warning)' }}>
                <div className="flex justify-between items-start">
                    <div>
                        <p className="text-xs font-bold uppercase tracking-wider mb-1" style={{ color: 'var(--warning)' }}>🛡️ Fundo de Emergência</p>
                        <p className="text-lg font-bold" style={{ color: 'var(--text)' }}>{formatCurrency(emergencyFund)}</p>
                    </div>
                </div>
                <div className="mt-3 pt-3 border-t" style={{ borderColor: 'rgba(0,0,0,0.1)' }}>
                     <p className="text-sm" style={{ color: 'var(--text-2)' }}>
                        Atingimento estimado: <span className="font-bold">{getAchievementYear(emergencyFund)}</span>
                     </p>
                </div>
            </div>

             {/* Card 2: Padrão de Vida */}
             <div className="border-l-4 p-4 rounded-r-lg shadow-sm flex flex-col justify-between"
                  style={{ backgroundColor: 'var(--primary-light)', borderLeftColor: 'var(--primary)' }}>
                <div className="flex justify-between items-start">
                    <div>
                        <p className="text-xs font-bold uppercase tracking-wider mb-1" style={{ color: 'var(--primary)' }}>🏠 20 Anos de Vida</p>
                        <p className="text-lg font-bold" style={{ color: 'var(--text)' }}>{formatCurrency(maintainLifestyle)}</p>
                    </div>
                </div>
                <div className="mt-3 pt-3 border-t" style={{ borderColor: 'rgba(0,0,0,0.1)' }}>
                     <p className="text-sm" style={{ color: 'var(--text-2)' }}>
                        Atingimento estimado: <span className="font-bold">{getAchievementYear(maintainLifestyle)}</span>
                     </p>
                </div>
            </div>

            {/* Card 3: Independência Financeira */}
            <div className="border-l-4 p-4 rounded-r-lg shadow-sm flex flex-col justify-between"
                 style={{ backgroundColor: 'var(--success-light)', borderLeftColor: 'var(--success)' }}>
                <div className="flex justify-between items-start">
                    <div>
                        <p className="text-xs font-bold uppercase tracking-wider mb-1" style={{ color: 'var(--success)' }}>🎯 Independência Financeira</p>
                        <p className="text-lg font-bold" style={{ color: 'var(--text)' }}>{formatCurrency(financialIndependence)}</p>
                    </div>
                </div>
                <div className="mt-3 pt-3 border-t" style={{ borderColor: 'rgba(0,0,0,0.1)' }}>
                     <p className="text-sm" style={{ color: 'var(--text-2)' }}>
                        Atingimento estimado: <span className="font-bold">{getAchievementYear(financialIndependence)}</span>
                     </p>
                </div>
            </div>
        </div>

      </CardContent>
    </Card>
  );
}