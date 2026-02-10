
import { useState } from 'react';
import { irDeliveryService } from '@/services/irDeliveryService';
import { useAuth } from '@/contexts/SupabaseAuthContext';

export function useIrDelivery() {
  const { user } = useAuth();
  const [declaration, setDeclaration] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const generatePDF = async (declarationData) => {
    setLoading(true);
    setError(null);
    try {
        const result = await irDeliveryService.generatePDF(declarationData);
        if (!result.success) {
            setError(result.error);
        }
        setLoading(false);
        return result;
    } catch (err) {
        setError(err.message);
        setLoading(false);
        return { success: false, error: err.message };
    }
  };

  const sendEmail = async (declarationData, email) => {
    setLoading(true);
    setError(null);
    try {
        const result = await irDeliveryService.sendEmail(declarationData, email);
        if (!result.success) {
            setError(result.error);
        }
        setLoading(false);
        return result;
    } catch (err) {
        setError(err.message);
        setLoading(false);
        return { success: false, error: err.message };
    }
  };

  const saveDeclaration = async (declarationData) => {
    if (!user) return { success: false, error: 'User not authenticated' };
    setLoading(true);
    setError(null);
    try {
        const result = await irDeliveryService.saveDeclaration(user.id, declarationData);
        if (result.success) {
            setDeclaration(result.data);
        } else {
            setError(result.error);
        }
        setLoading(false);
        return result;
    } catch (err) {
        setError(err.message);
        setLoading(false);
        return { success: false, error: err.message };
    }
  };

  const generateShareLink = async (declarationId) => {
    setLoading(true);
    setError(null);
    try {
        const result = await irDeliveryService.generateShareLink(declarationId);
        if (!result.success) {
            setError(result.error);
        }
        setLoading(false);
        return result;
    } catch (err) {
        setError(err.message);
        setLoading(false);
        return { success: false, error: err.message };
    }
  };

  return {
    declaration,
    loading,
    error,
    generatePDF,
    sendEmail,
    saveDeclaration,
    generateShareLink
  };
}
