
import React, { useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/SupabaseAuthContext';

const ProtectedRoute = ({ children }) => {
  const { user, loading, isCleaningUp, logoutConsolidated, checkSessionValidity, signOut } = useAuth();
  const location = useLocation();
  const [isValidatingToken, setIsValidatingToken] = useState(true);
  const [isTokenValid, setIsTokenValid] = useState(false);

  // Task 4: Token validation logic
  useEffect(() => {
    let mounted = true;

    const validate = async () => {
      // If no user initially (and not loading), it's invalid
      if (!loading && !user) {
          if (mounted) {
              setIsTokenValid(false);
              setIsValidatingToken(false);
          }
          return;
      }

      // If user exists, verify with backend
      if (user) {
          console.log('[ProtectedRoute] Validating token for access...');
          const valid = await checkSessionValidity();
          
          if (mounted) {
              setIsTokenValid(valid);
              setIsValidatingToken(false);
              console.log(`[ProtectedRoute] Token valid: ${valid}`);
              
              if (!valid) {
                  console.warn('[ProtectedRoute] Invalid token detected. Forcing logout.');
                  signOut();
              }
          }
      } else {
        // Still loading auth context
        if (!loading && mounted) setIsValidatingToken(false);
      }
    };

    if (!loading) {
        validate();
    }
  }, [user, loading, checkSessionValidity, signOut]);

  // Loading states
  if (loading || isCleaningUp || isValidatingToken) {
    if (isCleaningUp) {
       console.log('[ProtectedRoute] Waiting for logout consolidation...');
    }
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
        <div className="flex flex-col items-center gap-4">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#00A2DD]"></div>
            <p className="text-slate-400 text-sm font-medium animate-pulse">
                {isCleaningUp ? 'Finalizando sessão...' : 'Verificando acesso...'}
            </p>
        </div>
      </div>
    );
  }

  // Access Control
  if (logoutConsolidated && (!user || !isTokenValid)) {
    console.log(`[ProtectedRoute] Access denied to ${location.pathname}. Redirecting to /login.`);
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
};

export default ProtectedRoute;
