
import React, { useState, useEffect } from 'react';
import { X, Activity, Cpu, Music2, Image as ImageIcon } from 'lucide-react';

const DebugMediaPanel = () => {
  const [visible, setVisible] = useState(false);
  const [videoStatus, setVideoStatus] = useState(null);
  const [audioStatus, setAudioStatus] = useState(null);
  const [userInteracted, setUserInteracted] = useState(false);

  useEffect(() => {
    // Check for query parameter
    const params = new URLSearchParams(window.location.search);
    if (params.get('debugMedia') === '1') {
      setVisible(true);
    }

    // Monitor global user interaction
    const handleGesture = () => setUserInteracted(true);
    window.addEventListener('click', handleGesture);
    window.addEventListener('touchstart', handleGesture);
    return () => {
      window.removeEventListener('click', handleGesture);
      window.removeEventListener('touchstart', handleGesture);
    };
  }, []);

  useEffect(() => {
    if (!visible) return;

    const updateStatus = () => {
      // Poll global debug object
      if (window.__FINANCE_HUB_DEBUG__) {
        setVideoStatus(window.__FINANCE_HUB_DEBUG__.video || null);
        setAudioStatus(window.__FINANCE_HUB_DEBUG__.audio || null);
      }
    };

    // Update frequently to catch rapid state changes like currentTime
    const interval = setInterval(updateStatus, 100);
    updateStatus();

    return () => clearInterval(interval);
  }, [visible]);

  if (!visible) return null;

  return (
    <div className="fixed bottom-4 left-4 z-[100] w-80 bg-[#0B1929]/95 backdrop-blur-xl border border-[#00A2DD]/30 rounded-lg shadow-2xl overflow-hidden font-mono text-[11px] text-[#00A2DD]">
      {/* Header */}
      <div className="flex justify-between items-center p-3 border-b border-[#00A2DD]/20 bg-black/20">
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-green-400" />
          <span className="font-bold tracking-wider">MEDIA DEBUGGER</span>
        </div>
        <button 
          onClick={() => setVisible(false)} 
          className="hover:text-white transition-colors p-1 hover:bg-white/10 rounded"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="p-3 space-y-4 max-h-[60vh] overflow-y-auto custom-scrollbar">
        
        {/* Background Section */}
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-white/90 font-semibold border-b border-white/5 pb-1">
            <ImageIcon className="w-3.5 h-3.5" />
            <span>BACKGROUND</span>
          </div>
          
          <div className="grid grid-cols-2 gap-x-2 gap-y-1 pl-2">
            <span className="text-white/50">Type:</span>
            <span className="text-white truncate">{videoStatus?.type || '-'}</span>
            
            <span className="text-white/50">Mode:</span>
            <span className="text-blue-300">{videoStatus?.mode || '-'}</span>
            
            <span className="text-white/50">Ready:</span>
            <span className={videoStatus?.ready ? "text-green-400 font-bold" : "text-yellow-400"}>
              {videoStatus?.ready ? "YES" : "NO"}
            </span>
            
            <span className="text-white/50">Source:</span>
            <span className="truncate text-xs opacity-70" title={videoStatus?.src}>
              {videoStatus?.src ? '...'+videoStatus.src.slice(-20) : '-'}
            </span>
          </div>
        </div>

        {/* Audio Section */}
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-white/90 font-semibold border-b border-white/5 pb-1">
            <Music2 className="w-3.5 h-3.5" />
            <span>AUDIO ENGINE</span>
          </div>

          <div className="bg-black/40 rounded p-2 space-y-1.5">
            <div className="flex justify-between">
              <span className="text-white/50">Status:</span>
              <span className={audioStatus?.playing ? "text-green-400 font-bold animate-pulse" : "text-yellow-500"}>
                {audioStatus?.playing ? "PLAYING" : "PAUSED"}
              </span>
            </div>

            <div className="flex justify-between">
              <span className="text-white/50">Muted:</span>
              <span className={audioStatus?.muted ? "text-orange-400" : "text-green-400"}>
                {audioStatus?.muted ? "YES" : "NO"}
              </span>
            </div>

            <div className="flex justify-between">
              <span className="text-white/50">Ready State:</span>
              <span className="text-white">{audioStatus?.readyState ?? '-'}</span>
            </div>

            <div className="flex justify-between">
              <span className="text-white/50">Unlocked:</span>
              <span className={audioStatus?.unlockedByGesture ? "text-green-400" : "text-red-400"}>
                {audioStatus?.unlockedByGesture ? "YES" : "NO"}
              </span>
            </div>

            <div className="flex justify-between items-center pt-1">
              <span className="text-white/50">Last Event:</span>
              <span className="text-[10px] bg-white/10 px-1.5 py-0.5 rounded text-cyan-300">
                {audioStatus?.lastEvent || 'none'}
              </span>
            </div>

            {/* Progress Bar Visual */}
            <div className="pt-1">
              <div className="flex justify-between text-[9px] text-white/40 mb-0.5">
                <span>PROGRESS</span>
                <span>{audioStatus?.currentTime || '0.00'}s</span>
              </div>
              <div className="h-1 bg-white/10 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-[#00A2DD] transition-all duration-300"
                  style={{ 
                    width: `${((audioStatus?.currentTime % 30) / 30) * 100}%` 
                  }} 
                />
              </div>
            </div>
          </div>
        </div>

        {/* System Summary */}
        <div className="pt-2 border-t border-[#00A2DD]/20">
          <div className="flex items-center gap-2 text-[10px] text-gray-400">
            <Cpu className="w-3 h-3" />
            <span>SYSTEM STATUS</span>
          </div>
          <div className="flex gap-2 mt-1">
            <div className={`px-2 py-0.5 rounded text-[10px] ${videoStatus?.ready ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
              IMG: {videoStatus?.ready ? 'OK' : 'ERR'}
            </div>
            <div className={`px-2 py-0.5 rounded text-[10px] ${audioStatus?.readyState >= 2 ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'}`}>
              AUDIO: {audioStatus?.readyState >= 2 ? 'RDY' : 'LOAD'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DebugMediaPanel;
