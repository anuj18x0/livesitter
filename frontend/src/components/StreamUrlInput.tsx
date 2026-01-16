import { useState } from 'react';
import { Link2, Check, ExternalLink, Upload as UploadIcon } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';

interface StreamUrlInputProps {
  currentUrl: string;
  onUrlChange: (url: string) => void;
  onLocalVideoUpload?: (file: File) => void;
}

export const StreamUrlInput = ({ currentUrl, onUrlChange, onLocalVideoUpload }: StreamUrlInputProps) => {
  const [url, setUrl] = useState(currentUrl);
  const [isEditing, setIsEditing] = useState(false);

  const handleSave = () => {
    onUrlChange(url);
    setIsEditing(false);
  };

  const handleLocalVideoUpload = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'video/*';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file && onLocalVideoUpload) {
        onLocalVideoUpload(file);
        setUrl(file.name);
        setIsEditing(false);
      }
    };
    input.click();
  };

  return (
    <div className="glass rounded-lg p-3 md:p-4">
      <div className="flex items-center gap-2 mb-3">
        <Link2 className="w-4 h-4 text-primary" />
        <span className="text-xs sm:text-sm font-medium text-foreground">Stream URL</span>
        <a 
          href="https://rtsp.me" 
          target="_blank" 
          rel="noopener noreferrer"
          className="ml-auto text-xs text-muted-foreground hover:text-primary transition-colors flex items-center gap-1"
        >
          Get RTSP URL <ExternalLink className="w-3 h-3" />
        </a>
      </div>
      
      <div className="space-y-2">
        <Input
          value={url}
          onChange={(e) => {
            setUrl(e.target.value);
            setIsEditing(true);
          }}
          placeholder="rtsp://your-stream-url or https://video.m3u8"
          className="font-mono text-sm"
        />
        {isEditing && (
          <div className="flex gap-2">
            <Button
              onClick={handleSave}
              size="sm"
              className="flex-1"
            >
              <Check className="w-4 h-4 mr-1" />
              <span className="hidden sm:inline">Save URL</span>
              <span className="sm:hidden">Save</span>
            </Button>
            <Button
              onClick={handleLocalVideoUpload}
              size="sm"
              variant="secondary"
              className="flex-1"
            >
              <UploadIcon className="w-4 h-4 mr-1" />
              <span className="hidden sm:inline">Upload Video</span>
              <span className="sm:hidden">Upload</span>
            </Button>
          </div>
        )}
        {!isEditing && (
          <Button
            onClick={handleLocalVideoUpload}
            size="sm"
            variant="secondary"
            className="w-full"
          >
            <UploadIcon className="w-4 h-4 mr-1" />
            Upload Local Video
          </Button>
        )}
      </div>
      
      <p className="text-xs text-muted-foreground mt-2">
        Enter RTSP/HLS URL or upload a local video file
      </p>
    </div>
  );
};
