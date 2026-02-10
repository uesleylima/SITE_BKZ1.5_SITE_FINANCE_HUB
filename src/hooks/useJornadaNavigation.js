import { useNavigate, useLocation } from 'react-router-dom';
import { useCallback } from 'react';

export function useJornadaNavigation() {
  const navigate = useNavigate();
  const location = useLocation();

  const startJornada = useCallback((tipo) => {
    // Maps internal types to URL slugs
    const routeMap = {
      'R1_ENTENDENDO_VOCE': '/jornada-r1/entendendo-voce',
      'R1_INVESTIMENTOS': '/jornada-r1/investimentos',
      'R1_PLANEJAMENTO': '/jornada-r1/planejamento',
      'R1_RESUMO': '/jornada-r1/resumo'
    };

    const route = routeMap[tipo] || '/dashboard';
    navigate(route);
  }, [navigate]);

  const goBackToDashboard = useCallback(() => {
    navigate('/dashboard');
  }, [navigate]);

  return {
    startJornada,
    goBackToDashboard,
    currentPath: location.pathname
  };
}