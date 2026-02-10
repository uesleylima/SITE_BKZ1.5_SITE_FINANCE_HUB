import React from 'react';
import { Button } from '@/components/ui/button';
import { Lightbulb, ArrowRight, Target } from 'lucide-react';
import CollapsibleWidget from '@/components/sidebar/CollapsibleWidget';

const ProximoPassoWidget = () => {
  return (
    <CollapsibleWidget 
      title="PRÓXIMO PASSO" // Uppercase
      icon={Target}
      defaultOpen={false}
      headerClassName="text-amber-700" // Darker amber for header
    >
      <div className="relative pt-1 space-y-3 text-slate-800"> {/* Apply dark text to widget content */}
        <h4 className="text-xs font-bold text-blue-900 leading-tight"> {/* Darker blue title */}
          Diversifique com Fundos Imobiliários
        </h4>
        
        <div className="flex items-center justify-between text-[10px] text-slate-600 bg-blue-50 p-2 rounded"> {/* Darker gray, light blue bg */}
           <div className="flex flex-col">
             <span className="text-slate-500 uppercase text-[9px]">RISCO</span> {/* Uppercase */}
             <strong className="text-amber-700">Médio</strong> {/* Darker amber */}
           </div>
           <div className="flex flex-col text-right">
             <span className="text-slate-500 uppercase text-[9px]">POTENCIAL</span> {/* Uppercase */}
             <strong className="text-green-700">+12% a.a.</strong> {/* Darker green */}
           </div>
        </div>

        <Button size="sm" className="w-full h-7 text-[10px] font-bold mt-1 bg-amber-500 hover:bg-amber-600 text-white border-0 shadow-lg shadow-amber-900/20 uppercase tracking-wide">
           Explorar Agora <ArrowRight className="w-3 h-3 ml-1" />
        </Button>
      </div>
    </CollapsibleWidget>
  );
};

export default ProximoPassoWidget;