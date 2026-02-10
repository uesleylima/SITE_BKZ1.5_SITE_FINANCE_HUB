import React from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { Shield, Building2, Users, Heart } from 'lucide-react';
import DashboardLayout from '@/components/DashboardLayout';
import { useToast } from '@/components/ui/use-toast';
import { Button } from '@/components/ui/button';

const ParaSuaFamilia = () => {
  const { toast } = useToast();

  const handleFeatureClick = () => {
    toast({
      title: '🚧 Este recurso não está implementado ainda—mas não se preocupe! Você pode solicitá-lo em seu próximo prompt! 🚀',
    });
  };

  const services = [
    {
      title: 'Seguro de Vida',
      description: 'Proteja sua família com seguros de vida personalizados',
      icon: Shield,
      color: 'bg-blue-600',
      features: ['Cobertura familiar', 'Assistência funeral', 'Invalidez permanente']
    },
    {
      title: 'Proteção Patrimonial',
      description: 'Estratégias para proteger seu patrimônio',
      icon: Building2,
      color: 'bg-green-600',
      features: ['Holdings familiares', 'Blindagem patrimonial', 'Estruturação jurídica']
    },
    {
      title: 'Sucessão',
      description: 'Planejamento sucessório e testamentário',
      icon: Users,
      color: 'bg-purple-600',
      features: ['Testamento', 'Doação em vida', 'Inventário planejado']
    },
    {
      title: 'Plano de Saúde',
      description: 'Melhores opções de planos de saúde',
      icon: Heart,
      color: 'bg-red-600',
      features: ['Planos individuais', 'Planos empresariais', 'Cobertura internacional']
    }
  ];

  return (
    <DashboardLayout>
      <Helmet>
        <title>Para sua Família - BKZ Capital Hub</title>
        <meta name="description" content="Proteção familiar, sucessão e planejamento patrimonial" />
      </Helmet>

      <div className="space-y-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {/* Fixed Contrast */}
          <h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-2">Para sua Família</h1>
          <p className="text-slate-600 dark:text-slate-400">Proteção, sucessão e planejamento patrimonial</p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {services.map((service, index) => {
            const Icon = service.icon;
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="bg-white dark:bg-slate-800/50 backdrop-blur-sm border border-slate-200 dark:border-slate-700 rounded-xl p-6 hover:shadow-lg transition-all duration-200 shadow-sm"
              >
                <div className="flex items-start gap-4 mb-6">
                  <div className={`${service.color} p-4 rounded-xl shadow-lg`}>
                    <Icon className="h-8 w-8 text-white" />
                  </div>
                  <div className="flex-1">
                    <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">{service.title}</h2>
                    <p className="text-slate-600 dark:text-slate-400">{service.description}</p>
                  </div>
                </div>

                <div className="space-y-2 mb-6">
                  {service.features.map((feature, idx) => (
                    <div key={idx} className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                      <div className={`w-1.5 h-1.5 rounded-full ${service.color}`} />
                      <span className="font-medium">{feature}</span>
                    </div>
                  ))}
                </div>

                <Button
                  onClick={handleFeatureClick}
                  className={`w-full ${service.color} hover:opacity-90 text-white font-semibold shadow-md`}
                >
                  Saiba Mais
                </Button>
              </motion.div>
            );
          })}
        </div>

        {/* CTA Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl p-8 text-center shadow-lg"
        >
          <h2 className="text-3xl font-bold text-white mb-4 drop-shadow-md">
            Proteja o que é mais importante
          </h2>
          <p className="text-blue-100 mb-6 max-w-2xl mx-auto text-lg font-medium">
            Nossa equipe de especialistas está pronta para ajudar você a criar um plano 
            completo de proteção familiar e sucessão patrimonial.
          </p>
          <Button
            onClick={handleFeatureClick}
            className="bg-white text-blue-600 hover:bg-slate-100 font-bold px-8 py-3 shadow-md"
          >
            Agendar Consultoria Gratuita
          </Button>
        </motion.div>
      </div>
    </DashboardLayout>
  );
};

export default ParaSuaFamilia;