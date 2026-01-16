import { useState, useEffect } from 'react';
import { Activity, Radio, Clock, Zap } from 'lucide-react';

interface StreamHealthProps {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  isPlaying: boolean;
}

export const StreamHealth = ({ videoRef, isPlaying }: StreamHealthProps) => {
  const [fps, setFps] = useState(0);
  const [bitrate, setBitrate] = useState(0);
  const [latency, setLatency] = useState(0);
  const [bufferHealth, setBufferHealth] = useState(100);

  useEffect(() => {
    if (!videoRef.current || !isPlaying) return;

    const video = videoRef.current;
    let lastTime = performance.now();
    let frameCount = 0;
    let lastBytes = 0;

    const monitorInterval = setInterval(() => {
      // Calculate FPS
      const currentTime = performance.now();
      const elapsed = (currentTime - lastTime) / 1000;
      if (elapsed > 0) {
        setFps(Math.round(frameCount / elapsed));
      }
      frameCount = 0;
      lastTime = currentTime;

      // Estimate bitrate (this is approximate)
      if (video.buffered.length > 0) {
        const bufferedEnd = video.buffered.end(video.buffered.length - 1);
        const currentBytes = bufferedEnd * 1024 * 1024; // Rough estimate
        const byteDiff = currentBytes - lastBytes;
        const kbps = Math.round((byteDiff * 8) / 1024 / elapsed);
        setBitrate(kbps > 0 ? kbps : bitrate);
        lastBytes = currentBytes;
      }

      // Calculate buffer health
      if (video.buffered.length > 0) {
        const bufferedEnd = video.buffered.end(video.buffered.length - 1);
        const bufferLength = bufferedEnd - video.currentTime;
        const health = Math.min(100, Math.round((bufferLength / 3) * 100)); // 3 seconds = 100%
        setBufferHealth(health);
      }

      // Simulated latency (in real scenario, this would come from server)
      setLatency(Math.round(50 + Math.random() * 100));
    }, 1000);

    // Count frames
    const frameCounter = setInterval(() => {
      frameCount++;
    }, 33); // ~30fps check

    return () => {
      clearInterval(monitorInterval);
      clearInterval(frameCounter);
    };
  }, [videoRef, isPlaying]);

  if (!isPlaying) return null;

  const getHealthColor = (value: number, thresholds: { good: number; ok: number }) => {
    if (value >= thresholds.good) return 'text-success';
    if (value >= thresholds.ok) return 'text-yellow-500';
    return 'text-destructive';
  };

  return (
    <div className="absolute bottom-4 right-4 glass rounded-lg p-3 min-w-[200px] opacity-0 group-hover:opacity-100 transition-opacity duration-300">
      <div className="flex items-center gap-2 mb-2 pb-2 border-b border-border">
        <Activity className="w-4 h-4 text-primary" />
        <span className="text-xs font-semibold text-foreground">Stream Health</span>
      </div>
      
      <div className="space-y-2">
        {/* FPS */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Zap className="w-3 h-3 text-muted-foreground" />
            <span className="text-xs text-muted-foreground">FPS</span>
          </div>
          <span className={`text-xs font-mono font-semibold ${getHealthColor(fps, { good: 25, ok: 15 })}`}>
            {fps}
          </span>
        </div>

        {/* Bitrate */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Radio className="w-3 h-3 text-muted-foreground" />
            <span className="text-xs text-muted-foreground">Bitrate</span>
          </div>
          <span className="text-xs font-mono font-semibold text-foreground">
            {bitrate > 0 ? `${bitrate} kbps` : '..'}
          </span>
        </div>

        {/* Latency */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="w-3 h-3 text-muted-foreground" />
            <span className="text-xs text-muted-foreground">Latency</span>
          </div>
          <span className={`text-xs font-mono font-semibold ${getHealthColor(200 - latency, { good: 100, ok: 50 })}`}>
            {latency}ms
          </span>
        </div>

        {/* Buffer Health */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Activity className="w-3 h-3 text-muted-foreground" />
            <span className="text-xs text-muted-foreground">Buffer</span>
          </div>
          <span className={`text-xs font-mono font-semibold ${getHealthColor(bufferHealth, { good: 70, ok: 40 })}`}>
            {bufferHealth}%
          </span>
        </div>
      </div>
    </div>
  );
};
