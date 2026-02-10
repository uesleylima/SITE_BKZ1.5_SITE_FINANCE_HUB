import React from 'react';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { 
  CheckCircle2, 
  AlertCircle, 
  FileText, 
  User, 
  RefreshCw, 
  Settings,
  PlusCircle,
  Edit,
  Trash2,
  Shield
} from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

const iconMap = {
  'jornada_criada': PlusCircle,
  'jornada_atualizada': Edit,
  'jornada_deletada': Trash2,
  'sincronizacao': RefreshCw,
  'erro': AlertCircle,
  'autenticacao': Shield,
  'documento': FileText,
  'default': User
};

const colorMap = {
  'sucesso': 'text-green-600 bg-green-100',
  'erro': 'text-red-600 bg-red-100',
  'pendente': 'text-amber-600 bg-amber-100',
  'info': 'text-blue-600 bg-blue-100'
};

export default function ActivityItem({ activity }) {
  const Icon = iconMap[activity.type] || iconMap.default;
  const statusColor = colorMap[activity.status] || colorMap.info;

  return (
    <div className="flex gap-4 p-4 border-b last:border-0 hover:bg-slate-50 transition-colors group">
      <div className="flex-shrink-0 mt-1">
        <div className={cn("p-2 rounded-full", statusColor)}>
          <Icon className="w-4 h-4" />
        </div>
      </div>
      
      <div className="flex-1 space-y-1">
        <div className="flex items-center justify-between">
          <p className="text-sm font-medium text-slate-900">
            {activity.description}
          </p>
          <span className="text-xs text-slate-500 whitespace-nowrap ml-2">
            {formatDistanceToNow(new Date(activity.created_at), { addSuffix: true, locale: ptBR })}
          </span>
        </div>
        
        <div className="flex items-center gap-2 text-xs text-slate-500">
           <Avatar className="w-4 h-4">
             <AvatarFallback className="text-[8px]">US</AvatarFallback>
           </Avatar>
           <span>{activity.user_id ? 'Usuário do Sistema' : 'Sistema'}</span>
           
           {activity.jornada_id && (
             <Badge variant="outline" className="text-[10px] h-4 px-1 ml-2">
               Jornada {activity.jornada_id.slice(0,4)}
             </Badge>
           )}
           
           <Badge variant="secondary" className="text-[10px] h-4 px-1 uppercase">
             {activity.type.replace('_', ' ')}
           </Badge>
        </div>

        {activity.details && Object.keys(activity.details).length > 0 && (
          <div className="mt-2 text-xs bg-slate-100 p-2 rounded hidden group-hover:block transition-all">
            <pre className="whitespace-pre-wrap font-mono text-slate-600">
              {JSON.stringify(activity.details, null, 2)}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}