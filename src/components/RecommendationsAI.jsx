import React, { useState, useEffect } from 'react';
import { fabiService } from '@/services/fabiService';
import { Lightbulb, Star, TrendingUp, Loader2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function RecommendationsAI({ userProfile, carteira }) {
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (userProfile || carteira) {
      generateRecommendations();
    }
  }, [userProfile, carteira]);

  const generateRecommendations = async () => {
    setLoading(true);
    try {
      const profileText = JSON.stringify(userProfile || { profile: 'Moderado' });
      const carteiraText = JSON.stringify(carteira || {});

      const recs = await fabiService.generateInvestmentRecommendations(profileText, carteiraText);
      setRecommendations(recs);
    } catch (error) {
      console.error('❌ Erro ao gerar recomendações:', error);
      // Fallback
      setRecommendations([
          { title: 'Aumentar Renda Fixa', description: 'Com a SELIC alta, aproveite pós-fixados.', rating: 5, expectedReturn: 12.5 },
          { title: 'Diversificar em FIIs', description: 'Bons dividendos mensais isentos de IR.', rating: 4, expectedReturn: 10.2 }
      ]);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
        <Card>
            <CardContent className="py-8 text-center text-slate-500">
                <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" />
                Gerando recomendações personalizadas...
            </CardContent>
        </Card>
    );
  }

  return (
    <Card className="border-l-4 border-l-yellow-500 shadow-md">
      <CardHeader>
         <CardTitle className="text-xl flex items-center gap-2">
            <Lightbulb className="text-yellow-500 fill-yellow-500" />
            Recomendações Personalizadas
         </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 gap-4">
            {recommendations.map((rec, idx) => (
            <div key={idx} className="border border-slate-200 p-4 bg-white rounded-lg hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between mb-2">
                    <h3 className="font-bold text-slate-800 text-lg">{rec.title}</h3>
                    <div className="flex gap-1">
                        {[...Array(5)].map((_, i) => (
                        <Star 
                            key={i} 
                            size={14} 
                            className={i < rec.rating ? "fill-yellow-400 text-yellow-400" : "text-slate-200"} 
                        />
                        ))}
                    </div>
                </div>
                <p className="text-sm text-slate-600 mb-4">{rec.description}</p>
                <div className="flex items-center gap-2 text-blue-600 font-bold bg-blue-50 px-3 py-1.5 rounded-full w-fit text-sm">
                    <TrendingUp size={16} />
                    Retorno Estimado: {rec.expectedReturn}% a.a.
                </div>
            </div>
            ))}
        </div>
      </CardContent>
    </Card>
  );
}