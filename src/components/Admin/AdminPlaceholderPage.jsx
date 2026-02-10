import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ArrowLeft, Construction } from 'lucide-react';

export default function AdminPlaceholderPage({ title, description, icon: Icon }) {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <div className="bg-white border-b px-8 py-4 flex items-center gap-4 sticky top-0 z-10 shadow-sm">
        <Button variant="ghost" size="sm" onClick={() => navigate('/admin')}>
          <ArrowLeft className="w-4 h-4 mr-2" /> Voltar ao Painel
        </Button>
        <div className="h-6 w-px bg-slate-200" />
        <h2 className="font-semibold text-slate-700">{title}</h2>
      </div>

      <div className="flex-1 p-8 flex items-center justify-center">
        <Card className="max-w-md w-full text-center">
          <CardHeader>
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              {Icon ? <Icon className="w-8 h-8 text-blue-600" /> : <Construction className="w-8 h-8 text-blue-600" />}
            </div>
            <CardTitle className="text-2xl">{title}</CardTitle>
            <CardDescription className="text-lg mt-2">{description}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="bg-slate-100 border border-slate-200 rounded-lg p-4 mb-6">
              <p className="font-medium text-slate-700 flex items-center justify-center gap-2">
                <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                Status: Pronto para conteúdo
              </p>
              <p className="text-sm text-slate-500 mt-1">
                Esta área está estruturada e aguardando a implementação dos componentes específicos.
              </p>
            </div>
            <Button onClick={() => navigate('/admin')} variant="outline" className="w-full">
              Retornar ao Menu Principal
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}