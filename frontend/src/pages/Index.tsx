import { useRef, useState, useEffect } from 'react';
import { Header } from '../components/Header';
import { VideoPlayer } from '../components/VideoPlayer';
import { OverlayPanel } from '../components/OverlayPanel';
import { StreamUrlInput } from '../components/StreamUrlInput';
import { DraggableOverlay } from '../components/DraggableOverlay';
import { ExportControls } from '../components/ExportControls';
import { useOverlays } from '../hooks/useOverlays';
import { useStreamSettings } from '../hooks/useStreamSettings';
import { streamApi } from '../services/api';

const Index = () => {
  const videoContainerRef = useRef<HTMLDivElement>(null) as React.RefObject<HTMLDivElement>;
  const videoPlayerRef = useRef<HTMLVideoElement>(null);
  const [hlsUrl, setHlsUrl] = useState<string | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  
  const {
    settings,
    setRtspUrl,
    togglePlay,
    toggleMute,
    setVolume,
  } = useStreamSettings();

  // Use stream URL for fetching stream-specific overlays
  const {
    overlays,
    selectedOverlay,
    isLoading,
    createOverlay,
    updateOverlay,
    deleteOverlay,
    selectOverlay,
    importOverlays,
  } = useOverlays(settings.rtspUrl || null);

  // Handle stream start/stop
  useEffect(() => {
    const handleStream = async () => {
      if (settings.isPlaying && settings.rtspUrl) {
        setIsConnecting(true);
        setHlsUrl(null); // Clear old stream first
        
        try {
          // Stop existing stream first
          await streamApi.stopStream().catch(() => {});
          
          // Small delay to ensure cleanup
          await new Promise(resolve => setTimeout(resolve, 200));
          
          // Start new stream
          const response = await streamApi.startStream(settings.rtspUrl);
          setHlsUrl(response.hls_url);
        } catch (error) {
          console.error('Failed to start stream:', error);
          setHlsUrl(null);
        } finally {
          setIsConnecting(false);
        }
      } else if (!settings.isPlaying) {
        setHlsUrl(null); // Clear immediately when stopping
        try {
          await streamApi.stopStream();
        } catch (error) {
          console.error('Failed to stop stream:', error);
        }
      }
    };

    handleStream();
  }, [settings.isPlaying, settings.rtspUrl]); // Added settings.rtspUrl to dependencies

  const handleDeselectOverlay = () => {
    selectOverlay(null);
  };

  const handleLocalVideoUpload = async (file: File) => {
    try {
      setIsConnecting(true);
      
      // Upload video to backend
      const formData = new FormData();
      formData.append('video', file);
      
      const uploadResponse = await fetch('http://localhost:5000/api/stream/upload', {
        method: 'POST',
        body: formData
      });
      
      if (!uploadResponse.ok) {
        throw new Error('Failed to upload video');
      }
      
      const uploadData = await uploadResponse.json();
      const filepath = uploadData.filepath;
      
      // Start streaming the uploaded video through FFmpeg
      const streamResponse = await fetch('http://localhost:5000/api/stream/start', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ filepath })
      });
      
      if (!streamResponse.ok) {
        throw new Error('Failed to start stream');
      }
      
      const streamData = await streamResponse.json();
      setHlsUrl(streamData.hls_url);
      setRtspUrl('');
      
      // Auto-play the stream
      if (!settings.isPlaying) {
        togglePlay();
      }
    } catch (error) {
      console.error('Error uploading local video:', error);
      alert('Failed to upload and stream local video. Make sure the backend is running.');
    } finally {
      setIsConnecting(false);
    }
  };

  return (
    <div className="min-h-screen gradient-dark flex flex-col">
      <Header />
      
      <main className="flex-1 p-3 sm:p-4 md:p-6">
        <div className="max-w-[1600px] mx-auto h-full">
          <div className="grid grid-cols-1 xl:grid-cols-[1fr_320px] gap-4 md:gap-6 h-full">
            {/* Main Content */}
            <div className="space-y-3 md:space-y-4">
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4">
                <div className="flex-1">
                  <StreamUrlInput 
                    currentUrl={settings.rtspUrl}
                    onUrlChange={setRtspUrl}
                    onLocalVideoUpload={handleLocalVideoUpload}
                  />
                </div>
                <ExportControls 
                  overlays={overlays} 
                  videoRef={videoPlayerRef}
                  onImportOverlays={importOverlays}
                />
              </div>
              
              <div 
                ref={videoContainerRef}
                className="relative"
                onClick={handleDeselectOverlay}
              >
                <VideoPlayer
                  ref={videoPlayerRef}
                  settings={settings}
                  hlsUrl={hlsUrl}
                  onTogglePlay={togglePlay}
                  onToggleMute={toggleMute}
                  onVolumeChange={setVolume}
                >
                  {overlays.map((overlay) => (
                    <DraggableOverlay
                      key={overlay.id}
                      overlay={overlay}
                      isSelected={selectedOverlay?.id === overlay.id}
                      onSelect={() => selectOverlay(overlay.id)}
                      onUpdate={(updates) => updateOverlay(overlay.id, updates)}
                      containerRef={videoContainerRef}
                    />
                  ))}
                </VideoPlayer>
              </div>

              {/* Quick Stats */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 md:gap-4">
                <div className="glass rounded-lg p-4 text-center">
                  <p className="text-2xl font-bold text-primary">
                    {isLoading ? '...' : overlays.length}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">Active Overlays</p>
                </div>
                <div className="glass rounded-lg p-4 text-center">
                  <p className="text-2xl font-bold text-foreground">
                    {isConnecting ? (
                      <span className="text-yellow-500">Connecting...</span>
                    ) : settings.isPlaying && hlsUrl ? (
                      <span className="text-success">Live</span>
                    ) : (
                      <span className="text-muted-foreground">Offline</span>
                    )}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">Stream Status</p>
                </div>
                <div className="glass rounded-lg p-4 text-center">
                  <p className="text-2xl font-bold text-foreground">
                    {settings.isMuted ? '0' : Math.round(settings.volume * 100)}%
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">Volume</p>
                </div>
              </div>
            </div>

            {/* Overlay Panel */}
            <div className="">
              <OverlayPanel
                overlays={overlays}
                selectedOverlay={selectedOverlay}
                onCreateOverlay={createOverlay}
                onUpdateOverlay={updateOverlay}
                onDeleteOverlay={deleteOverlay}
                onSelectOverlay={selectOverlay}
              />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Index;
