import React, { useState } from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { 
  Zap, 
  TrendingUp, 
  AlertTriangle, 
  PlayCircle, 
  CreditCard, 
  Clock, 
  Phone,
  MessageCircle,
  Send,
  Users
} from 'lucide-react';
import DashboardLayout from '@/components/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/components/ui/use-toast';
import { CONTACT_CONFIG } from '@/config/contacts';

const Acelerador = () => {
  const { toast } = useToast();
  const [urgentMessage, setUrgentMessage] = useState('');

  const handleAction = (action) => {
    toast({
      title: 'Solicitação Enviada',
      description: `Você iniciou a ação: ${action}. Um especialista entrará em contato.`
    });
  };

  const handleUrgentContact = () => {
    const baseMessage = urgentMessage || CONTACT_CONFIG.advisor.defaultMessage;
    const finalMessage = encodeURIComponent(`[URGENTE] ${baseMessage}`);
    const whatsappUrl = `https://wa.me/${CONTACT_CONFIG.advisor.phoneNumber}?text=${finalMessage}`;
    
    window.open(whatsappUrl, '_blank');
    
    toast({
      title: 'Redirecionando...',
      description: 'Abrindo WhatsApp para contato prioritário.',
      variant: "default",
      className: "bg-green-600 text-white border-none"
    });
  };

  const handleGroupJoin = (platform, link) => {
    if (!link || link.includes('example')) {
      toast({
        title: 'Link não configurado',
        description: `O link do grupo de ${platform} ainda não foi configurado pelo administrador.`,
        variant: "destructive"
      });
      return;
    }
    window.open(link, '_blank');
  };

  return (
    <DashboardLayout>
      <Helmet>
        <title>Acelerador - BKZ Capital Hub</title>
      </Helmet>

      <div className="space-y-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1 className="text-3xl font-bold text-foreground mb-2">Acelerador</h1>
          <p className="text-muted-foreground">Rotas de liquidez rápida e alavancagem inteligente</p>
        </motion.div>

        {/* Hero Banner */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[hsl(var(--azul-escuro))] to-blue-900 text-white p-8 md:p-12"
        >
          <div className="relative z-10 max-w-2xl">
            <h2 className="text-3xl font-bold mb-4">Potencialize seus Ganhos</h2>
            <p className="text-blue-100 text-lg mb-6">
              Acesse linhas de crédito exclusivas e rotas de liquidez rápida para aproveitar
              as melhores oportunidades do mercado sem comprometer seu caixa principal.
            </p>
            <div className="flex gap-4">
              <Button 
                onClick={() => handleAction('Ativar Modo Turbo')}
                className="bg-[hsl(var(--azul-claro))] hover:bg-blue-600 text-white border-none font-semibold px-8 shadow-lg shadow-blue-900/20"
              >
                Ativar Modo Turbo
              </Button>
            </div>
          </div>
          {/* Decorative elements */}
          <div className="absolute right-0 top-0 h-full w-1/3 bg-gradient-to-l from-white/10 to-transparent pointer-events-none" />
          <Zap className="absolute right-10 bottom-10 h-64 w-64 text-white/5 rotate-12" />
        </motion.div>

        {/* 3 Block Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Block 1: Simular Crédito */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="bg-card border border-border rounded-xl p-6 flex flex-col hover:shadow-lg transition-shadow"
          >
            <div className="bg-blue-100 dark:bg-blue-900/30 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
              <CreditCard className="h-6 w-6 text-[hsl(var(--azul-claro))]" />
            </div>
            <h3 className="text-xl font-bold text-foreground mb-2">Simular Crédito</h3>
            <p className="text-muted-foreground mb-6 flex-1">
              Calcule seu potencial de alavancagem com base na sua carteira atual de ativos.
            </p>
            <Button 
              onClick={() => handleAction('Simular Crédito')}
              className="w-full bg-[hsl(var(--azul-claro))] hover:bg-blue-600 text-white font-semibold"
            >
              Simular Agora
            </Button>
          </motion.div>

          {/* Block 2: Operação Rápida */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="bg-card border border-border rounded-xl p-6 flex flex-col hover:shadow-lg transition-shadow"
          >
            <div className="bg-purple-100 dark:bg-purple-900/30 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
              <PlayCircle className="h-6 w-6 text-purple-600 dark:text-purple-400" />
            </div>
            <h3 className="text-xl font-bold text-foreground mb-2">Operação Rápida</h3>
            <p className="text-muted-foreground mb-6 flex-1">
              Execute ordens complexas com um clique usando nossos algoritmos de execução.
            </p>
            <Button 
              variant="outline"
              onClick={() => handleAction('Operação Rápida')}
              className="w-full border-[hsl(var(--azul-claro))] text-[hsl(var(--azul-claro))] hover:bg-blue-50 dark:hover:bg-blue-950/30 font-semibold"
            >
              Abrir Boleta
            </Button>
          </motion.div>

          {/* Block 3: Oportunidade do Momento */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="bg-card border border-border rounded-xl p-6 flex flex-col hover:shadow-lg transition-shadow relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 bg-red-500 text-white text-xs px-3 py-1 rounded-bl-lg font-bold">
              AO VIVO
            </div>
            <div className="bg-red-100 dark:bg-red-900/30 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
              <Clock className="h-6 w-6 text-red-600 dark:text-red-400" />
            </div>
            <h3 className="text-xl font-bold text-foreground mb-2">Oportunidade do Momento</h3>
            <p className="text-muted-foreground mb-6 flex-1">
              Algoritmo detectou alta volatilidade em <strong>PETR4</strong>. Verifique o setup.
            </p>
            <Button 
              onClick={() => handleAction('Ver Oportunidade')}
              className="w-full bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700 text-white border-none font-semibold"
            >
              Ver Setup
            </Button>
          </motion.div>

        </div>

        {/* URGENT CONTACT & COMMUNITY SECTION */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            
            {/* Urgent Advisor Contact */}
            <motion.div 
               initial={{ opacity: 0, x: -20 }}
               whileInView={{ opacity: 1, x: 0 }}
               viewport={{ once: true }}
               transition={{ duration: 0.5 }}
               className="bg-red-50 dark:bg-red-950/10 border-2 border-red-100 dark:border-red-900/30 rounded-2xl p-6 md:p-8"
            >
              <div className="flex items-center gap-3 mb-4">
                 <div className="p-2 bg-red-100 dark:bg-red-900/30 rounded-full">
                   <AlertTriangle className="h-6 w-6 text-red-600 dark:text-red-400" />
                 </div>
                 <h2 className="text-2xl font-bold text-red-700 dark:text-red-400">Atendimento Urgente</h2>
              </div>
              
              <p className="text-muted-foreground mb-6">
                Precisa de uma execução imediata ou tem um problema crítico? Descreva sua necessidade abaixo e fale diretamente com o assessor de plantão.
              </p>

              <div className="space-y-4">
                 <Textarea 
                    placeholder="Descreva aqui sua urgência (opcional)..."
                    className="bg-white dark:bg-slate-950 resize-none border-red-200 dark:border-red-900/30 focus-visible:ring-red-500"
                    value={urgentMessage}
                    onChange={(e) => setUrgentMessage(e.target.value)}
                 />
                 <Button 
                   onClick={handleUrgentContact}
                   className="w-full h-12 text-lg bg-red-600 hover:bg-red-700 text-white font-bold shadow-md shadow-red-200 dark:shadow-none transition-all hover:scale-[1.01]"
                 >
                   <Phone className="h-5 w-5 mr-2" />
                   Falar urgente com assessor
                 </Button>
                 <p className="text-xs text-center text-muted-foreground">
                   Ao clicar, você será redirecionado para o WhatsApp ({CONTACT_CONFIG.advisor.displayNumber})
                 </p>
              </div>
            </motion.div>

            {/* Community Groups */}
            <motion.div 
               initial={{ opacity: 0, x: 20 }}
               whileInView={{ opacity: 1, x: 0 }}
               viewport={{ once: true }}
               transition={{ duration: 0.5 }}
               className="bg-card border border-border rounded-2xl p-6 md:p-8 flex flex-col justify-between"
            >
               <div>
                  <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-full">
                      <Users className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                    </div>
                    <h2 className="text-2xl font-bold text-foreground">Comunidade VIP</h2>
                  </div>
                  <p className="text-muted-foreground mb-8">
                    Participe dos nossos grupos exclusivos. Receba análises em tempo real, calls de entrada e saída, e troque experiências com outros investidores de alta performance.
                  </p>
               </div>

               <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Button 
                    variant="outline"
                    className="h-14 border-green-500 text-green-600 hover:bg-green-50 dark:hover:bg-green-950/20 dark:text-green-400 font-bold text-base justify-start px-6"
                    onClick={() => handleGroupJoin('WhatsApp', CONTACT_CONFIG.groups.whatsapp)}
                  >
                    <MessageCircle className="h-6 w-6 mr-3" />
                    Grupo WhatsApp
                  </Button>
                  
                  <Button 
                    variant="outline"
                    className="h-14 border-sky-500 text-sky-600 hover:bg-sky-50 dark:hover:bg-sky-950/20 dark:text-sky-400 font-bold text-base justify-start px-6"
                    onClick={() => handleGroupJoin('Telegram', CONTACT_CONFIG.groups.telegram)}
                  >
                    <Send className="h-6 w-6 mr-3" />
                    Canal Telegram
                  </Button>
               </div>
               
               <p className="text-xs text-muted-foreground mt-4 text-center">
                 Acesso restrito a membros ativos do Acelerador.
               </p>
            </motion.div>
        </div>

      </div>
    </DashboardLayout>
  );
};

export default Acelerador;