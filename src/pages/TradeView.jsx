import React from 'react';
import { useParams, Navigate } from 'react-router-dom';
import DashboardLayout from '@/components/DashboardLayout';
import { Helmet } from 'react-helmet';

// Import the reconstructed grids
import DayTradeGrid from '@/components/accelerator/DayTradeGrid';
import OpportunityGrid from '@/components/accelerator/OpportunityGrid';
import StockMarketGrid from '@/components/accelerator/StockMarketGrid';
import RecommendedPortfolioGrid from '@/components/accelerator/RecommendedPortfolioGrid';

const TradeView = () => {
  const { type } = useParams();

  // Map route params to components/titles
  const renderContent = () => {
    switch (type) {
      case 'bolsa-valores':
        return <StockMarketGrid />;
      case 'day-trade':
        return <DayTradeGrid />;
      case 'oportunidade-dia':
        return <OpportunityGrid type="dia" />;
      case 'oportunidade-semana':
        return <OpportunityGrid type="semana" />;
      case 'swing-trade':
        // Reuse Day Trade Grid logic or create specific if needed, usually similar structure
        // For now, we can reuse Day Trade or create a placeholder if it differs significantly
        // Let's reuse Day Trade but maybe we can customize it later.
        // Actually, let's just use StockMarketGrid as placeholder if no specific grid exists yet
        return <StockMarketGrid />; 
      case 'carteira-recomendada':
        return <RecommendedPortfolioGrid />;
      default:
        return <Navigate to="/dashboard" replace />;
    }
  };

  const getTitle = () => {
    switch (type) {
      case 'bolsa-valores': return 'Bolsa de Valores';
      case 'day-trade': return 'Day Trade';
      case 'oportunidade-dia': return 'Oportunidade do Dia';
      case 'oportunidade-semana': return 'Oportunidade da Semana';
      case 'swing-trade': return 'Swing Trade';
      case 'carteira-recomendada': return 'Carteira Recomendada';
      default: return 'Trade';
    }
  };

  return (
    <DashboardLayout>
      <Helmet>
        <title>{getTitle()} - BKZ Capital</title>
      </Helmet>
      
      <div className="animate-in fade-in-50 duration-500">
        <h1 className="text-3xl font-bold text-slate-800 mb-6">{getTitle()}</h1>
        {renderContent()}
      </div>
    </DashboardLayout>
  );
};

export default TradeView;