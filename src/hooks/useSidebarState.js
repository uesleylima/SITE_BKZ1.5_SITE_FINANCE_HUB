import { useState, useEffect, useCallback } from 'react';
import { useLocation } from 'react-router-dom';

export const useSidebarState = () => {
  const location = useLocation();
  
  // Initialize with 'primeiros-passos' open by default
  const [expandedGroups, setExpandedGroups] = useState({
    'primeiros-passos': true,
    'diagnostico-financeiro': false,
    'planejamento-financeiro': false,
    'resumo-financeiro': false
  });

  // Map routes to their menu structure
  // Format: route_pattern: { mainGroup, subGroup, itemId }
  const routeToMenuMap = {
    // Primeiros Passos
    '/primeiros-passos': { mainGroup: 'primeiros-passos', itemId: 'entenda-plataforma' },
    
    // Diagnóstico Financeiro (Jornada R1)
    '/jornada-r1/entendendo-voce': { mainGroup: 'primeiros-passos', subGroup: 'diagnostico-financeiro', itemId: 'r1-entendendo-voce' },
    '/jornada-r1/investimentos': { mainGroup: 'primeiros-passos', subGroup: 'diagnostico-financeiro', itemId: 'r1-investimentos' },
    '/jornada-r1/imoveis': { mainGroup: 'primeiros-passos', subGroup: 'diagnostico-financeiro', itemId: 'r1-imoveis' },
    '/jornada-r1/negocios': { mainGroup: 'primeiros-passos', subGroup: 'diagnostico-financeiro', itemId: 'r1-negocios' },
    '/jornada-r1/financas-pessoais': { mainGroup: 'primeiros-passos', subGroup: 'diagnostico-financeiro', itemId: 'r1-financas' },
    '/jornada-r1/objetivos': { mainGroup: 'primeiros-passos', subGroup: 'diagnostico-financeiro', itemId: 'r1-objetivos' },
    
    // Planejamento Financeiro
    '/planejamento/metas': { mainGroup: 'primeiros-passos', subGroup: 'planejamento-financeiro', itemId: 'metas-financeiras' },
    '/financas/dashboard': { mainGroup: 'primeiros-passos', subGroup: 'planejamento-financeiro', itemId: 'financas-pessoais' },
    '/financas': { mainGroup: 'primeiros-passos', subGroup: 'planejamento-financeiro', itemId: 'financas-pessoais' },
    
    // Resumo Financeiro
    '/resumo-financeiro': { mainGroup: 'primeiros-passos', subGroup: 'resumo-financeiro', itemId: 'resumo-geral' },
    '/jornada-r1/estrategia': { mainGroup: 'primeiros-passos', subGroup: 'resumo-financeiro', itemId: 'r1-estrategia' },
    '/jornada-r1/relatorios': { mainGroup: 'primeiros-passos', subGroup: 'resumo-financeiro', itemId: 'r1-relatorios' },

    // Other Main Sections
    '/dashboard': { itemId: 'home' },
    '/investimentos/melhores-oportunidades': { mainGroup: 'quero-investir', itemId: 'melhores-oportunidades' },
    '/investimentos': { mainGroup: 'quero-investir', itemId: 'investimento-geral' },
    '/trade/bolsa-valores': { mainGroup: 'acelerador-investimentos', itemId: 'bolsa-valores' },
    '/trade/day-trade': { mainGroup: 'acelerador-investimentos', itemId: 'day-trade' },
    '/trade/swing-trade': { mainGroup: 'acelerador-investimentos', itemId: 'swing-trade' },
    '/acelerador': { mainGroup: 'alavancando', itemId: 'estrategias' },
    '/credito': { mainGroup: 'credito', itemId: 'opcoes-credito' },
    '/validador-investimento': { mainGroup: 'avaliar', itemId: 'avaliacao-portfolio' },
    '/para-carteiras': { mainGroup: 'portfolios', itemId: 'recomendacoes' },
    '/admin': { mainGroup: 'admin', itemId: 'configuracoes' }
  };

  // Find the active configuration based on current path
  const getActiveConfig = useCallback((pathname) => {
    // Direct match
    if (routeToMenuMap[pathname]) {
      return routeToMenuMap[pathname];
    }
    
    // Partial match (for sub-routes like /financas/dashboard/details)
    const matchingRoute = Object.keys(routeToMenuMap).find(route => 
      pathname.startsWith(route) && route !== '/'
    );
    
    return matchingRoute ? routeToMenuMap[matchingRoute] : null;
  }, []);

  // Update expanded state when route changes
  useEffect(() => {
    const config = getActiveConfig(location.pathname);
    
    if (config) {
      setExpandedGroups(prev => {
        const next = { ...prev };
        if (config.mainGroup) next[config.mainGroup] = true;
        if (config.subGroup) next[config.subGroup] = true;
        return next;
      });
    }
  }, [location.pathname, getActiveConfig]);

  const toggleGroup = useCallback((groupId) => {
    setExpandedGroups(prev => ({
      ...prev,
      [groupId]: !prev[groupId]
    }));
  }, []);

  const getActiveItem = useCallback(() => {
    const config = getActiveConfig(location.pathname);
    return config ? config.itemId : null;
  }, [location.pathname, getActiveConfig]);

  return {
    expandedGroups,
    toggleGroup,
    getActiveItem,
    currentRoute: location.pathname
  };
};