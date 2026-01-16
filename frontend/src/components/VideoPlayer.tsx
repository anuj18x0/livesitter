import { useRef, useEffect, useState, forwardRef, useImperativeHandle } from 'react';
import Hls from 'hls.js';
import { Play, Pause, Volume2, VolumeX, Maximize2, Radio, AlertCircle } from 'lucide-react';
import { Button } from './ui/button';
import { Slider } from './ui/slider';
import { StreamHealth } from './StreamHealth';
import { type StreamSettings } from '../types/overlay';

interface VideoPlayerProps {
  settings: StreamSettings;
  hlsUrl?: string | null;
  onTogglePlay: () => void;
  onToggleMute: () => void;
  onVolumeChange: (volume: number) => void;
  children?: React.ReactNode;
}

export const VideoPlayer = forwardRef<HTMLVideoElement, VideoPlayerProps>((props, ref) => {
  const {
    settings,
    hlsUrl,
    onTogglePlay,
    onToggleMute,
    onVolumeChange,
    children,
  } = props;
  
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const hlsRef = useRef<Hls | null>(null);
  const [streamError, setStreamError] = useState<string | null>(null);
  const [isBuffering, setIsBuffering] = useState(false);

  // Expose video ref to parent component
  useImperativeHandle(ref, () => videoRef.current as HTMLVideoElement);

  // Initialize HLS.js when hlsUrl changes
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !hlsUrl) {
      // Clean up if no URL
      if (hlsRef.current) {
        hlsRef.current.destroy();
        hlsRef.current = null;
      }
      if (video) {
        video.src = '';
        video.load();
      }
      return;
    }

    setStreamError(null);
    setIsBuffering(true);

    // Force cleanup of previous stream
    if (hlsRef.current) {
      hlsRef.current.destroy();
      hlsRef.current = null;
    }
    
    // Clear video source
    video.src = '';
    video.load();

    // Small delay to ensure cleanup
    const timer = setTimeout(() => {
      if (Hls.isSupported()) {
        const hls = new Hls({
          enableWorker: true,
          lowLatencyMode: true,
          backBufferLength: 90,
          maxBufferLength: 30,
          maxMaxBufferLength: 60,
          manifestLoadingTimeOut: 10000,
          manifestLoadingMaxRetry: 3,
          levelLoadingTimeOut: 10000,
          levelLoadingMaxRetry: 3,
          fragLoadingTimeOut: 20000,
          fragLoadingMaxRetry: 3,
        });

        hls.loadSource(hlsUrl);
        hls.attachMedia(video);

        hls.on(Hls.Events.MANIFEST_PARSED, () => {
          console.log('HLS manifest parsed, starting playback');
          setIsBuffering(false);
          if (settings.isPlaying) {
            video.play().catch(console.error);
          }
        });

        hls.on(Hls.Events.ERROR, (_, data) => {
          console.error('HLS Error:', data);
          if (data.fatal) {
            switch (data.type) {
              case Hls.ErrorTypes.NETWORK_ERROR:
                setStreamError('Network error - trying to recover...');
                hls.startLoad();
                break;
              case Hls.ErrorTypes.MEDIA_ERROR:
                setStreamError('Media error - trying to recover...');
                hls.recoverMediaError();
                break;
              default:
                setStreamError('Stream error - please check the URL');
                hls.destroy();
                break;
            }
          }
        });

        hlsRef.current = hls;
      } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
        // Native HLS support (Safari)
        video.src = hlsUrl;
        video.load();
        setIsBuffering(false);
        if (settings.isPlaying) {
          video.play().catch(console.error);
        }
      }
    }, 100);

    return () => {
      clearTimeout(timer);
      if (hlsRef.current) {
        hlsRef.current.destroy();
        hlsRef.current = null;
      }
    };
  }, [hlsUrl, settings.isPlaying]);

  // Handle play/pause state changes
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (settings.isPlaying && hlsUrl) {
      video.play().catch(console.error);
    } else {
      video.pause();
    }
  }, [settings.isPlaying, hlsUrl]);

  // Handle volume changes
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    video.volume = settings.isMuted ? 0 : settings.volume;
    video.muted = settings.isMuted;
  }, [settings.volume, settings.isMuted]);

  // Handle buffering state
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleWaiting = () => setIsBuffering(true);
    const handlePlaying = () => setIsBuffering(false);

    video.addEventListener('waiting', handleWaiting);
    video.addEventListener('playing', handlePlaying);

    return () => {
      video.removeEventListener('waiting', handleWaiting);
      video.removeEventListener('playing', handlePlaying);
    };
  }, []);

  const handleFullscreen = () => {
    if (containerRef.current) {
      if (document.fullscreenElement) {
        document.exitFullscreen();
      } else {
        containerRef.current.requestFullscreen();
      }
    }
  };

  return (
    <div 
      ref={containerRef}
      className="relative w-full aspect-video bg-background rounded-lg overflow-hidden border border-border group touch-none"
    >
      {/* Video Element */}
      <video
        key={hlsUrl || 'no-stream'}
        ref={videoRef}
        className="absolute inset-0 w-full h-full object-contain bg-black"
        playsInline
        style={{ display: hlsUrl && settings.isPlaying ? 'block' : 'none' }}
      />

      {/* Placeholder when not playing */}
      {(!hlsUrl || !settings.isPlaying) && (
        <div className="absolute inset-0 flex items-center justify-center gradient-dark">
          {streamError ? (
            <div className="text-center space-y-4">
              <div className="w-16 h-16 mx-auto rounded-full bg-destructive/20 flex items-center justify-center">
                <AlertCircle className="w-8 h-8 text-destructive" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-foreground mb-2">Stream Error</h3>
                <p className="text-sm text-muted-foreground">{streamError}</p>
              </div>
            </div>
          ) : (
            <div className="text-center space-y-6">
              <div className="w-24 h-24 mx-auto rounded-full bg-secondary/50 flex items-center justify-center glow-primary">
                <Play className="w-10 h-10 text-primary ml-1" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-foreground mb-2">Ready to Stream</h3>
                <p className="text-sm text-muted-foreground">
                  {hlsUrl ? 'Press play to start the livestream' : 'Enter an RTSP URL, upload a video, or click play'}
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Buffering indicator */}
      {isBuffering && settings.isPlaying && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/50">
          <div className="w-16 h-16 rounded-full border-4 border-primary/30 border-t-primary animate-spin" />
        </div>
      )}

      {/* Overlays Container */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="relative w-full h-full pointer-events-auto">
          {children}
        </div>
      </div>

      {/* Live Badge */}
      {settings.isPlaying && hlsUrl && (
        <div className="absolute top-4 left-4 flex items-center gap-2 px-3 py-1.5 bg-live/90 rounded-md glow-live animate-fade-in">
          <span className="w-2 h-2 bg-foreground rounded-full animate-pulse" />
          <span className="text-xs font-bold uppercase tracking-wider text-foreground">Live</span>
        </div>
      )}

      {/* Stream URL indicator */}
      {settings.isPlaying && hlsUrl && (
        <div className="absolute top-4 right-4 flex items-center gap-2 px-3 py-1.5 bg-black/60 rounded-md">
          <Radio className="w-3 h-3 text-primary animate-pulse" />
          <span className="text-xs text-muted-foreground font-mono truncate max-w-48">
            {settings.rtspUrl}
          </span>
        </div>
      )}

      {/* Stream Health Monitor */}
      <StreamHealth videoRef={videoRef} isPlaying={settings.isPlaying && !!hlsUrl} />

      {/* Controls Overlay */}
      <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-background/90 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
        <div className="flex items-center gap-4">
          {/* Play/Pause */}
          <Button
            variant="ghost"
            size="icon"
            onClick={onTogglePlay}
            className="h-10 w-10 rounded-full bg-primary/20 hover:bg-primary/30 text-primary"
          >
            {settings.isPlaying ? (
              <Pause className="w-5 h-5" />
            ) : (
              <Play className="w-5 h-5 ml-0.5" />
            )}
          </Button>

          {/* Volume Controls */}
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={onToggleMute}
              className="h-8 w-8 text-muted-foreground hover:text-foreground"
            >
              {settings.isMuted || settings.volume === 0 ? (
                <VolumeX className="w-4 h-4" />
              ) : (
                <Volume2 className="w-4 h-4" />
              )}
            </Button>
            <Slider
              value={[settings.isMuted ? 0 : settings.volume * 100]}
              onValueChange={([value]) => onVolumeChange(value / 100)}
              max={100}
              step={1}
              className="w-24"
            />
          </div>

          {/* Spacer */}
          <div className="flex-1" />

          {/* Fullscreen */}
          <Button
            variant="ghost"
            size="icon"
            onClick={handleFullscreen}
            className="h-8 w-8 text-muted-foreground hover:text-foreground"
          >
            <Maximize2 className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
});

VideoPlayer.displayName = 'VideoPlayer';
