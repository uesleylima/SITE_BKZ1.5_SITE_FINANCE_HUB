
import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Camera, Link2, Mic, Mail, Download, PenTool, AlertCircle, Upload, Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

export default function AdvancedExpenseInput({ onManualInput }) {
  const [activeTab, setActiveTab] = useState('manual');

  const tabs = [
    { id: 'manual', icon: PenTool, label: 'Manual', color: 'text-slate-400' },
    { id: 'ocr', icon: Camera, label: 'Comprovante', color: 'text-blue-400' },
    { id: 'bank', icon: Link2, label: 'Banco', color: 'text-emerald-400' },
    { id: 'voice', icon: Mic, label: 'Voz', color: 'text-purple-400' },
    { id: 'email', icon: Mail, label: 'Email', color: 'text-orange-400' },
    { id: 'ext', icon: Download, label: 'Extensão', color: 'text-cyan-400' },
  ];

  return (
    <Card className="bg-slate-900/50 backdrop-blur-sm border border-white/10 overflow-hidden">
      <div className="p-1">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="w-full bg-slate-950/50 p-1 grid grid-cols-6 h-auto gap-1">
            {tabs.map((tab) => (
              <TabsTrigger
                key={tab.id}
                value={tab.id}
                className={cn(
                  "flex flex-col items-center gap-1 py-2 text-[10px] font-medium transition-all data-[state=active]:bg-white/5",
                  activeTab === tab.id ? tab.color : "text-slate-500 hover:text-slate-300"
                )}
              >
                <tab.icon className={cn("w-4 h-4", activeTab === tab.id && "scale-110")} />
                <span className="hidden sm:inline">{tab.label}</span>
              </TabsTrigger>
            ))}
          </TabsList>

          <div className="p-4">
            <TabsContent value="manual" className="mt-0">
               <div className="text-center py-4">
                  <p className="text-sm text-slate-400 mb-4">Adicione gastos manualmente de forma rápida.</p>
                  <Button onClick={onManualInput} className="bg-white/10 hover:bg-white/20 text-white border border-white/10">
                    Abrir Formulário Manual
                  </Button>
               </div>
            </TabsContent>

            <TabsContent value="ocr" className="mt-0">
               <div className="flex flex-col items-center justify-center py-6 text-center space-y-4">
                  <div className="p-3 bg-blue-500/10 rounded-full text-blue-400 ring-1 ring-blue-500/20">
                     <Camera className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="text-white font-bold mb-1">Scanner de Recibos</h4>
                    <p className="text-sm text-slate-400 max-w-md mx-auto">
                       Tire uma foto ou faça upload do seu comprovante. Nossa IA extrairá os dados automaticamente.
                    </p>
                  </div>
                  <Alert className="bg-blue-950/30 border-blue-500/20 text-blue-200 max-w-sm text-left">
                    <AlertCircle className="w-4 h-4" />
                    <AlertTitle>Em Breve</AlertTitle>
                    <AlertDescription className="text-xs opacity-80">
                      Estamos finalizando o módulo de OCR inteligente.
                    </AlertDescription>
                  </Alert>
               </div>
            </TabsContent>

            <TabsContent value="bank" className="mt-0">
               <div className="flex flex-col items-center justify-center py-6 text-center space-y-4">
                  <div className="p-3 bg-emerald-500/10 rounded-full text-emerald-400 ring-1 ring-emerald-500/20">
                     <Link2 className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="text-white font-bold mb-1">Open Finance</h4>
                    <p className="text-sm text-slate-400 max-w-md mx-auto">
                       Conecte suas contas bancárias para importação automática e categorização em tempo real.
                    </p>
                  </div>
                  <Button variant="outline" disabled className="border-emerald-500/30 text-emerald-500 opacity-50">
                    Conectar Banco (Em Breve)
                  </Button>
               </div>
            </TabsContent>

            <TabsContent value="voice" className="mt-0">
               <div className="flex flex-col items-center justify-center py-6 text-center space-y-4">
                  <div className="p-3 bg-purple-500/10 rounded-full text-purple-400 ring-1 ring-purple-500/20">
                     <Mic className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="text-white font-bold mb-1">Comando de Voz</h4>
                    <p className="text-sm text-slate-400 max-w-md mx-auto">
                       "Gastei 50 reais no mercado". Diga e nós registramos.
                    </p>
                  </div>
                  <Button variant="ghost" disabled className="bg-purple-500/10 text-purple-400 hover:bg-purple-500/20">
                    <div className="w-2 h-2 rounded-full bg-red-500 mr-2 animate-pulse" /> Gravar (Em breve)
                  </Button>
               </div>
            </TabsContent>

            <TabsContent value="email" className="mt-0">
               <div className="flex flex-col items-center justify-center py-6 text-center space-y-4">
                  <div className="p-3 bg-orange-500/10 rounded-full text-orange-400 ring-1 ring-orange-500/20">
                     <Mail className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="text-white font-bold mb-1">Importação de Email</h4>
                    <p className="text-sm text-slate-400 max-w-md mx-auto">
                       Encaminhe comprovantes para <strong>despesas@bkz.com</strong> e processaremos para você.
                    </p>
                  </div>
                  <Alert className="bg-orange-950/30 border-orange-500/20 text-orange-200 max-w-sm text-left">
                     <AlertCircle className="w-4 h-4" />
                     <AlertTitle>Configuração</AlertTitle>
                     <AlertDescription className="text-xs opacity-80">
                        Funcionalidade em fase de testes beta.
                     </AlertDescription>
                  </Alert>
               </div>
            </TabsContent>

            <TabsContent value="ext" className="mt-0">
               <div className="flex flex-col items-center justify-center py-6 text-center space-y-4">
                  <div className="p-3 bg-cyan-500/10 rounded-full text-cyan-400 ring-1 ring-cyan-500/20">
                     <Download className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="text-white font-bold mb-1">Extensão de Navegador</h4>
                    <p className="text-sm text-slate-400 max-w-md mx-auto">
                       Capture compras online instantaneamente enquanto navega.
                    </p>
                  </div>
                  <Button variant="outline" disabled className="border-cyan-500/30 text-cyan-500 opacity-50 gap-2">
                     <Download className="w-4 h-4" /> Instalar Extensão
                  </Button>
               </div>
            </TabsContent>
          </div>
        </Tabs>
      </div>
    </Card>
  );
}
