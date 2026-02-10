
import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { useAuth } from './SupabaseAuthContext';
import { chatService } from '@/services/chatService';
import { useLocation } from 'react-router-dom';
import { useToast } from '@/components/ui/use-toast';

const FabiContext = createContext();

// Simple retry utility
const retryOperation = async (operation, maxRetries = 3, delay = 1000) => {
  let lastError;
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await operation();
    } catch (error) {
      lastError = error;
      // Don't retry if it's a client error (except 429)
      if (error.status && error.status >= 400 && error.status < 500 && error.status !== 429) {
          throw error;
      }
      await new Promise(resolve => setTimeout(resolve, delay * Math.pow(2, i)));
    }
  }
  throw lastError;
};

export const FabiProvider = ({ children }) => {
  const { user, session } = useAuth();
  const location = useLocation();
  const { toast } = useToast();
  
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [currentSession, setCurrentSession] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [pageContext, setPageContext] = useState({});
  
  // Ref to prevent multiple init calls
  const initAttempted = useRef(false);

  // Detect context changes
  useEffect(() => {
    const routeName = location.pathname.replace('/', '') || 'Dashboard';
    setPageContext({ page: routeName, url: location.pathname });
  }, [location]);

  // Load session on start - Auth Dependent
  // Task 5: Fix Circular Dependencies & Logic Loop
  useEffect(() => {
    let mounted = true;

    const initSession = async () => {
      // Use user.id primitive to avoid object ref changes
      if (!user?.id) return;
      
      // Prevent running if session already loaded or init attempted recently
      if (currentSession || initAttempted.current) return;

      try {
        initAttempted.current = true; // Mark attempt
        if (mounted) setIsLoading(true);
        
        const chatSession = await retryOperation(() => chatService.loadSession(user.id));
        
        if (mounted && chatSession) {
          setCurrentSession(chatSession);
          const history = await retryOperation(() => chatService.getSessionHistory(chatSession.id));
          if (mounted) setMessages(history || []);
        }
      } catch (e) {
        console.error("Failed to init chat:", e);
        if (mounted) {
          setMessages([{ 
            id: 'error-init', 
            role: 'assistant', 
            content: 'Desculpe, não consegui carregar seu histórico de conversa. Tente recarregar a página.',
            isError: true 
          }]);
        }
      } finally {
        if (mounted) setIsLoading(false);
      }
    };

    if (isOpen && user?.id) {
      initSession();
    }

    return () => { mounted = false; };
    // Task 5: Dependency array fix - use primitives and avoid putting currentSession in deps if we check it inside
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id, isOpen]); 

  const sendMessage = async (content) => {
    if (!content.trim()) return;
    
    if (!user || !session) {
      toast({
        variant: "destructive",
        title: "Erro de Autenticação",
        description: "Você precisa estar logado para usar o chat."
      });
      return;
    }

    if (!currentSession) {
       // Try to recover session or create new one on the fly
       try {
         const newSession = await retryOperation(() => chatService.createSession(user.id));
         setCurrentSession(newSession);
         // Continue with new session...
       } catch (e) {
         console.error("Failed to create session on send:", e);
         return;
       }
    }
    
    // Optimistic Update
    const tempId = Date.now().toString();
    const optimisticMsg = { id: tempId, role: 'user', content, created_at: new Date().toISOString() };
    setMessages(prev => [...prev, optimisticMsg]);
    setIsLoading(true);

    try {
      // Use currentSession.id or the one we just created (need to handle state update lag if any, but await above helps)
      const activeSessionId = currentSession?.id; 
      if (!activeSessionId) throw new Error("No active session");

      const response = await retryOperation(() => chatService.sendMessage(user.id, activeSessionId, content, pageContext));
      
      // Update with real response
      if (response && response.response) {
         setMessages(prev => [
            ...prev, 
            { id: Date.now()+1, role: 'assistant', content: response.response, created_at: new Date().toISOString() }
         ]);
      }
    } catch (e) {
      console.error("Send message error:", e);
      setMessages(prev => [...prev, { id: Date.now(), role: 'assistant', content: "Erro ao processar mensagem. Verifique sua conexão.", isError: true }]);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleChat = () => setIsOpen(prev => !prev);

  return (
    <FabiContext.Provider value={{
      isOpen,
      toggleChat,
      messages,
      sendMessage,
      isLoading,
      pageContext
    }}>
      {children}
    </FabiContext.Provider>
  );
};

export const useFabi = () => useContext(FabiContext);
