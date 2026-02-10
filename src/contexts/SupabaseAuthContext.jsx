
import React, { createContext, useContext, useEffect, useState, useCallback, useMemo, useRef } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { useToast } from '@/components/ui/use-toast';
import { errorHandler } from '@/utils/errorHandler';

const AuthContext = createContext(undefined);

export const AuthProvider = ({ children }) => {
  const { toast } = useToast();
  const toastRef = useRef(toast);

  const [user, setUser] = useState(null);
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isOffline, setIsOffline] = useState(!navigator.onLine);
  
  // Guard flags
  const [isCleaningUp, setIsCleaningUp] = useState(false);
  const isCleaningUpRef = useRef(false);
  const [logoutConsolidated, setLogoutConsolidated] = useState(true);
  const [isLoggedOut, setIsLoggedOut] = useState(false);
  
  // Task 2: Auto-refresh control
  const shouldAutoRefresh = useRef(true);
  const isLoggingOut = useRef(false);

  // Update toast ref
  useEffect(() => {
    toastRef.current = toast;
  });

  // Task 1: Comprehensive Cleanup
  const clearLocalAuthData = useCallback(async () => {
    if (isCleaningUpRef.current) {
      console.log('[AuthProvider] 🛡️ Cleanup guard active: skipping duplicate cleanup.');
      return;
    }
    
    try {
      isCleaningUpRef.current = true;
      setIsCleaningUp(true);
      setLogoutConsolidated(false);
      shouldAutoRefresh.current = false; // Disable auto-refresh immediately
      
      console.log('[AuthProvider] 🧹 Auth data clearing started...');
      
      // 1. Clear Local Storage - Supabase & Auth specific
      const keysToRemove = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && (
            key.startsWith('sb-') || 
            key.includes('supabase') || 
            key === 'accessToken' || 
            key === 'refreshToken' ||
            key === 'user' ||
            key === 'sessionId' ||
            key === 'expiresAt'
        )) {
          keysToRemove.push(key);
        }
      }
      keysToRemove.forEach(key => localStorage.removeItem(key));
      
      // 2. Clear Session Storage
      const sessionKeysToRemove = [];
      for (let i = 0; i < sessionStorage.length; i++) {
        const key = sessionStorage.key(i);
        if (key && (
            key.startsWith('sb-') || 
            key.includes('supabase') || 
            key === 'accessToken' || 
            key === 'refreshToken' ||
            key === 'user'
        )) {
            sessionKeysToRemove.push(key);
        }
      }
      sessionKeysToRemove.forEach(key => sessionStorage.removeItem(key));

      // 3. Clear Cookies
      document.cookie.split(";").forEach((c) => {
        document.cookie = c.replace(/^ +/, "").replace(/=.*/, "=;expires=" + new Date().toUTCString() + ";path=/");
      });
      
      // 4. Reset State
      setSession(null);
      setUser(null);
      setIsLoggedOut(true);
      
      console.log('[AuthProvider] 🧹 Auth data cleared (Storage, Cookies, State).');

    } catch (e) {
      console.error("[AuthProvider] ❌ Error clearing local data:", e);
    } finally {
      setTimeout(() => {
        isCleaningUpRef.current = false;
        setIsCleaningUp(false);
        setLogoutConsolidated(true);
        console.log('[AuthProvider] 🛡️ Cleanup guard reset. Logout consolidated.');
      }, 500);
    }
  }, []);

  const processSession = (currentSession) => {
    if (!shouldAutoRefresh.current) {
        console.log('[AuthProvider] 🛑 Skipping session processing (Auto-refresh disabled)');
        return;
    }

    if (currentSession && currentSession.user) {
      try {
        const { exp } = currentSession.user 
          ? JSON.parse(atob(currentSession.access_token.split('.')[1])) 
          : { exp: 0 };
        const now = Math.floor(Date.now() / 1000);
        
        if (exp < now) {
           console.warn("[AuthProvider] ⚠️ Token expired during session processing");
           clearLocalAuthData();
           return;
        }
      } catch (e) {
        console.warn("[AuthProvider] ⚠️ Error parsing token expiration:", e);
      }

      setSession(currentSession);
      setUser(currentSession.user);
      setIsLoggedOut(false);
    } else {
      setSession(null);
      setUser(null);
    }
    setLoading(false);
  };

  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  useEffect(() => {
    let mounted = true;
    let authSubscription = null;
    console.log('[AuthProvider] 🚀 Initializing Auth Provider...');
    shouldAutoRefresh.current = true; // Enable on mount

    const initializeAuth = async () => {
      try {
        const hasAuthToken = Object.keys(localStorage).some(key => 
          key.startsWith('sb-') && key.endsWith('-auth-token')
        );

        if (!hasAuthToken) {
          if (mounted) {
            console.log('[AuthProvider] No token found in storage. Starting as guest.');
            processSession(null);
            setLoading(false);
          }
          return;
        }

        const { data: { session: initialSession }, error } = await supabase.auth.getSession();

        if (error) throw error;

        if (mounted && shouldAutoRefresh.current) {
          console.log('[AuthProvider] Session restored successfully.');
          processSession(initialSession);
        }
      } catch (error) {
        console.error("[AuthProvider] ❌ Initialization error:", error.message);
        clearLocalAuthData();
        if (mounted) processSession(null);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    initializeAuth();

    console.log('[AuthProvider] 🎧 Setting up auth listener...');
    const { data } = supabase.auth.onAuthStateChange(
      async (event, currentSession) => {
        if (!mounted) return;
        
        // Task 2: Log state changes and respect flags
        console.log(`[AuthProvider] 🔔 Event: ${event} | AutoRefresh: ${shouldAutoRefresh.current}`);

        if (isLoggingOut.current && event !== 'SIGNED_OUT') {
             console.log('[AuthProvider] 🛑 Ignoring event during logout sequence.');
             return;
        }

        switch (event) {
            case 'SIGNED_OUT':
            case 'USER_DELETED':
                shouldAutoRefresh.current = false;
                clearLocalAuthData();
                break;
            
            case 'TOKEN_REFRESH_REVOKED':
                shouldAutoRefresh.current = false;
                clearLocalAuthData();
                break;

            case 'SIGNED_IN':
            case 'TOKEN_REFRESHED':
            case 'INITIAL_SESSION':
                if (shouldAutoRefresh.current && !isCleaningUpRef.current) {
                   processSession(currentSession);
                }
                break;
            
            default:
                if (shouldAutoRefresh.current && !isCleaningUpRef.current) {
                  processSession(currentSession);
                }
        }
      }
    );
    authSubscription = data.subscription;

    return () => {
      console.log('[AuthProvider] 🔇 Cleaning up auth listener');
      mounted = false;
      authSubscription?.unsubscribe();
    };
  }, [clearLocalAuthData]); 

  const signUp = useCallback(async (email, password, options) => {
    try {
      const { data, error } = await supabase.auth.signUp({ email, password, options });
      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      errorHandler.handleAuthError(error);
      return { data: null, error };
    }
  }, []);

  const signIn = useCallback(async (email, password) => {
    try {
      shouldAutoRefresh.current = true; // Re-enable on login attempt
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      if (error.message && (error.message.includes("Invalid login credentials") || error.message.includes("Invalid Refresh Token"))) {
         console.warn("[AuthProvider] Login failed: Invalid credentials");
      }
      errorHandler.handleAuthError(error);
      return { data: null, error };
    }
  }, []);

  const signInWithGoogle = useCallback(async () => {
    try {
      shouldAutoRefresh.current = true;
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: `${window.location.origin}/dashboard` }
      });
      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      errorHandler.handleAuthError(error);
      return { data: null, error };
    }
  }, []);

  // Task 1: Robust signOut using try-finally
  const signOut = useCallback(async () => {
    console.log('[AuthProvider] 🚪 User initiating sign out...');
    
    // Prevent multiple calls
    if (isLoggingOut.current) return;
    
    isLoggingOut.current = true;
    shouldAutoRefresh.current = false;

    try {
      // Unsubscribe locally first to prevent processing weird states
      // (The main listener is cleaned up on unmount or handled by flags)
      
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      
    } catch (error) {
      console.error("[AuthProvider] ❌ Sign out error (Backend):", error);
    } finally {
      // Guaranteed local cleanup
      console.log('[AuthProvider] 🧹 Performing final local cleanup...');
      await clearLocalAuthData();
      
      // Reset flag after a delay to allow redirection
      setTimeout(() => {
          isLoggingOut.current = false;
      }, 1000);
    }
  }, [clearLocalAuthData]);

  // Task 3 & 4 helper: Force validation of token
  const checkSessionValidity = useCallback(async () => {
      if (!user) return false;
      try {
          const { data, error } = await supabase.auth.getUser();
          if (error || !data.user) {
              console.warn("[AuthProvider] Token validation failed:", error?.message);
              return false;
          }
          return true;
      } catch (e) {
          console.error("[AuthProvider] Validation exception:", e);
          return false;
      }
  }, [user]);

  const value = useMemo(() => ({
    user,
    session,
    loading,
    isOffline,
    isCleaningUp,
    logoutConsolidated,
    isLoggedOut,
    signUp,
    signIn,
    signInWithGoogle,
    signOut,
    checkSessionValidity
  }), [
    user, 
    session, 
    loading, 
    isOffline, 
    isCleaningUp, 
    logoutConsolidated, 
    isLoggedOut, 
    signUp, 
    signIn, 
    signInWithGoogle, 
    signOut,
    checkSessionValidity
  ]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
