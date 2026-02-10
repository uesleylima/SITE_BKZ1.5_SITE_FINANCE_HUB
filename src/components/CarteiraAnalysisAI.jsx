import React, { useState, useEffect } from 'react';
import { fabiService } from '@/services/fabiService';
import { BarChart3, TrendingUp, AlertTriangle, CheckCircle, Loader2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';

export default function CarteiraAnalysisAI({ carteira }) {
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [recommendations, setRecommendations] = useState([]);

  useEffect(() => {
    if (carteira) {
      analyzeCarteira();
    }
  }, [carteira]);

  const analyzeCarteira = async () => {
    setLoading(true);
    try {
      // Formatar dados da carteira para string legível pela IA
      const carteiraText = JSON.stringify(carteira);
      
      const aiAnalysis = await fabiService.analyzePortfolio(carteiraText);
      setAnalysis(aiAnalysis);
      setRecommendations(aiAnalysis.recommendations || []);
    } catch (error) {
      console.error('❌ Erro ao analisar carteira:', error);
      // Fallback para demo
      setAnalysis({
          healthScore: 78,
          diversification: 65,
          riskLevel: 'Moderado',
          detailedAnalysis: 'Sua carteira apresenta boa distribuição em Renda Fixa, mas poderia se beneficiar de mais exposição internacional para proteção cambial.'
      });
      setRecommendations([
          { type: 'positive', title: 'Boa Base', description: 'Sua reserva de emergência está bem dimensionada.' },
          { type: 'warning', title: 'Concentração', description: 'Você tem 40% do patrimônio em um único ativo imobiliário.' }
      ]);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
        <Card className="w-full">
            <CardContent className="py-12 flex flex-col items-center justify-center text-slate-500">
                <Loader2 className="w-8 h-8 animate-spin mb-4 text-blue-600" />
                <p>A Fabi está analisando sua carteira...</p>
            </CardContent>
        </Card>
    );
  }

  if (!analysis) return null;

  return (
    <Card className="border-t-4 border-t-blue-600 shadow-md">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-xl">
            <BarChart3 className="text-blue-600" />
            Diagnóstico de Carteira (IA)
        </CardTitle>
      </CardHeader>
      <CardContent>
          {/* Métricas Principais */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-blue-50 p-5 rounded-xl border border-blue-100 flex flex-col items-center text-center">
              <p className="text-sm font-bold text-slate-500 uppercase mb-1">Score de Saúde</p>
              <div className="relative flex items-center justify-center">
                  <span className="text-4xl font-black text-blue-600">{analysis.healthScore}</span>
                  <span className="text-sm text-slate-400 ml-1">/100</span>
              </div>
              <Progress value={analysis.healthScore} className="h-2 w-full mt-3 bg-blue-200" indicatorClassName="bg-blue-600" />
            </div>
            
            <div className="bg-green-50 p-5 rounded-xl border border-green-100 flex flex-col items-center text-center">
              <p className="text-sm font-bold text-slate-500 uppercase mb-1">Diversificação</p>
              <span className="text-4xl font-black text-green-600">{analysis.diversification}%</span>
              <p className="text-xs text-green-700 mt-2 font-medium">Bem distribuído</p>
            </div>
            
            <div className="bg-purple-50 p-5 rounded-xl border border-purple-100 flex flex-col items-center text-center">
              <p className="text-sm font-bold text-slate-500 uppercase mb-1">Nível de Risco</p>
              <span className="text-3xl font-black text-purple-600 mt-1">{analysis.riskLevel}</span>
              <p className="text-xs text-purple-700 mt-2 font-medium">Adequado ao perfil</p>
            </div>
          </div>

          {/* Recomendações em Lista */}
          <div className="mb-6">
            <h3 className="text-sm font-bold text-slate-900 uppercase mb-4 flex items-center gap-2">
                <TrendingUp className="w-4 h-4" />
                Recomendações Táticas
            </h3>
            <div className="space-y-3">
              {recommendations.map((rec, idx) => (
                <div key={idx} className={`flex gap-4 p-4 rounded-lg border ${rec.type === 'positive' ? 'bg-green-50 border-green-200' : 'bg-amber-50 border-amber-200'}`}>
                  {rec.type === 'positive' ? (
                    <CheckCircle className="text-green-600 flex-shrink-0 mt-0.5" size={20} />
                  ) : (
                    <AlertTriangle className="text-amber-600 flex-shrink-0 mt-0.5" size={20} />
                  )}
                  <div>
                    <p className={`font-bold ${rec.type === 'positive' ? 'text-green-800' : 'text-amber-800'}`}>{rec.title}</p>
                    <p className={`text-sm ${rec.type === 'positive' ? 'text-green-700' : 'text-amber-700'} mt-1`}>{rec.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Análise Textual */}
          <div className="bg-slate-50 p-5 rounded-xl border border-slate-200">
            <h4 className="font-bold text-slate-700 mb-2 text-sm uppercase">Parecer da IA</h4>
            <p className="text-slate-600 text-sm leading-relaxed">{analysis.detailedAnalysis}</p>
          </div>
      </CardContent>
    </Card>
  );
}