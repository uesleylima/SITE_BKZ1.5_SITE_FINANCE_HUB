
import React, { useState, useEffect, useRef } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

const AudioControl = () => {
  const [isReady, setIsReady] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef(null);
  const gestureHandledRef = useRef(false);

  // Source: Mixkit Tech House Vibes (Royalty Free)
  const AUDIO_URL = "https://assets.mixkit.co/music/preview/mixkit-tech-house-vibes-130.mp3";

  // Helper to safely update global debug info
  const updateDebugInfo = (event, extra = {}) => {
    if (!audioRef.current) return;
    
    const info = {
      type: 'HTML5 Audio',
      mode: 'Ibiza-style House/EDM',
      src: AUDIO_URL,
      readyState: audioRef.current.readyState,
      muted: audioRef.current.muted,
      playing: !audioRef.current.paused,
      currentTime: audioRef.current.currentTime.toFixed(2),
      volume: audioRef.current.volume,
      unlockedByGesture: gestureHandledRef.current,
      lastEvent: event,
      ...extra
    };

    if (!window.__FINANCE_HUB_DEBUG__) window.__FINANCE_HUB_DEBUG__ = {};
    window.__FINANCE_HUB_DEBUG__.audio = info;
    
    // Log significant events
    if (['error', 'play', 'pause', 'canplay'].includes(event)) {
      console.log(`AudioControl: ${event}`, info);
    }
  };

  useEffect(() => {
    // 1. Initialize Audio Object
    const audio = new Audio(AUDIO_URL);
    audio.loop = true;
    audio.volume = 0.12;
    audio.muted = true; // Start muted for autoplay policy
    audioRef.current = audio;

    // 2. Event Listeners
    const onCanPlay = () => {
      setIsReady(true);
      updateDebugInfo('canplay');
    };
    
    const onLoadedData = () => updateDebugInfo('loadeddata');
    
    const onError = (e) => {
      console.warn('AudioControl: Audio error detected. Playback may be interrupted.', e);
      setIsReady(false);
      updateDebugInfo('error', { error: audio.error ? audio.error.message : 'Unknown' });
    };

    const onPlay = () => {
      setIsPlaying(true);
      updateDebugInfo('play');
    };

    const onPause = () => {
      setIsPlaying(false);
      updateDebugInfo('pause');
    };

    const onTimeUpdate = () => {
      updateDebugInfo('timeupdate');
    };

    // Attach listeners
    audio.addEventListener('canplay', onCanPlay);
    audio.addEventListener('loadeddata', onLoadedData);
    audio.addEventListener('error', onError);
    audio.addEventListener('play', onPlay);
    audio.addEventListener('pause', onPause);
    audio.addEventListener('timeupdate', onTimeUpdate);

    // 3. Load Resource
    try {
      audio.load();
      updateDebugInfo('init');
    } catch (e) {
      console.warn('AudioControl: Failed to load audio resource', e);
    }

    // Cleanup
    return () => {
      try {
        audio.pause();
        audio.src = '';
      } catch (e) {
        // Ignore pause errors during cleanup
      }
      audio.removeEventListener('canplay', onCanPlay);
      audio.removeEventListener('loadeddata', onLoadedData);
      audio.removeEventListener('error', onError);
      audio.removeEventListener('play', onPlay);
      audio.removeEventListener('pause', onPause);
      audio.removeEventListener('timeupdate', onTimeUpdate);
      if (window.__FINANCE_HUB_DEBUG__) delete window.__FINANCE_HUB_DEBUG__.audio;
    };
  }, []);

  // 4. Global Gesture Handling (Autoplay Policy)
  useEffect(() => {
    const handleGesture = (e) => {
      if (gestureHandledRef.current) return;
      if (e.target.closest('#audio-control-btn')) return;

      console.log('AudioControl: User gesture detected (Global)');
      unlockAudio();
    };

    window.addEventListener('click', handleGesture);
    window.addEventListener('touchstart', handleGesture);
    window.addEventListener('keydown', handleGesture);

    return () => {
      window.removeEventListener('click', handleGesture);
      window.removeEventListener('touchstart', handleGesture);
      window.removeEventListener('keydown', handleGesture);
    };
  }, []);

  const unlockAudio = async () => {
    if (!audioRef.current || !isReady) return;

    try {
      // Validate readyState before playing (HAVE_ENOUGH_DATA = 4)
      if (audioRef.current.readyState < 3) {
        console.warn('AudioControl: Audio not ready yet.');
        return;
      }

      // Only unmute if we haven't interacted yet
      if (!gestureHandledRef.current) {
        audioRef.current.muted = false;
        setIsMuted(false);
      }
      
      const playPromise = audioRef.current.play();
      if (playPromise !== undefined) {
        await playPromise;
        gestureHandledRef.current = true;
        updateDebugInfo('gesture_unlock');
      }
    } catch (err) {
      console.warn('AudioControl: Autoplay prevented or failed', err);
      updateDebugInfo('play_failed', { error: err.message });
    }
  };

  const toggleMute = async (e) => {
    e.stopPropagation(); // Prevent bubbling to global listener
    
    if (!audioRef.current || !isReady) return;

    try {
      // Ensure audio is unlocked/playing first
      if (!gestureHandledRef.current || audioRef.current.paused) {
        await unlockAudio();
        return; 
      }

      // Toggle mute state
      const newMuted = !audioRef.current.muted;
      audioRef.current.muted = newMuted;
      setIsMuted(newMuted);
      updateDebugInfo('toggle_mute');
    } catch (err) {
      console.warn('AudioControl: Error toggling mute', err);
    }
  };

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            id="audio-control-btn"
            variant="ghost"
            size="icon"
            disabled={!isReady}
            onClick={toggleMute}
            className={cn(
              "fixed top-6 right-6 z-50 rounded-full transition-all duration-500 backdrop-blur-md border border-white/10 shadow-[0_8px_32px_rgba(0,0,0,0.3)] w-12 h-12",
              !isMuted
                ? "bg-[#00A2DD]/20 text-[#00A2DD] hover:bg-[#00A2DD]/30 border-[#00A2DD]/30 animate-pulse-slow" 
                : "bg-black/40 text-slate-400 hover:bg-black/60 hover:text-white"
            )}
          >
            {!isMuted ? (
              <Volume2 className="h-5 w-5" />
            ) : (
              <VolumeX className="h-5 w-5" />
            )}
          </Button>
        </TooltipTrigger>
        <TooltipContent side="left" className="bg-black/80 text-white border-white/10 backdrop-blur-sm">
          <p>{!isMuted ? 'Silenciar música' : 'Ativar música'}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
};

export default AudioControl;
