import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { notificationService } from '@/services/notificationService';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { useToast } from '@/components/ui/use-toast';
import { Loader2, BellRing, Smartphone, Mail, AlertCircle } from 'lucide-react';

export default function NotificationSettings() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      loadSettings();
    }
  }, [user]);

  const loadSettings = async () => {
    try {
      const data = await notificationService.getSettings(user.id);
      setSettings(data);
    } catch (e) {
      console.error(e);
      toast({ title: "Erro ao carregar configurações", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const handleToggle = (key) => {
    setSettings(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handleChange = (key, value) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await notificationService.updateSettings(user.id, settings);
      toast({ title: "Configurações salvas!" });
    } catch (e) {
      toast({ title: "Erro ao salvar", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="p-8 flex justify-center"><Loader2 className="animate-spin" /></div>;

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Configurações de Notificações</h1>
        <p className="text-slate-500">Gerencie como e quando você recebe alertas do sistema.</p>
      </div>

      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><BellRing className="w-5 h-5" /> Canais de Comunicação</CardTitle>
            <CardDescription>Escolha por onde deseja receber as notificações.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Notificações In-App</Label>
                <p className="text-sm text-slate-500">Alertas dentro da plataforma (Sininho).</p>
              </div>
              <Switch checked={settings.in_app_enabled} onCheckedChange={() => handleToggle('in_app_enabled')} />
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Email</Label>
                <p className="text-sm text-slate-500">Resumos e alertas importantes via email.</p>
              </div>
              <Switch checked={settings.email_enabled} onCheckedChange={() => handleToggle('email_enabled')} />
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Push Notifications</Label>
                <p className="text-sm text-slate-500">Notificações no navegador ou celular.</p>
              </div>
              <Switch checked={settings.push_enabled} onCheckedChange={() => handleToggle('push_enabled')} />
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>SMS</Label>
                <p className="text-sm text-slate-500">Alertas críticos via mensagem de texto.</p>
              </div>
              <Switch checked={settings.sms_enabled} onCheckedChange={() => handleToggle('sms_enabled')} />
            </div>
            
            {settings.sms_enabled && (
               <div className="ml-8 mt-2 p-4 bg-slate-50 rounded-lg">
                 <Label>Número de Celular</Label>
                 <Input 
                   className="mt-2" 
                   placeholder="+55 11 99999-9999" 
                   value={settings.phone_number || ''}
                   onChange={(e) => handleChange('phone_number', e.target.value)}
                 />
               </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
             <CardTitle className="flex items-center gap-2"><AlertCircle className="w-5 h-5" /> Preferências e Frequência</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
             <div className="space-y-2">
                <Label>Frequência de Envio (Email)</Label>
                <Select value={settings.notification_frequency} onValueChange={(val) => handleChange('notification_frequency', val)}>
                   <SelectTrigger>
                      <SelectValue />
                   </SelectTrigger>
                   <SelectContent>
                      <SelectItem value="immediate">Imediata (Tempo Real)</SelectItem>
                      <SelectItem value="daily">Resumo Diário</SelectItem>
                      <SelectItem value="weekly">Resumo Semanal</SelectItem>
                   </SelectContent>
                </Select>
             </div>

             <div className="space-y-2">
                <Label>Horário Silencioso</Label>
                <p className="text-xs text-slate-500 mb-2">Não enviar notificações push/sms neste período.</p>
                <div className="flex items-center gap-4">
                   <div className="flex-1">
                      <Label className="text-xs">Início</Label>
                      <Input type="time" value={settings.quiet_hours_start || ''} onChange={(e) => handleChange('quiet_hours_start', e.target.value)} />
                   </div>
                   <div className="flex-1">
                      <Label className="text-xs">Fim</Label>
                      <Input type="time" value={settings.quiet_hours_end || ''} onChange={(e) => handleChange('quiet_hours_end', e.target.value)} />
                   </div>
                </div>
             </div>
          </CardContent>
          
        </Card>

        <div className="flex justify-end">
           <Button onClick={handleSave} disabled={saving} size="lg">
              {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Salvar Configurações
           </Button>
        </div>
      </div>
    </div>
  );
}