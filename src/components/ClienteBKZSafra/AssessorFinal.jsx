import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Mail, MessageCircle, Phone } from 'lucide-react';
import NPSFeedbackCompacto from '@/components/ClienteBKZSafra/NPSFeedbackCompacto';

export default function AssessorFinal() {
  return (
    <div className="flex flex-col md:flex-row gap-6 w-full">
      
      {/* CARD 1: SEU ASSESSOR */}
      <Card className="w-full md:w-1/2 border-slate-200 shadow-sm bg-white">
         <CardContent className="p-6">
            <h4 className="font-bold text-[#0B2859] mb-6 text-sm border-b border-slate-100 pb-2 uppercase tracking-wide">
               Seu Assessor
            </h4>
            
            <div className="flex items-center gap-4 mb-6">
               <div className="w-16 h-16 rounded-full bg-[#0B2859] flex items-center justify-center text-white font-bold text-xl border-4 border-slate-100 shadow-sm relative">
                  AB
                  <div className="absolute bottom-0 right-0 w-4 h-4 bg-green-500 border-2 border-white rounded-full"></div>
               </div>
               <div>
                   <h3 className="font-bold text-slate-800 text-lg">André Banker</h3>
                   <p className="text-sm text-[#C5A059] font-medium">Senior Private Banker</p>
                   <p className="text-xs text-slate-400 mt-1">CPA-20 • CFP®</p>
               </div>
            </div>

            <div className="space-y-3 mb-6">
               <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-100 group hover:border-[#0B2859]/20 transition-colors">
                   <div className="flex items-center gap-3">
                      <div className="p-2 bg-white rounded-full shadow-sm text-[#0B2859]">
                         <Phone className="w-4 h-4" />
                      </div>
                      <div>
                         <p className="text-xs text-slate-500 font-medium">Telefone Direto</p>
                         <p className="text-sm font-bold text-slate-800">(11) 99999-9999</p>
                      </div>
                   </div>
               </div>

               <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-100 group hover:border-[#0B2859]/20 transition-colors">
                   <div className="flex items-center gap-3">
                      <div className="p-2 bg-white rounded-full shadow-sm text-[#0B2859]">
                         <Mail className="w-4 h-4" />
                      </div>
                      <div>
                         <p className="text-xs text-slate-500 font-medium">E-mail Corporativo</p>
                         <p className="text-sm font-bold text-slate-800">andre.bkz@safra.com.br</p>
                      </div>
                   </div>
               </div>
            </div>

            <Button className="w-full bg-[#0B2859] hover:bg-[#0f3460] text-white">
               <MessageCircle className="w-4 h-4 mr-2" />
               Enviar Mensagem no WhatsApp
            </Button>
         </CardContent>
      </Card>

      {/* CARD 2: AVALIE SEU ASSESSOR */}
      <div className="w-full md:w-1/2">
         <NPSFeedbackCompacto />
      </div>

    </div>
  );
}