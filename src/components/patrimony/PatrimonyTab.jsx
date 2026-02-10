import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { patrimonioService } from '@/services/patrimonyService';
import PatrimonySummary from './PatrimonySummary';
import PatrimonyList from './PatrimonyList';
import PatrimonyForm from './PatrimonyForm';
import PatrimonyChart from './PatrimonyChart';
import { Button } from '@/components/ui/button';
import { RefreshCw } from 'lucide-react';

const PatrimonyTab = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState({ financial: 0, manual: 0, total: 0 });
  const [assets, setAssets] = useState([]);
  const [history, setHistory] = useState([]);
  
  // Form State
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [assetToEdit, setAssetToEdit] = useState(null);

  const fetchData = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const [totals, list, hist] = await Promise.all([
        patrimonioService.calculateTotalPatrimony(user.id),
        patrimonioService.getManualAssets(user.id),
        patrimonioService.getHistory(user.id)
      ]);
      
      setSummary(totals);
      setAssets(list);
      setHistory(hist);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [user]);

  const handleEdit = (asset) => {
    setAssetToEdit(asset);
    setIsFormOpen(true);
  };

  const handleCreateSnapshot = async () => {
    await patrimonioService.createSnapshot(user.id);
    fetchData();
  };

  if (loading && !summary.total) return <div className="p-8 text-center text-slate-500">Carregando seu patrimônio...</div>;

  return (
    <div className="space-y-8 animate-in slide-in-from-bottom-4">
      <div className="flex justify-end">
         <Button variant="outline" size="sm" onClick={handleCreateSnapshot} title="Salvar histórico atual">
            <RefreshCw className="w-4 h-4 mr-2" /> Atualizar Snapshot
         </Button>
      </div>

      <PatrimonySummary data={summary} />
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
         <PatrimonyList 
            assets={assets} 
            userId={user.id} 
            onEdit={handleEdit} 
            onRefresh={fetchData} 
         />
         <PatrimonyChart history={history} />
      </div>

      <PatrimonyForm 
         open={isFormOpen} 
         onOpenChange={setIsFormOpen} 
         assetToEdit={assetToEdit} 
         userId={user?.id}
         onSuccess={fetchData}
      />
    </div>
  );
};

export default PatrimonyTab;