import { useState, useCallback } from 'react';
import { type StreamSettings } from '../types/overlay';

const DEFAULT_RTSP_URL = 'rtsp://example.com/stream';

export const useStreamSettings = () => {
  const [settings, setSettings] = useState<StreamSettings>({
    rtspUrl: DEFAULT_RTSP_URL,
    isPlaying: false,
    volume: 0.8,
    isMuted: false,
  });

  const setRtspUrl = useCallback((url: string) => {
    setSettings(prev => ({ ...prev, rtspUrl: url }));
  }, []);

  const togglePlay = useCallback(() => {
    setSettings(prev => ({ ...prev, isPlaying: !prev.isPlaying }));
  }, []);

  const play = useCallback(() => {
    setSettings(prev => ({ ...prev, isPlaying: true }));
  }, []);

  const pause = useCallback(() => {
    setSettings(prev => ({ ...prev, isPlaying: false }));
  }, []);

  const setVolume = useCallback((volume: number) => {
    setSettings(prev => ({ ...prev, volume: Math.max(0, Math.min(1, volume)) }));
  }, []);

  const toggleMute = useCallback(() => {
    setSettings(prev => ({ ...prev, isMuted: !prev.isMuted }));
  }, []);

  return {
    settings,
    setRtspUrl,
    togglePlay,
    play,
    pause,
    setVolume,
    toggleMute,
  };
};
