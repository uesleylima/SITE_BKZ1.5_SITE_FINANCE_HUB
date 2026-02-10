import React from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { User } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/contexts/SupabaseAuthContext';

const FABI_AVATAR_URL = "https://horizons-cdn.hostinger.com/015f20d7-b6b1-40a0-b35b-322d153709c4/ed4be1c99db4f5d3940f0f6a957114f6.png";

const FabiMessage = ({ message }) => {
  const { user } = useAuth();
  const isUser = message.role === 'user';
  
  // Helper to get initials
  const getUserInitials = () => {
    if (!user?.email) return 'U';
    return user.email.substring(0, 2).toUpperCase();
  };

  return (
    <div className={cn("flex gap-3 mb-6 animate-in slide-in-from-bottom-2 duration-300", isUser ? "flex-row-reverse" : "flex-row")}>
      
      {/* Avatar */}
      <Avatar className={cn(
        "h-9 w-9 border-2 shadow-sm shrink-0", 
        isUser ? "border-blue-100 dark:border-blue-900" : "border-indigo-100 dark:border-indigo-900"
      )}>
        {isUser ? (
           <AvatarFallback className="bg-blue-600 text-white font-bold text-xs">
             {getUserInitials()}
           </AvatarFallback>
        ) : (
           <>
             <AvatarImage src={FABI_AVATAR_URL} className="object-cover" />
             <AvatarFallback className="bg-indigo-600 text-white">FB</AvatarFallback>
           </>
        )}
      </Avatar>
      
      {/* Bubble */}
      <div className={cn(
        "flex flex-col max-w-[85%]", 
        isUser ? "items-end" : "items-start"
      )}>
        <div className={cn(
          "rounded-2xl px-5 py-3 text-sm shadow-sm leading-relaxed relative group",
          isUser 
            ? "bg-blue-600 text-white rounded-tr-none hover:bg-blue-700 transition-colors" 
            : "bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 text-slate-800 dark:text-slate-200 rounded-tl-none hover:shadow-md transition-shadow"
        )}>
          <div className="whitespace-pre-wrap markdown-content">
              {message.content}
          </div>
        </div>
        
        {/* Timestamp */}
        <span className={cn(
          "text-[10px] text-slate-400 mt-1 px-1",
          isUser ? "text-right" : "text-left"
        )}>
           {message.role === 'assistant' ? 'Fabi • ' : 'Você • '}
           {new Date(message.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
        </span>
      </div>
    </div>
  );
};

export default FabiMessage;