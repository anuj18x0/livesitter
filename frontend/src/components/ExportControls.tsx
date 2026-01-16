import { useState, useRef, useEffect } from 'react';
import { Download, Upload, Camera, Video, Square } from 'lucide-react';
import { Button } from './ui/button';
import { type Overlay } from '../types/overlay';

interface ExportControlsProps {
  overlays: Overlay[];
  videoRef: React.RefObject<HTMLVideoElement | null>;
  onImportOverlays: (overlays: Overlay[]) => void;
}

export const ExportControls = ({ overlays, videoRef, onImportOverlays }: ExportControlsProps) => {
  const [isRecording, setIsRecording] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  
  const exportOverlays = () => {
    const dataStr = JSON.stringify(overlays, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `overlays-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const importOverlays = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
          try {
            const imported = JSON.parse(event.target?.result as string);
            if (Array.isArray(imported) && imported.length > 0) {
              onImportOverlays(imported);
              alert(`Successfully imported ${imported.length} overlays!`);
            } else {
              alert('No overlays found in the file.');
            }
          } catch (error) {
            alert('Failed to import overlays. Invalid JSON file.');
          }
        };
        reader.readAsText(file);
      }
    };
    input.click();
  };

  const captureScreenshot = () => {
    if (!videoRef.current) {
      alert('No video stream available. Please start a stream first.');
      return;
    }

    const video = videoRef.current;
    if (video.videoWidth === 0 || video.videoHeight === 0) {
      alert('Video not ready. Please wait for the stream to load.');
      return;
    }

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(video, 0, 0);
      
      canvas.toBlob((blob) => {
        if (blob) {
          const url = URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;
          link.download = `screenshot-${Date.now()}.png`;
          link.click();
          URL.revokeObjectURL(url);
        }
      });
    }
  };

  // Continuous frame drawing when recording
  useEffect(() => {
    if (!isRecording || !canvasRef.current || !videoRef.current) return;

    const canvas = canvasRef.current;
    const video = videoRef.current;
    const ctx = canvas.getContext('2d');

    if (!ctx) return;

    const drawFrame = () => {
      if (isRecording && video) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        animationFrameRef.current = requestAnimationFrame(drawFrame);
      }
    };

    drawFrame();

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [isRecording]);

  const startRecording = async () => {
    if (!videoRef.current) {
      alert('No video stream available. Please start a stream first.');
      return;
    }

    const video = videoRef.current;
    if (video.videoWidth === 0 || video.videoHeight === 0) {
      alert('Video not ready. Please wait for the stream to load.');
      return;
    }

    try {
      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      canvasRef.current = canvas;

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        alert('Failed to initialize canvas.');
        return;
      }

      // Check for supported mime types
      const mimeTypes = [
        'video/webm;codecs=vp9',
        'video/webm;codecs=vp8',
        'video/webm',
      ];

      let selectedMimeType = '';
      for (const mimeType of mimeTypes) {
        if (MediaRecorder.isTypeSupported(mimeType)) {
          selectedMimeType = mimeType;
          break;
        }
      }

      if (!selectedMimeType) {
        alert('Your browser does not support video recording.');
        return;
      }

      // Create canvas stream
      const canvasStream = canvas.captureStream(30);
      
      chunksRef.current = [];
      const mediaRecorder = new MediaRecorder(canvasStream, {
        mimeType: selectedMimeType,
      });

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'video/webm' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `recording-${Date.now()}.webm`;
        link.click();
        URL.revokeObjectURL(url);
        canvasRef.current = null;
      };

      mediaRecorder.onerror = (event) => {
        console.error('MediaRecorder error:', event);
        alert('Recording failed. Please try again.');
        setIsRecording(false);
      };

      mediaRecorder.start(100);
      mediaRecorderRef.current = mediaRecorder;
      setIsRecording(true);
    } catch (error) {
      console.error('Failed to start recording:', error);
      alert('Failed to start recording: ' + (error as Error).message);
      setIsRecording(false);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current = null;
      setIsRecording(false);
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    }
  };

  return (
    <div className="flex flex-wrap gap-2">
      <Button
        variant="secondary"
        size="sm"
        onClick={exportOverlays}
        title="Export overlay configuration"
        className="text-xs sm:text-sm"
      >
        <Download className="w-4 h-4 sm:mr-1" />
        <span className="hidden sm:inline">Export</span>
      </Button>
      <Button
        variant="secondary"
        size="sm"
        onClick={importOverlays}
        title="Import overlay configuration"
        className="text-xs sm:text-sm"
      >
        <Upload className="w-4 h-4 sm:mr-1" />
        <span className="hidden sm:inline">Import</span>
      </Button>
      <Button
        variant="secondary"
        size="sm"
        onClick={captureScreenshot}
        title="Capture screenshot"
        className="text-xs sm:text-sm"
      >
        <Camera className="w-4 h-4 sm:mr-1" />
        <span className="hidden sm:inline">Capture</span>
      </Button>
      <Button
        variant={isRecording ? "destructive" : "secondary"}
        size="sm"
        onClick={isRecording ? stopRecording : startRecording}
        title={isRecording ? "Stop recording" : "Start recording"}
        className="text-xs sm:text-sm"
      >
        {isRecording ? (
          <>
            <Square className="w-4 h-4 sm:mr-1 fill-current" />
            <span className="hidden sm:inline">Stop</span>
          </>
        ) : (
          <>
            <Video className="w-4 h-4 sm:mr-1" />
            <span className="hidden sm:inline">Record</span>
          </>
        )}
      </Button>
    </div>
  );
};
