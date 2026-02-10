import React, { useState } from 'react';
import { MessageCircle, TrendingUp, TrendingDown, ArrowRight, Zap, Users } from 'lucide-react';
import CopilotChatModal from './CopilotChatModal';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

export default function CopilotChatCard({ topics = [] }) {
  const [selectedTopic, setSelectedTopic] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleOpenChat = (topic) => {
    setSelectedTopic(topic);
    setIsModalOpen(true);
  };

  const getTrendIcon = (trend) => {
    if (trend === 'up') return <TrendingUp className="w-4 h-4 text-green-600" />;
    if (trend === 'down') return <TrendingDown className="w-4 h-4 text-red-600" />;
    return <ArrowRight className="w-4 h-4 text-slate-400" />;
  };

  const safeTopics = Array.isArray(topics) ? topics : [];

  return (
    <>
      <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm relative overflow-hidden">
        {/* Decorative background accent */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>

        <div className="flex items-center gap-3 mb-6 relative z-10">
          <div className="w-10 h-10 bg-gradient-to-br from-purple-600 to-blue-600 rounded-lg flex items-center justify-center shadow-lg shadow-purple-500/20">
            <Zap className="w-6 h-6 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
               <h2 className="text-xl font-bold text-gray-900">Copilot Chat</h2>
               <Badge variant="secondary" className="bg-green-100 text-green-700 text-[10px] h-5 px-1.5 border-green-200">
                  AO VIVO
               </Badge>
            </div>
            <p className="text-xs text-gray-600 mt-0.5">Discuta os principais assuntos do momento com especialistas</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 relative z-10">
          {safeTopics.map((topic) => (
            <div
              key={topic.id}
              className="group flex flex-col justify-between p-4 bg-slate-50 hover:bg-white rounded-xl border border-slate-200 hover:border-purple-200 hover:shadow-md transition-all duration-300 cursor-pointer h-full"
              onClick={() => handleOpenChat(topic)}
            >
              <div>
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1 pr-2">
                    <h3 className="font-bold text-gray-900 text-sm leading-tight group-hover:text-purple-700 transition-colors">
                      {topic.topic}
                    </h3>
                  </div>
                  <div className="flex-shrink-0 bg-white p-1.5 rounded-lg border border-slate-100 shadow-sm">
                    {getTrendIcon(topic.trend)}
                  </div>
                </div>
                <p className="text-xs text-gray-500 line-clamp-2 mb-3 min-h-[2.5em]">
                  {topic.description}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-200/60 mt-auto">
                 <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-[10px] text-slate-500 font-medium bg-white px-2 py-1 rounded-md border border-slate-100">
                        <Users className="w-3 h-3" />
                        {topic.mentions ? (topic.mentions / 1000).toFixed(1) + 'k' : '0'}
                    </div>
                    <div className="flex items-center gap-1 text-xs font-bold text-purple-600 group-hover:translate-x-1 transition-transform">
                        Chat
                        <ArrowRight className="w-3 h-3" />
                    </div>
                 </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 flex items-center gap-2 p-3 bg-purple-50/50 border border-purple-100 rounded-lg text-xs text-purple-800">
          <MessageCircle className="w-4 h-4 flex-shrink-0 animate-pulse" />
          <p>
            <strong>Dica:</strong> Participe! O Copilot sugere respostas inteligentes baseadas no contexto da conversa.
          </p>
        </div>
      </div>

      {/* Modal */}
      <CopilotChatModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        topic={selectedTopic}
      />
    </>
  );
}