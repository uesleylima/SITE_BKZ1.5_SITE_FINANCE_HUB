import React, { useState, useEffect, useRef } from 'react';
import { X, Send, MessageCircle, TrendingUp, TrendingDown, User, Bot, Sparkles, Building2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';

export default function CopilotChatModal({ isOpen, onClose, topic }) {
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(true);
  const messagesEndRef = useRef(null);

  // Mock data - será substituído na Fase 3
  const chatData = {
    'Renda Fixa em Alta': {
      description: 'Juros altos (SELIC 15%) tornam Renda Fixa muito atrativa',
      initialMessages: [
        {
          id: 1,
          author: 'Especialista BCB',
          role: 'specialist',
          message: 'Bom dia! Com SELIC em 15%, Renda Fixa está oferecendo rentabilidade muito atrativa. Alguém tem dúvidas sobre como aproveitar essa oportunidade?',
          timestamp: '09:30',
          icon: 'trending-up'
        },
        {
          id: 2,
          author: 'João Silva',
          role: 'user-community',
          message: 'Qual é a melhor estratégia? Tesouro Direto ou CDB?',
          timestamp: '09:35',
          icon: 'user'
        },
        {
          id: 3,
          author: 'Especialista BCB',
          role: 'specialist',
          message: 'Ótima pergunta! Tesouro Direto é mais seguro (garantido pelo governo), enquanto CDB oferece taxas maiores mas com risco de crédito. Depende do seu perfil.',
          timestamp: '09:40',
          icon: 'trending-up'
        },
        {
          id: 4,
          author: 'Maria Santos',
          role: 'user-community',
          message: 'E quanto ao prazo? Vale a pena pegar títulos de longo prazo agora?',
          timestamp: '09:45',
          icon: 'user'
        },
        {
          id: 5,
          author: 'Copilot',
          role: 'copilot',
          message: 'Com juros altos, títulos de longo prazo podem ser interessantes. Se os juros caírem, você terá ganho de capital. Se subirem, você continua ganhando a taxa contratada.',
          timestamp: '09:50',
          icon: 'bot'
        }
      ],
      suggestedResponses: [
        'Qual é o melhor prazo para investir agora?',
        'Como começo a investir em Tesouro Direto?',
        'Qual é o risco de investir em CDB?',
        'Vale a pena diversificar entre Tesouro e CDB?'
      ]
    },
    'Câmbio Alto Preocupa': {
      description: 'Dólar em 5.72 afeta investimentos no exterior',
      initialMessages: [
        {
          id: 1,
          author: 'Especialista BCB',
          role: 'specialist',
          message: 'Câmbio em 5.72 é um nível alto. Isso afeta empresas exportadoras e encarece importações. Como isso impacta seus investimentos?',
          timestamp: '10:00',
          icon: 'trending-up'
        },
        {
          id: 2,
          author: 'Pedro Costa',
          role: 'user-community',
          message: 'Devo reduzir minha exposição a exterior?',
          timestamp: '10:05',
          icon: 'user'
        },
        {
          id: 3,
          author: 'Copilot',
          role: 'copilot',
          message: 'Câmbio alto pode ser uma oportunidade para exportadores. Mas se você investe em exterior, pode sofrer com a desvalorização do real.',
          timestamp: '10:10',
          icon: 'bot'
        }
      ],
      suggestedResponses: [
        'Como proteger meu portfólio do câmbio alto?',
        'Vale a pena investir em dólar agora?',
        'Quais empresas se beneficiam com câmbio alto?',
        'Devo esperar o câmbio cair para investir no exterior?'
      ]
    },
    'Inflação Controlada': {
      description: 'Inflação em 4.50% abre espaço para investimentos',
      initialMessages: [
        {
          id: 1,
          author: 'Especialista BCB',
          role: 'specialist',
          message: 'Inflação caindo para 4.50% é um sinal positivo. Isso pode abrir espaço para redução de juros no futuro.',
          timestamp: '11:00',
          icon: 'trending-down'
        },
        {
          id: 2,
          author: 'Ana Costa',
          role: 'user-community',
          message: 'Isso significa que devo aumentar minha exposição a Renda Variável?',
          timestamp: '11:05',
          icon: 'user'
        },
        {
          id: 3,
          author: 'Copilot',
          role: 'copilot',
          message: 'Não necessariamente. Inflação controlada é bom, mas juros ainda estão altos. Espere sinais mais claros antes de aumentar RV.',
          timestamp: '11:10',
          icon: 'bot'
        }
      ],
      suggestedResponses: [
        'Quando os juros devem começar a cair?',
        'Como a inflação afeta meus investimentos?',
        'Devo aumentar Renda Variável agora?',
        'Qual é o cenário ideal para investir em ações?'
      ]
    }
  };

  const currentChat = chatData[topic?.topic] || chatData['Renda Fixa em Alta'];

  useEffect(() => {
    // Reset messages when topic changes
    if (isOpen) {
      setMessages([]);
      setShowSuggestions(true);
    }
  }, [isOpen, topic]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isOpen]);

  const handleSendMessage = () => {
    if (inputValue.trim()) {
      const newMessage = {
        id: Date.now(),
        author: 'Você',
        role: 'me',
        message: inputValue,
        timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
        icon: 'user'
      };
      setMessages([...messages, newMessage]);
      setInputValue('');
      setShowSuggestions(false);
    }
  };

  const handleSuggestedResponse = (response) => {
    const newMessage = {
      id: Date.now(),
      author: 'Você',
      role: 'me',
      message: response,
      timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      icon: 'user'
    };
    setMessages([...messages, newMessage]);
    setShowSuggestions(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleSendMessage();
    }
  };

  if (!isOpen) return null;

  const allMessages = [...(currentChat?.initialMessages || []), ...messages];

  return (
    <>
      {/* Overlay */}
      <div
        className="fixed inset-0 bg-black/60 z-[9998] backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
        <div className="bg-[#E5DDD5] dark:bg-slate-900 rounded-lg shadow-2xl w-full max-w-4xl h-[85vh] flex flex-col overflow-hidden relative border border-white/20">
          
          {/* Background Pattern (WhatsApp style subtle pattern) */}
          <div className="absolute inset-0 opacity-5 pointer-events-none z-0" 
               style={{ backgroundImage: "url('https://user-images.githubusercontent.com/15075759/28719144-86dc0f70-73b1-11e7-911d-60d70fcded21.png')" }}>
          </div>

          {/* Header */}
          <div className="bg-slate-800 text-white px-4 py-3 flex items-center justify-between z-10 shadow-md">
            <div className="flex items-center gap-3">
              <div className="relative">
                <Avatar className="h-10 w-10 border border-white/20">
                    <AvatarImage src="" />
                    <AvatarFallback className="bg-slate-700 text-white">
                        <MessageCircle className="w-5 h-5" />
                    </AvatarFallback>
                </Avatar>
                <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-slate-800"></span>
              </div>
              <div>
                <h2 className="text-base font-bold flex items-center gap-2">
                  {topic?.topic || 'Chat'}
                  {topic?.trend === 'up' && <TrendingUp className="w-3 h-3 text-green-400" />}
                  {topic?.trend === 'down' && <TrendingDown className="w-3 h-3 text-red-400" />}
                </h2>
                <p className="text-xs text-slate-300 truncate max-w-[250px] md:max-w-md">
                  {currentChat?.description || 'Debate em tempo real com especialistas e comunidade'}
                </p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="text-slate-300 hover:text-white hover:bg-white/10"
            >
              <X className="w-6 h-6" />
            </Button>
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4 z-10 custom-scrollbar">
            {allMessages.map((msg) => {
              const isMe = msg.role === 'me';
              const isCopilot = msg.role === 'copilot';
              const isSpecialist = msg.role === 'specialist';

              return (
                <div
                  key={msg.id}
                  className={cn(
                    "flex gap-3 max-w-[85%] md:max-w-[70%]",
                    isMe ? "ml-auto justify-end" : "mr-auto"
                  )}
                >
                  {/* Avatar for others */}
                  {!isMe && (
                    <Avatar className="h-8 w-8 mt-1 border border-white/40 shadow-sm shrink-0">
                      <AvatarFallback className={cn(
                        "text-xs font-bold",
                        isCopilot ? "bg-purple-600 text-white" :
                        isSpecialist ? "bg-blue-600 text-white" :
                        "bg-slate-400 text-white"
                      )}>
                        {isCopilot ? <Sparkles className="w-4 h-4" /> :
                         isSpecialist ? <Building2 className="w-4 h-4" /> :
                         <User className="w-4 h-4" />}
                      </AvatarFallback>
                    </Avatar>
                  )}

                  <div className={cn(
                    "flex flex-col",
                    isMe ? "items-end" : "items-start"
                  )}>
                    {/* Author Name */}
                    {!isMe && (
                       <span className={cn(
                         "text-[10px] font-bold mb-1 ml-1",
                         isCopilot ? "text-purple-700 dark:text-purple-400" :
                         isSpecialist ? "text-blue-700 dark:text-blue-400" :
                         "text-slate-600 dark:text-slate-400"
                       )}>
                         {msg.author}
                       </span>
                    )}

                    {/* Bubble */}
                    <div className={cn(
                      "px-4 py-2 rounded-xl text-sm shadow-sm relative group leading-relaxed",
                      isMe 
                        ? "bg-[#D9FDD3] dark:bg-green-900 text-slate-800 dark:text-slate-100 rounded-tr-none" 
                        : cn(
                            "bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 rounded-tl-none",
                            isCopilot && "border border-purple-200 dark:border-purple-800 shadow-purple-100 dark:shadow-none"
                          )
                    )}>
                      {msg.message}
                      
                      <div className={cn(
                        "text-[9px] mt-1 flex items-center gap-1 opacity-60",
                        isMe ? "justify-end text-slate-600 dark:text-slate-300" : "text-slate-500 dark:text-slate-400"
                      )}>
                        {msg.timestamp}
                        {isMe && <span>✓✓</span>}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>

          {/* Suggested Responses */}
          {showSuggestions && currentChat?.suggestedResponses.length > 0 && (
            <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur border-t border-slate-200 dark:border-slate-800 p-3 z-20">
              <div className="flex items-center gap-2 mb-2 text-xs font-semibold text-purple-600 dark:text-purple-400">
                <Sparkles className="w-3 h-3" />
                Sugestões do Copilot
              </div>
              <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                {currentChat.suggestedResponses.map((response, index) => (
                  <Button
                    key={index}
                    variant="outline"
                    size="sm"
                    onClick={() => handleSuggestedResponse(response)}
                    className="whitespace-nowrap text-xs h-7 rounded-full border-purple-200 hover:bg-purple-50 hover:text-purple-700 dark:border-slate-700 dark:hover:bg-slate-800 dark:text-slate-300"
                  >
                    {response}
                  </Button>
                ))}
              </div>
            </div>
          )}

          {/* Input Area */}
          <div className="bg-slate-100 dark:bg-slate-950 p-3 md:p-4 z-20 border-t border-slate-200 dark:border-slate-800">
            <div className="flex gap-2 items-end max-w-4xl mx-auto">
              <div className="flex-1 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 focus-within:ring-2 focus-within:ring-blue-500/20 focus-within:border-blue-500 transition-all shadow-sm">
                <input
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Digite sua mensagem..."
                  className="w-full px-4 py-3 bg-transparent border-none focus:outline-none text-sm text-slate-800 dark:text-slate-100 placeholder:text-slate-400"
                />
              </div>
              <Button
                onClick={handleSendMessage}
                size="icon"
                disabled={!inputValue.trim()}
                className="h-11 w-11 rounded-full bg-blue-600 hover:bg-blue-700 text-white shadow-md flex-shrink-0"
              >
                <Send className="w-5 h-5 ml-0.5" />
              </Button>
            </div>
          </div>

        </div>
      </div>
    </>
  );
}