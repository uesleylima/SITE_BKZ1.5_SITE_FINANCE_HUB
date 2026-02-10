import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { useToast } from '@/components/ui/use-toast';
import { Upload, FileText, Loader2, CheckCircle2 } from 'lucide-react';
import { parseCSV, bulkImportOpportunities } from '@/utils/adminOportunidades';
import { useAuth } from '@/contexts/SupabaseAuthContext';

const ImportarCSV = () => {
  const { toast } = useToast();
  const { user } = useAuth();
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState([]);
  const [loading, setLoading] = useState(false);
  const [successCount, setSuccessCount] = useState(0);

  const handleFileChange = async (e) => {
    const selected = e.target.files[0];
    if (selected) {
      setFile(selected);
      try {
        const data = await parseCSV(selected);
        setPreview(data.slice(0, 5)); // Preview first 5 rows
      } catch (err) {
        toast({ variant: "destructive", title: "Erro ao ler CSV", description: err.message });
      }
    }
  };

  const handleImport = async () => {
    if (!file) return;
    if (!user) {
      toast({ variant: "destructive", title: "Erro de autenticação", description: "Você precisa estar logado." });
      return;
    }

    setLoading(true);
    try {
      const data = await parseCSV(file);
      // Ensure basic required fields or defaults
      const cleanedData = data.map(row => ({
         ...row,
         // Ensure title and type exist as they are NOT NULL in DB
         title: row.title || row.name || row.ticker || 'Importado via CSV',
         type: row.type || row.asset_class || 'asset',
         is_active: true,
         created_at: new Date(),
         updated_at: new Date()
      }));

      const { data: imported, error } = await bulkImportOpportunities(cleanedData);
      
      if (error) throw error;
      
      setSuccessCount(imported?.length || cleanedData.length);
      toast({ 
        title: "Importação concluída!", 
        description: `${imported?.length || cleanedData.length} itens processados.`,
        className: "bg-green-600 text-white" 
      });
      setFile(null);
      setPreview([]);

    } catch (error) {
      console.error("Import error:", error);
      toast({ variant: "destructive", title: "Erro na importação", description: error.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
       <Card className="border-2 border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50">
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
             <div className="p-4 bg-white dark:bg-slate-800 rounded-full mb-4 shadow-sm">
                <Upload className="w-8 h-8 text-blue-500" />
             </div>
             <h3 className="text-lg font-bold mb-2">Importar Oportunidades via CSV</h3>
             <p className="text-sm text-slate-500 mb-6 max-w-sm">
                Carregue um arquivo .csv com as colunas corretas (ticker, name, house, etc.) para adicionar em massa.
             </p>
             
             <div className="relative">
                <Input 
                   type="file" 
                   accept=".csv" 
                   onChange={handleFileChange} 
                   className="hidden" 
                   id="csv-upload" 
                />
                <Button variant="outline" onClick={() => document.getElementById('csv-upload').click()}>
                   Selecionar Arquivo
                </Button>
             </div>
             
             {file && (
                <div className="mt-4 flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800 px-3 py-1.5 rounded-md border shadow-sm">
                   <FileText className="w-4 h-4 text-blue-500" />
                   {file.name}
                </div>
             )}
          </CardContent>
       </Card>

       {preview.length > 0 && (
          <div className="space-y-2">
             <h4 className="font-bold text-sm text-slate-500 uppercase">Pré-visualização (5 itens)</h4>
             <div className="border rounded-md overflow-hidden bg-white dark:bg-slate-900">
                <div className="overflow-x-auto">
                   <table className="w-full text-xs text-left">
                      <thead className="bg-slate-100 dark:bg-slate-800 text-slate-600 font-bold border-b">
                         <tr>
                            {Object.keys(preview[0]).slice(0, 5).map(k => (
                               <th key={k} className="p-2">{k}</th>
                            ))}
                         </tr>
                      </thead>
                      <tbody>
                         {preview.map((row, i) => (
                            <tr key={i} className="border-b last:border-0 hover:bg-slate-50">
                               {Object.values(row).slice(0, 5).map((v, j) => (
                                  <td key={j} className="p-2">{String(v)}</td>
                               ))}
                            </tr>
                         ))}
                      </tbody>
                   </table>
                </div>
             </div>
             <Button onClick={handleImport} disabled={loading} className="w-full bg-slate-900 text-white mt-4">
                {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <CheckCircle2 className="w-4 h-4 mr-2" />}
                Confirmar Importação
             </Button>
          </div>
       )}

       {successCount > 0 && (
          <div className="p-4 bg-green-50 text-green-700 border border-green-200 rounded-md text-center">
             <CheckCircle2 className="w-8 h-8 mx-auto mb-2 text-green-600" />
             <p className="font-bold">Sucesso!</p>
             <p>{successCount} oportunidades foram importadas para o banco de dados.</p>
          </div>
       )}
    </div>
  );
};

export default ImportarCSV;