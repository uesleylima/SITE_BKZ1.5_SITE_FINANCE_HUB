import React, { useState, useEffect } from 'react';
import { 
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription 
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Loader2, Search, PlusCircle, AlertCircle, ArrowRight } from 'lucide-react';
import { metasService } from '@/services/metasService';
import { metasUtils } from '@/utils/metasUtils';
import { useDebounce } from '@/hooks/useDebounce';

const MetasInteligentePicker = ({ isOpen, onClose, onSelect, searchKeyword = '', userId }) => {
  const [searchTerm, setSearchTerm] = useState(searchKeyword);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  
  const debouncedSearchTerm = useDebounce(searchTerm, 500);

  useEffect(() => {
    setSearchTerm(searchKeyword);
  }, [searchKeyword, isOpen]);

  useEffect(() => {
    if (isOpen && userId) {
      searchMetas();
    }
  }, [debouncedSearchTerm, isOpen, userId]);

  const searchMetas = async () => {
    setLoading(true);
    try {
      const metas = await metasService.searchMetas(userId, debouncedSearchTerm);
      setResults(metas || []);
    } catch (error) {
      console.error("Error searching metas:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateNew = () => {
    onSelect({ 
      isNewMeta: true, 
      formData: { 
        titulo: searchTerm || searchKeyword || 'Nova Meta',
        categoria: 'Curto Prazo' // default
      } 
    });
  };

  const handleSelectExisting = (meta) => {
    onSelect({ 
      isNewMeta: false, 
      selectedMeta: meta 
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Vincular Objetivo</DialogTitle>
          <DialogDescription>
            Busque uma meta existente para vincular a este planejamento ou crie uma nova.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
            <Input
              placeholder="Buscar suas metas..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9"
              autoFocus
            />
          </div>

          <div className="min-h-[200px] border rounded-md relative bg-slate-50 dark:bg-slate-900/50">
            {loading ? (
              <div className="absolute inset-0 flex items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
              </div>
            ) : results.length > 0 ? (
              <ScrollArea className="h-[250px] p-2">
                <div className="space-y-2">
                  <p className="text-xs font-bold text-slate-500 px-2 uppercase mb-2">Metas Encontradas</p>
                  {results.map((meta) => {
                    const Icon = metasUtils.getIconComponent(meta.icone);
                    const progress = metasUtils.calculateProgress(meta.valor_atual, meta.valor_meta);
                    return (
                      <div
                        key={meta.id}
                        onClick={() => handleSelectExisting(meta)}
                        className="flex items-center justify-between p-3 rounded-lg border bg-white hover:bg-blue-50 hover:border-blue-200 cursor-pointer transition-all dark:bg-slate-800 dark:border-slate-700 dark:hover:bg-slate-700"
                      >
                        <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-full ${metasUtils.getCategoriaBadgeColor(meta.categoria)}`}>
                            <Icon className="w-4 h-4" />
                          </div>
                          <div>
                            <p className="font-bold text-sm text-slate-900 dark:text-white">{meta.titulo}</p>
                            <p className="text-xs text-slate-500">
                              {metasUtils.formatCurrency(meta.valor_atual)} de {metasUtils.formatCurrency(meta.valor_meta)}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <span className={`text-xs font-bold ${metasUtils.getTextColor(progress)}`}>
                            {progress.toFixed(0)}%
                          </span>
                          <ArrowRight className="w-4 h-4 text-slate-300 ml-2 inline-block" />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </ScrollArea>
            ) : (
              <div className="flex flex-col items-center justify-center h-[200px] text-center p-4">
                <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center mb-2 dark:bg-slate-800">
                   <Search className="w-6 h-6 text-slate-400" />
                </div>
                <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Nenhuma meta encontrada com este nome.</p>
                <p className="text-xs text-slate-500 mt-1">Crie uma nova meta para começar.</p>
              </div>
            )}
          </div>
        </div>

        <DialogFooter className="flex-col sm:flex-row gap-2">
          <Button variant="outline" onClick={onClose} className="w-full sm:w-auto">Cancelar</Button>
          <Button 
            onClick={handleCreateNew} 
            className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white"
          >
            <PlusCircle className="w-4 h-4 mr-2" />
            Criar Nova Meta: "{searchTerm}"
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default MetasInteligentePicker;