export type OverlayType = 'text' | 'image';

export interface Overlay {
  id: string;
  type: OverlayType;
  content: string; // text content or image URL
  position: {
    x: number;
    y: number;
  };
  size: {
    width: number;
    height: number;
  };
  style?: {
    fontSize?: number;
    fontWeight?: string;
    color?: string;
    backgroundColor?: string;
    opacity?: number;
  };
  createdAt: Date;
  updatedAt: Date;
}

export interface StreamSettings {
  rtspUrl: string;
  isPlaying: boolean;
  volume: number;
  isMuted: boolean;
}
