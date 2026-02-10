import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, TrendingUp, Zap, ChevronRight, Menu, X, BarChart3, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';

const CarteirasLayout = ({ children }) => {
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const searchParams = new URLSearchParams(location.search);
  const currentFilter = searchParams.get('filter');

  // Logic: If no filter is present, default to 'Ultra Conservadora' for active state visualization
  const activeFilter = currentFilter || 'Ultra Conservadora';

  const carteiras = [
    { 
      name: 'Ultra Conservadora', 
      path: '/para-carteiras?filter=Ultra Conservadora', 
      icon: Lock, 
      color: 'text-blue-500',
      activeColor: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-800'
    },
    { 
      name: 'Conservadora', 
      path: '/para-carteiras?filter=Conservadora', 
      icon: Shield, 
      color: 'text-green-500',
      activeColor: 'bg-green-50 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-300 dark:border-green-800'
    },
    { 
      name: 'Moderada', 
      path: '/para-carteiras?filter=Moderada', 
      icon: TrendingUp, 
      color: 'text-amber-500',
      activeColor: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-300 dark:border-amber-800'
    },
    { 
      name: 'Agressiva', 
      path: '/para-carteiras?filter=Agressiva', 
      icon: Zap, 
      color: 'text-red-500',
      activeColor: 'bg-red-50 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-300 dark:border-red-800'
    },
  ];

  // Close mobile menu when route changes
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname, location.search]);

  return (
    <div className="flex flex-col lg:flex-row min-h-[calc(100vh-4rem)]">
      {/* Mobile Header for Sub-navigation */}
      <div className="lg:hidden flex items-center justify-between p-4 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
        <span className="font-bold text-lg flex items-center gap-2">
            <BarChart3 className="w-5 h-5"/> Carteiras Recomendadas
        </span>
        <Button variant="ghost" size="icon" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
          {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </Button>
      </div>

      {/* Sidebar Navigation */}
      <AnimatePresence>
        {(mobileMenuOpen || window.innerWidth >= 1024) && (
          <motion.aside
            initial={{ x: -300, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -300, opacity: 0 }}
            className={`
              fixed inset-y-0 left-0 z-40 w-64 bg-slate-50 dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 transform lg:relative lg:translate-x-0 lg:block
              ${mobileMenuOpen ? 'block pt-20 shadow-2xl' : 'hidden lg:block'}
            `}
          >
            <div className="p-6 sticky top-0">
               <h2 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-6 hidden lg:block">
                  Selecione o Perfil
               </h2>
               <nav className="space-y-2">
                  {carteiras.map((item) => {
                    const isActive = activeFilter === item.name;
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.name}
                        to={item.path}
                        className={`
                          flex items-center justify-between w-full p-3 rounded-lg text-sm font-medium transition-all border
                          ${isActive 
                            ? `${item.activeColor} shadow-sm` 
                            : 'border-transparent text-slate-600 hover:bg-white hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/50 dark:hover:text-white'
                          }
                        `}
                      >
                        <div className="flex items-center gap-3">
                          <Icon className={`w-4 h-4 ${isActive ? 'opacity-100' : item.color}`} />
                          <span>{item.name}</span>
                        </div>
                        {isActive && <ChevronRight className="w-4 h-4 opacity-70" />}
                      </Link>
                    );
                  })}
               </nav>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <main className="flex-1 p-4 lg:p-8 overflow-y-auto">
        {children}
      </main>

       {/* Mobile Overlay */}
       {mobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}
    </div>
  );
};

export default CarteirasLayout;