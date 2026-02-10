
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { simuladorService } from '@/services/simuladorService';
import { metasService } from '@/services/metasService';
import { Link } from 'react-router-dom';

import RodaDecisoes from '@/components/Simulador/RodaDecisoes';
import AbaJornada from '@/components/Simulador/AbaJornada';
import GridSimuladores from '@/components/Simulador/GridSimuladores';
import SimuladorModal from '@/components/Simulador/SimuladorModal';
import { Loader2, Home as HomeIcon, X } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';

export default function SimuladorDecisoes() {
  const { user } = useAuth();
  const { toast } = useToast();
  
  const [loadingInitial, setLoadingInitial] = useState(true);
  
  const [categories, setCategories] = useState([]);
  const [goals, setGoals] = useState([]);
  
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedSimulator, setSelectedSimulator] = useState(null);

  // Initial Fetch
  useEffect(() => {
    const loadData = async () => {
      if (!user) return;
      
      try {
        const [cats, userGoals] = await Promise.all([
           simuladorService.getCategories(),
           metasService.getMetas(user.id)
        ]);
        
        setCategories(cats);
        setGoals(userGoals || []);
        
      } catch (err) {
        console.error("Error loading simulator data:", err);
        toast({ title: "Erro", description: "Falha ao carregar dados do simulador.", variant: "destructive" });
      } finally {
        setLoadingInitial(false);
      }
    };
    
    loadData();
  }, [user, toast]);

  // Category Selection
  const handleSelectCategory = (category) => {
    setSelectedCategory(category);
  };

  if (loadingInitial) {
    return (
       <div className="min-h-screen flex flex-col items-center justify-center bg-slate-950 text-white gap-4">
          <Loader2 className="animate-spin w-10 h-10 text-blue-500" />
          <p className="text-slate-400 animate-pulse">Carregando o Universo de Decisões...</p>
       </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white overflow-x-hidden font-sans relative">
       {/* Hero Section with Wheel */}
       <section className="simulador-header max-w-7xl mx-auto">
          {/* Header Top Bar */}
          <div className="simulador-header-top-bar">
            <div className="simulador-header-logo">
              <Link to="/">
                <HomeIcon className="w-5 h-5" />
              </Link>
            </div>
            <div className="simulador-header-close">
              <button onClick={() => window.history.back()}>
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="simulador-header-bg-layer"></div>
          <div className="noise-overlay"></div>
          <div className="background-graph"></div>
          <div className="decision-ring-glow"></div>
          
          <div className="simulador-header-content">
             <motion.div 
               initial={{ opacity: 0, x: -50 }}
               animate={{ opacity: 1, x: 0 }}
               className="space-y-6"
             >
                <div className="inline-block px-3 py-1 bg-blue-500/10 border border-blue-500/20 rounded-full text-blue-300 text-xs font-bold tracking-wider mb-2">
                   BETA PREVIEW
                </div>
                <h1 className="text-4xl md:text-6xl font-black tracking-tight leading-none">
                  Simulador de <br/>
                  <span className="gradient-title">Grandes Decisões</span>
                </h1>
                <p className="text-lg text-slate-400 max-w-lg leading-relaxed">
                  Não tome decisões financeiras importantes no escuro. Utilize nossos algoritmos para simular cenários reais e projete o impacto no seu futuro.
                </p>
                <div className="flex gap-4 pt-2 justify-center lg:justify-start">
                   <button 
                      onClick={() => document.getElementById('simulators-grid').scrollIntoView({ behavior: 'smooth'})} 
                      className="cta-button shadow-lg hover:shadow-xl hover:-translate-y-1"
                   >
                      Começar Agora
                   </button>
                </div>
             </motion.div>
          </div>

          <div className="simulador-header-ring">
             <div className="flex justify-center py-10 md:py-0 scale-90 md:scale-100">
                <RodaDecisoes 
                   categories={categories} 
                   selectedCategory={selectedCategory} 
                   onSelectCategory={handleSelectCategory} 
                />
             </div>
          </div>
       </section>

       {/* Timeline / Journey Aggregation */}
       <section className="py-12 bg-slate-900/30 border-y border-white/5 backdrop-blur-sm relative z-20">
          <div className="max-w-7xl mx-auto px-6">
             <AbaJornada goals={goals} />
          </div>
       </section>

       {/* Simulators Grid */}
       <section id="simulators-grid" className="py-24 px-6 relative bg-slate-950">
          <div className="max-w-7xl mx-auto">
             <div className="flex flex-col gap-6 mb-12"> {/* Updated: flex-col, gap-6 */}
                <div>
                  <h2 className="text-3xl font-bold mb-2 text-white">Ferramentas Disponíveis</h2>
                  <p className="text-slate-400">
                     {selectedCategory 
                        ? <>Mostrando simuladores para: <span className="text-blue-400 font-bold">{selectedCategory.name}</span></>
                        : "Navegue pelas categorias para explorar."}
                  </p>
                </div>
                {categories.length > 0 && (
                   <div className="flex gap-2 overflow-x-auto pb-2 custom-scrollbar w-full"> {/* Updated: w-full, removed md:pb-0, max-w-full, md:max-w-md */}
                      {categories.map(cat => (
                         <button
                           key={cat.id}
                           onClick={() => handleSelectCategory(cat)}
                           className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors border ${selectedCategory?.id === cat.id ? 'bg-blue-600 border-blue-500 text-white' : 'bg-slate-800 border-white/10 text-slate-400 hover:text-white'}`}
                         >
                            {cat.name}
                         </button>
                      ))}
                   </div>
                )}
             </div>
             
             <GridSimuladores 
               selectedCategoryId={selectedCategory?.id}
               onSelectSimulator={setSelectedSimulator} 
             />
          </div>
       </section>

       {/* Modal */}
       {selectedSimulator && (
          <SimuladorModal 
             isOpen={!!selectedSimulator} 
             onClose={() => setSelectedSimulator(null)}
             simulator={selectedSimulator}
          />
       )}
    </div>
  );
}
