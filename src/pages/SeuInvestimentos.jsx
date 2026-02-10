
import React from 'react';
import { Helmet } from 'react-helmet';
import SeuInvestimentosContainer from '@/components/seus-investimentos/SeuInvestimentosContainer';

export default function SeuInvestimentos() {
  return (
    <>
      <Helmet>
        <title>Seus Investimentos | BKZ Capital</title>
        <meta name="description" content="Mapeie seu patrimônio e investimentos na jornada BKZ Capital." />
      </Helmet>
      
      <SeuInvestimentosContainer />
    </>
  );
}
