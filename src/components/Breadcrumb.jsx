import React from 'react';
import { useLocation, Link } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';
import { cn } from '@/lib/utils';

// Map of paths to friendly names
const routeMap = {
  'dashboard': 'Dashboard',
  'primeiros-passos': 'Primeiros Passos',
  'entendendo-voce': 'Entendendo Você',
  'aprenda-com-a-gente': 'Aprenda com a Gente',
  'bussola-investidor': 'Bússola do Investidor',
  'acelerador': 'Acelerador',
  'investimentos': 'Investimentos',
  'planejamento': 'Planejamento',
  'credito': 'Crédito',
  'para-sua-familia': 'Para Sua Família',
  'para-carteiras': 'Para Carteiras',
  'monitoramento': 'Monitoramento',
  'educacao': 'Educação',
  'admin': 'Administração',
  'perfil': 'Perfil',
  'seguranca': 'Segurança',
  'financas': 'Finanças Pessoais',
  
  // Sub-items
  'metas': 'Metas e Objetivos',
  'reserva-emergencia': 'Reserva de Emergência',
  'realizar-sonho': 'Realizar um Sonho',
  'trocar-carro': 'Trocar Carro',
  'comprar-casa': 'Comprar Casa',
  'fazer-viagem': 'Fazer Viagem',
  'escola-criancas': 'Escola das Crianças',
  'trade': 'Trade',
  'day-trade': 'Day Trade',
  'swing-trade': 'Swing Trade',
  'oportunidade-dia': 'Oportunidade do Dia',
  'oportunidade-semana': 'Oportunidade da Semana',
  'carteiras': 'Carteiras Recomendadas',
  'criar-usuario': 'Criar Usuário',
};

const Breadcrumb = ({ className }) => {
  const location = useLocation();
  const pathnames = location.pathname.split('/').filter((x) => x);

  // If we are at root dashboard, maybe don't show full breadcrumb or just show Home > Dashboard
  // But user requested breadcrumb.
  
  return (
    <nav className={cn("flex items-center text-sm text-muted-foreground mb-6", className)} aria-label="Breadcrumb">
      <ol className="flex items-center flex-wrap gap-1 md:gap-2">
        {/* Home Icon */}
        <li className="inline-flex items-center">
          <Link 
            to="/dashboard" 
            className="inline-flex items-center text-slate-500 hover:text-blue-600 transition-colors"
          >
            <Home className="w-4 h-4" />
            <span className="sr-only">Home</span>
          </Link>
        </li>

        {pathnames.map((value, index) => {
          const isLast = index === pathnames.length - 1;
          const to = `/${pathnames.slice(0, index + 1).join('/')}`;
          
          // Get readable name from map or capitalize key
          const name = routeMap[value] || value.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());

          return (
            <li key={to} className="inline-flex items-center">
              <ChevronRight className="w-4 h-4 text-slate-300 mx-1" />
              {isLast ? (
                <span className="font-semibold text-blue-700 dark:text-blue-400">
                  {name}
                </span>
              ) : (
                <Link 
                  to={to}
                  className="text-slate-500 hover:text-blue-600 transition-colors font-medium"
                >
                  {name}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
};

export default Breadcrumb;