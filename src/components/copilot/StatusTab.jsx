import React, { useState, useEffect } from 'react';
import { copilotService } from '@/services/copilotService';
import { Loader2, Database, Search, FileText, CheckCircle2 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

export default function StatusTab() {
  const [stats, setStats] = useState({
    discovered: 0,
    extracted: 0,
    published: 0,
    total: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const data = await copilotService.getDiscoveryStats();
      setStats(data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-48 w-full">
        <Loader2 className="w-8 h-8 animate-spin text-purple-600" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 animate-in fade-in-50">
          <Card className="bg-white border-slate-200">
            <CardContent className="pt-6">
              <div className="flex items-center gap-2 mb-2">
                 <Database className="w-4 h-4 text-slate-500" />
                 <p className="text-slate-600 text-sm font-medium uppercase">Total</p>
              </div>
              <p className="text-3xl font-bold text-slate-900">{stats.total}</p>
            </CardContent>
          </Card>

          <Card className="bg-white border-yellow-200">
            <CardContent className="pt-6">
              <div className="flex items-center gap-2 mb-2">
                 <Search className="w-4 h-4 text-yellow-600" />
                 <p className="text-yellow-700 text-sm font-medium uppercase">Descobertos</p>
              </div>
              <p className="text-3xl font-bold text-yellow-600">{stats.discovered}</p>
            </CardContent>
          </Card>

          <Card className="bg-white border-blue-200">
            <CardContent className="pt-6">
              <div className="flex items-center gap-2 mb-2">
                 <FileText className="w-4 h-4 text-blue-600" />
                 <p className="text-blue-700 text-sm font-medium uppercase">Extraídos</p>
              </div>
              <p className="text-3xl font-bold text-blue-600">{stats.extracted}</p>
            </CardContent>
          </Card>

          <Card className="bg-white border-green-200">
            <CardContent className="pt-6">
              <div className="flex items-center gap-2 mb-2">
                 <CheckCircle2 className="w-4 h-4 text-green-600" />
                 <p className="text-green-700 text-sm font-medium uppercase">Publicados</p>
              </div>
              <p className="text-3xl font-bold text-green-600">{stats.published}</p>
            </CardContent>
          </Card>
        </div>
        
        <div className="flex justify-center">
            <Button variant="outline" onClick={fetchStats}>
                Atualizar Estatísticas
            </Button>
        </div>
    </div>
  );
}