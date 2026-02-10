
import { useEffect, useMemo, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import { Lock, Mail, Eye, EyeOff, Loader2, ArrowRight } from 'lucide-react';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/use-toast';
import { supabase } from '@/lib/customSupabaseClient';

// Components
import FinanceHubBackground from '@/components/auth/FinanceHubBackground';
import FinanceHubSeal from '@/components/auth/FinanceHubSeal';
import AudioControl from '@/components/auth/AudioControl';
import DebugMediaPanel from '@/components/auth/DebugMediaPanel';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [showCard, setShowCard] = useState(false);
  
  // Task 3: Import checkSessionValidity
  const { signIn, user, loading: authLoading, isCleaningUp, logoutConsolidated, checkSessionValidity } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  // Task 3: Validation State
  const [isValidatingToken, setIsValidatingToken] = useState(false);

  const entranceStyle = useMemo(() => `
    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(20px) scale(0.98); }
      to { opacity: 1; transform: translateY(0) scale(1); }
    }
    .animate-entrance {
      animation: fadeIn 0.8s cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }
    /* Custom autofill style to match dark theme */
    input:-webkit-autofill,
    input:-webkit-autofill:hover, 
    input:-webkit-autofill:focus, 
    input:-webkit-autofill:active{
        -webkit-box-shadow: 0 0 0 30px #0e1e2f inset !important;
        -webkit-text-fill-color: white !important;
        transition: background-color 5000s ease-in-out 0s;
    }
  `, []);

  // Task 3: Token validation on mount (if user appears to be logged in)
  useEffect(() => {
    setShowCard(true);

    const validateAndRedirect = async () => {
        if (authLoading || isCleaningUp) return;

        if (user?.id) {
            setIsValidatingToken(true);
            console.log('[Login] User detected. Validating token...');
            
            // Artificial delay for consolidation/UX smoothness
            await new Promise(resolve => setTimeout(resolve, 500));
            
            const isValid = await checkSessionValidity();
            console.log(`[Login] Token Validation Result: ${isValid}`);
            
            if (isValid && logoutConsolidated) {
                console.log('[Login] Token valid. Redirecting to Dashboard.');
                navigate('/dashboard', { replace: true });
            } else {
                console.log('[Login] Token invalid or logout in progress. Stay on login.');
                setIsValidatingToken(false);
                // Optionally clear garbage state if needed, but AuthProvider handles most
            }
        }
    };

    validateAndRedirect();
  }, [user?.id, authLoading, isCleaningUp, logoutConsolidated, navigate, checkSessionValidity]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      toast({
        title: "Campos obrigatórios",
        description: "Por favor, preencha todos os campos.",
        variant: "destructive"
      });
      return;
    }

    setLoading(true);

    try {
      const { error } = await signIn(email, password);

      if (error) throw error;

      toast({
        title: 'Login realizado',
        description: 'Bem-vindo de volta ao Finance Hub',
        className: "bg-[#0B1929] border-[#00A2DD] text-white"
      });
      // Navigation happens via useEffect when user state updates
    } catch (error) {
      console.error('[Login] Error:', error);
      
      let errorMessage = "Credenciais inválidas ou erro de conexão.";
      if (error.message && (error.message.includes("Invalid login credentials") || error.message.includes("Invalid Refresh Token"))) {
        errorMessage = "Email ou senha incorretos.";
      }

      toast({
        title: "Erro no acesso",
        description: errorMessage,
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      setGoogleLoading(true);
      
      try {
        localStorage.removeItem('sb-access-token');
        localStorage.removeItem('sb-refresh-token');
      } catch (e) { /* ignore */ }

      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/dashboard`,
        },
      });
      if (error) throw error;
      
    } catch (error) {
      console.error('[Login] Google login error:', error);
      toast({
        title: "Erro com Google",
        description: "Não foi possível conectar com o Google.",
        variant: "destructive"
      });
      setGoogleLoading(false);
    }
  };

  // Task 3: Show loading spinner during validation
  if (authLoading || isCleaningUp || isValidatingToken) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0B1929]">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-12 w-12 text-[#00A2DD] animate-spin" />
          <p className="text-blue-200/50 text-sm">
             {isValidatingToken ? 'Verificando credenciais...' : 'Carregando...'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>Login - Finance Hub</title>
        <meta name="description" content="Acesse o Finance Hub - Sua plataforma de inteligência financeira." />
        <style>{entranceStyle}</style>
      </Helmet>
      
      <DebugMediaPanel />
      <FinanceHubBackground />
      <AudioControl />

      <div className="min-h-screen flex items-center justify-center p-4 relative z-10 font-sans">
        
        <div 
          className={`w-full max-w-md bg-[#1A2A3A]/85 backdrop-blur-[10px] border border-white/10 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.5)] p-8 overflow-hidden relative z-20 ${showCard ? 'animate-entrance' : 'opacity-0'}`}
        >
          <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-blue-400/50 to-transparent opacity-50" />

          <div className="flex flex-col items-center mb-8 relative z-10">
            <div className="mb-6 transform scale-110">
              <FinanceHubSeal />
            </div>
            
            <p className="text-blue-100/70 text-sm text-center max-w-[280px] leading-relaxed font-light">
              Sua plataforma de inteligência financeira e controle patrimonial.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5 relative z-10">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-blue-100 font-medium ml-1">Email</Label>
              <div className="relative group">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none z-10">
                  <Mail className="h-5 w-5 text-blue-300/40 group-focus-within:text-[#00A2DD] transition-colors duration-300" />
                </div>
                <Input
                  id="email"
                  type="email"
                  placeholder="seu@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="pl-10 bg-[#0B1929]/50 border-white/10 text-white placeholder:text-blue-400/30 focus:border-[#00A2DD] focus:ring-0 focus:shadow-[0_0_0_1px_rgba(0,162,221,0.1)] h-11 transition-all rounded-lg"
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center">
                  <Label htmlFor="password" className="text-blue-100 font-medium ml-1">Senha</Label>
                  <Link to="/forgot-password" className="text-xs text-[#00A2DD] hover:text-blue-300 transition-colors">Esqueceu a senha?</Link>
              </div>
              <div className="relative group">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none z-10">
                  <Lock className="h-5 w-5 text-blue-300/40 group-focus-within:text-[#00A2DD] transition-colors duration-300" />
                </div>
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="pl-10 pr-10 bg-[#0B1929]/50 border-white/10 text-white placeholder:text-blue-400/30 focus:border-[#00A2DD] focus:ring-0 focus:shadow-[0_0_0_1px_rgba(0,162,221,0.1)] h-11 transition-all rounded-lg"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-blue-300/40 hover:text-white transition-colors focus:outline-none p-1 z-10"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div className="pt-4">
              <Button
                type="submit"
                disabled={loading || googleLoading}
                className="w-full bg-gradient-to-r from-[#00A2DD] to-[#0088B8] hover:from-[#0088B8] hover:to-[#0077A0] text-white font-bold h-12 rounded-lg shadow-[0_4px_14px_rgba(0,162,221,0.3)] hover:shadow-[0_6px_20px_rgba(0,162,221,0.4)] transition-all duration-300 transform hover:-translate-y-0.5"
              >
                {loading ? (
                  <div className="flex items-center gap-2">
                    <Loader2 className="h-5 w-5 animate-spin" />
                    <span>Entrando...</span>
                  </div>
                ) : (
                  <div className="flex items-center justify-center gap-2">
                    <span>Entrar na Plataforma</span>
                    <ArrowRight className="h-4 w-4 opacity-80" />
                  </div>
                )}
              </Button>
            </div>
          </form>

          <div className="my-6 relative flex items-center justify-center">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-white/10" />
            </div>
            <span className="relative z-10 bg-[#162434] px-3 text-xs text-blue-200/50 uppercase font-medium rounded-full tracking-wider">
              Ou continue com
            </span>
          </div>

          <Button
            variant="outline"
            type="button"
            onClick={handleGoogleLogin}
            disabled={loading || googleLoading}
            className="w-full bg-white/5 border-white/10 text-white hover:bg-white/10 hover:text-white h-11 font-medium transition-all backdrop-blur-sm group"
          >
            {googleLoading ? (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
            ) : (
              <svg className="h-5 w-5 mr-2 transition-transform group-hover:scale-110" viewBox="0 0 24 24">
                <path
                  fill="currentColor"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="currentColor"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="currentColor"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                />
                <path
                  fill="currentColor"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                />
              </svg>
            )}
            Google
          </Button>

          <div className="mt-8 text-center">
            <p className="text-sm text-blue-200/60">
              Não tem conta?{' '}
              <Link to="/signup" className="text-[#00A2DD] hover:text-[#40c2f3] font-semibold transition-colors">
                Criar conta
              </Link>
            </p>
          </div>
        </div>
      </div>
    </>
  );
};

export default Login;
