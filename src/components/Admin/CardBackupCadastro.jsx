import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Download, Save, Loader2, FileText, Database } from 'lucide-react';
import { supabase } from '@/lib/customSupabaseClient';
import { useToast } from '@/components/ui/use-toast';
import { useAuth } from '@/contexts/SupabaseAuthContext';

export default function CardBackupCadastro({ userId }) {
  const { user } = useAuth(); // Logged in user (admin)
  const { toast } = useToast();
  const targetUserId = userId || user?.id; // Defaults to self if no userId provided (for testing/self-backup)

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  // Data State
  const [snapshots, setSnapshots] = useState({
    entendendoVoce: null,
    seusInvestimentos: null
  });
  
  // Notes State
  const [notes, setNotes] = useState({
    entendendoVoce: '',
    seusInvestimentos: ''
  });

  useEffect(() => {
    if (targetUserId) loadData();
  }, [targetUserId]);

  const loadData = async () => {
    try {
      setLoading(true);
      
      // 1. Fetch current live data from diagnosticos
      // Note: Assuming 'diagnosticos_financeiros' holds the structured jsonb data
      const { data: diagnosticoData, error: diagError } = await supabase
        .from('diagnosticos_financeiros')
        .select('dados_pessoais, investimentos')
        .eq('cliente_id', targetUserId) // Assuming cliente_id maps to user_id in this context or adapting based on schema
        .maybeSingle();

      if (diagError) console.warn('Error fetching diagnostico:', diagError);

      // 2. Fetch existing backup notes if any
      const { data: backupData, error: backupError } = await supabase
        .from('client_backup')
        .select('*')
        .eq('user_id', targetUserId)
        .maybeSingle();

      if (backupError) console.warn('Error fetching backup:', backupError);

      setSnapshots({
        entendendoVoce: diagnosticoData?.dados_pessoais || {},
        seusInvestimentos: diagnosticoData?.investimentos || {}
      });

      if (backupData) {
        setNotes({
          entendendoVoce: backupData.entendendo_voce_notes || '',
          seusInvestimentos: backupData.seus_investimentos_notes || ''
        });
      }

    } catch (err) {
      console.error('Error loading backup data:', err);
      toast({
        title: 'Erro ao carregar dados',
        description: 'Não foi possível buscar as informações do cliente.',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSaveBackup = async () => {
    try {
      setSaving(true);

      const backupData = {
        user_id: targetUserId,
        entendendo_voce_snapshot: snapshots.entendendoVoce,
        seus_investimentos_snapshot: snapshots.seusInvestimentos,
        entendendo_voce_notes: notes.entendendoVoce,
        seus_investimentos_notes: notes.seusInvestimentos,
        updated_at: new Date().toISOString()
      };

      const { error } = await supabase
        .from('client_backup')
        .upsert(backupData);

      if (error) throw error;

      toast({
        title: 'Backup Realizado',
        description: 'Snapshots e anotações salvos com sucesso.',
      });

    } catch (err) {
      console.error('Error saving backup:', err);
      toast({
        title: 'Erro ao salvar backup',
        description: 'Falha ao persistir os dados.',
        variant: 'destructive'
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="flex justify-center p-4"><Loader2 className="animate-spin" /></div>;

  return (
    <Card className="border-slate-200 shadow-sm hover:shadow-md transition-shadow">
      <CardHeader className="bg-slate-50/50 pb-4 border-b">
        <div className="flex justify-between items-start">
           <div className="p-2 bg-amber-100 text-amber-700 rounded-lg">
               <Database className="w-5 h-5" />
           </div>
        </div>
        <CardTitle className="mt-4 text-xl">Cadastro do Cliente (Backup)</CardTitle>
        <CardDescription>Snapshot dos dados e anotações manuais.</CardDescription>
      </CardHeader>
      
      <CardContent className="space-y-6 pt-6">
        
        {/* Entendendo Você Section */}
        <div className="space-y-2">
            <div className="flex items-center justify-between">
                <h4 className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                    <FileText size={14} /> Entendendo Você
                </h4>
                <span className="text-xs text-slate-400">
                    {Object.keys(snapshots.entendendoVoce || {}).length} campos
                </span>
            </div>
            <Textarea 
                placeholder="Anotações sobre o perfil pessoal..." 
                value={notes.entendendoVoce}
                onChange={(e) => setNotes(prev => ({ ...prev, entendendoVoce: e.target.value }))}
                className="text-xs min-h-[80px]"
            />
        </div>

        {/* Seus Investimentos Section */}
        <div className="space-y-2">
            <div className="flex items-center justify-between">
                <h4 className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                    <FileText size={14} /> Seus Investimentos
                </h4>
                <span className="text-xs text-slate-400">
                    {Object.keys(snapshots.seusInvestimentos || {}).length} campos
                </span>
            </div>
            <Textarea 
                placeholder="Anotações sobre os investimentos atuais..." 
                value={notes.seusInvestimentos}
                onChange={(e) => setNotes(prev => ({ ...prev, seusInvestimentos: e.target.value }))}
                className="text-xs min-h-[80px]"
            />
        </div>

      </CardContent>

      <CardFooter className="pt-2 bg-slate-50/30 border-t">
        <Button 
            className="w-full bg-slate-900 hover:bg-slate-800 text-white" 
            onClick={handleSaveBackup}
            disabled={saving}
        >
            {saving ? (
                <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Salvando...
                </>
            ) : (
                <>
                    <Download className="w-4 h-4 mr-2" /> Salvar Snapshot & Notas
                </>
            )}
        </Button>
      </CardFooter>
    </Card>
  );
}