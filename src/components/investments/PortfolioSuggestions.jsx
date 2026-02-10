import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { portfolioService } from '@/services/portfolioService';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Lightbulb, ArrowRight, ShieldCheck, TrendingUp, AlertTriangle } from 'lucide-react';
import { useAuth } from '@/contexts/SupabaseAuthContext';

const PortfolioSuggestions = ({ portfolio }) => {
  const { user } = useAuth();
  const [suggestions, setSuggestions] = useState([]);
  const [avatar, setAvatar] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;
      setLoading(true);
      try {
        // Fetch READ-ONLY Avatar data
        const { data: avatarData } = await supabase
          .from('avatar_financeiro')
          .select('nome_avatar, classificacao, recomendacao_longo_prazo, trilhas_recomendadas')
          .eq('user_id', user.id)
          .maybeSingle();
        
        setAvatar(avatarData);

        // Generate suggestions
        if (portfolio) {
          const generated = portfolioService.generateSuggestions(portfolio, avatarData);
          setSuggestions(generated);
        }
      } catch (error) {
        console.error('Error generating suggestions:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user, portfolio]);

  if (loading) return <div className="p-8 text-center text-slate-500">Analisando seu perfil e carteira...</div>;

  return (
    <div className="space-y-6">
       <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-yellow-100 rounded-full text-yellow-600">
             <Lightbulb className="w-6 h-6" />
          </div>
          <div>
             <h3 className="text-xl font-bold">Sugestões de Otimização</h3>
             {avatar ? (
                <p className="text-sm text-slate-500">
                   Baseado no seu perfil <strong>{avatar.classificacao}</strong> e seu portfólio atual.
                </p>
             ) : (
                <p className="text-sm text-slate-500">Baseado na análise da sua carteira.</p>
             )}
          </div>
       </div>

       <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {suggestions.map((sug, idx) => {
             // Styling based on type
             let borderClass = 'border-slate-200';
             let icon = <Lightbulb className="w-5 h-5 text-slate-500" />;
             
             if (sug.type === 'warning') {
                borderClass = 'border-amber-200 bg-amber-50 dark:bg-amber-900/10 dark:border-amber-800';
                icon = <AlertTriangle className="w-5 h-5 text-amber-600" />;
             } else if (sug.type === 'opportunity') {
                borderClass = 'border-green-200 bg-green-50 dark:bg-green-900/10 dark:border-green-800';
                icon = <TrendingUp className="w-5 h-5 text-green-600" />;
             } else if (sug.type === 'strategy') {
                borderClass = 'border-blue-200 bg-blue-50 dark:bg-blue-900/10 dark:border-blue-800';
                icon = <ShieldCheck className="w-5 h-5 text-blue-600" />;
             }

             return (
               <Card key={idx} className={`${borderClass} shadow-sm hover:shadow-md transition-shadow`}>
                  <CardHeader className="pb-2">
                     <div className="flex justify-between items-start">
                        <CardTitle className="text-base flex items-center gap-2">
                           {icon} {sug.title}
                        </CardTitle>
                        <Badge variant="outline" className="text-xs uppercase font-bold opacity-70">
                           {sug.type === 'warning' ? 'Atenção' : sug.type === 'opportunity' ? 'Oportunidade' : 'Estratégia'}
                        </Badge>
                     </div>
                  </CardHeader>
                  <CardContent>
                     <CardDescription className="text-slate-700 dark:text-slate-300 mb-4">
                        {sug.description}
                     </CardDescription>
                     <Button variant="outline" size="sm" className="w-full bg-white dark:bg-transparent border-current opacity-80 hover:opacity-100">
                        {sug.action} <ArrowRight className="w-3 h-3 ml-2" />
                     </Button>
                  </CardContent>
               </Card>
             );
          })}
       </div>
    </div>
  );
};

export default PortfolioSuggestions;