import React, { useState } from 'react';
import { Flame, TrendingUp, AlertTriangle, Percent, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';
import CollapsibleWidget from '@/components/sidebar/CollapsibleWidget';

const OportunidadesWidget = () => {
  const [activeTab, setActiveTab] = useState('trending');

  const tabs = [
    { id: 'trending', icon: Flame, label: 'HOT', color: 'text-orange-600' }, // Darker orange, uppercase
    { id: 'gains', icon: TrendingUp, label: 'ALTA', color: 'text-green-600' }, // Darker green, uppercase
    { id: 'alerts', icon: AlertTriangle, label: 'ALERTAS', color: 'text-red-600' }, // Darker red, uppercase
  ];

  const items = {
    trending: [
      { symbol: 'VALE3', info: 'Rompimento', value: '+2.4%' },
      { symbol: 'PETR4', info: 'Volume alto', value: '+1.8%' }
    ],
    gains: [
      { symbol: 'MGLU3', info: 'Varejo', value: '+5.1%' },
      { symbol: 'HAPV3', info: 'Saúde', value: '+4.2%' }
    ],
    alerts: [
      { symbol: 'USDBRL', info: 'Suporte', value: '4.98' },
      { symbol: 'CDI', info: 'Taxa', value: '13.1%' },
    ]
  };

  return (
    <CollapsibleWidget 
      title="OPORTUNIDADES" // Uppercase
      icon={Zap}
      defaultOpen={false}
    >
      <div className="pt-1 text-slate-800"> {/* Apply dark text to widget content */}
        {/* Mini Tabs */}
        <div className="flex border-b border-blue-100 mb-2"> {/* Darker border */}
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "flex-1 py-1.5 flex justify-center items-center transition-colors relative hover:bg-blue-50", // Darker hover bg
                activeTab === tab.id ? "bg-blue-50 text-blue-700" : "text-slate-500" // Darker text for active/inactive
              )}
              title={tab.label}
            >
              <tab.icon className={cn("w-3.5 h-3.5", activeTab === tab.id ? tab.color : "text-slate-500")} />
              {activeTab === tab.id && (
                 <div className={cn("absolute bottom-0 left-0 right-0 h-0.5", tab.color.replace('text-', 'bg-'))} />
              )}
            </button>
          ))}
        </div>
        
        <div className="space-y-1">
           {items[activeTab].map((item, idx) => (
             <div key={idx} className="flex items-center justify-between text-xs group cursor-pointer hover:bg-blue-50 p-1.5 rounded transition-colors"> {/* Darker hover bg */}
                <div className="flex flex-col">
                   <span className="font-bold text-blue-800 group-hover:text-blue-900 transition-colors">{item.symbol}</span> {/* Darker text */}
                   <span className="text-[10px] text-slate-600">{item.info}</span> {/* Darker gray */}
                </div>
                <span className={cn(
                  "font-mono font-bold text-[11px]",
                  item.value.includes('+') ? "text-green-700" : "text-slate-700" // Darker green/gray
                )}>
                  {item.value}
                </span>
             </div>
           ))}
        </div>
      </div>
    </CollapsibleWidget>
  );
};

export default OportunidadesWidget;