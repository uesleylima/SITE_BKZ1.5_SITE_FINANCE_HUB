
import { useState, useCallback } from 'react';
import { irDocumentService } from '@/services/irDocumentService';
import { useAuth } from '@/contexts/SupabaseAuthContext';

export function useIrDocuments() {
  const { user } = useAuth();
  const [documents, setDocuments] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const loadDocuments = useCallback(async (category = null) => {
    if (!user) return;
    setLoading(true);
    setError(null);
    
    const result = await irDocumentService.listDocuments(user.id, category);
    
    if (result.success) {
      if (category) {
        setDocuments(prev => ({ ...prev, [category]: result.data }));
      } else {
        // Group by category
        const grouped = result.data.reduce((acc, doc) => {
          const cat = doc.category || 'uncategorized';
          if (!acc[cat]) acc[cat] = [];
          acc[cat].push(doc);
          return acc;
        }, {});
        setDocuments(grouped);
      }
    } else {
      setError(result.error);
    }
    
    setLoading(false);
  }, [user]);

  const uploadDocument = async (file, category) => {
    if (!user) return { success: false, error: 'User not authenticated' };
    setLoading(true);
    
    const result = await irDocumentService.uploadDocument(file, category, user.id);
    
    if (result.success) {
      await loadDocuments(category); // Refresh list
    } else {
      setError(result.error);
    }
    
    setLoading(false);
    return result;
  };

  const deleteDocument = async (documentId, category) => {
    setLoading(true);
    
    const result = await irDocumentService.deleteDocument(documentId);
    
    if (result.success) {
      // Optimistic update or refresh
      await loadDocuments(category);
    } else {
      setError(result.error);
    }
    
    setLoading(false);
    return result;
  };

  return {
    documents,
    loading,
    error,
    loadDocuments,
    uploadDocument,
    deleteDocument
  };
}
