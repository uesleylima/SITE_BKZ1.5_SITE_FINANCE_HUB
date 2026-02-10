import React from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import BussolaGrid from '@/components/BussolaGrid/BussolaGrid';
import { Helmet } from 'react-helmet';

export default function BussolaDoInvestidor() {
  return (
    <DashboardLayout>
      <Helmet>
        <title>Bússola do Investidor - BKZ Capital Hub</title>
      </Helmet>
      
      <div className="space-y-6">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-cyan-600 rounded-lg p-8 text-white">
          <h1 className="text-3xl font-bold mb-2">🧭 Bússola do Investidor</h1>
          <p className="text-blue-100">
            Orientação prática baseada em dados reais do Banco Central
          </p>
        </div>

        {/* Grid */}
        <BussolaGrid />
      </div>
    </DashboardLayout>
  );
}