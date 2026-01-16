import { type Overlay, type OverlayType } from './overlay';

export interface OverlayPreset {
  id: string;
  name: string;
  description: string;
  type: OverlayType;
  content: string;
  position: { x: number; y: number };
  size: { width: number; height: number };
  style?: Overlay['style'];
  category: 'professional' | 'branding' | 'info' | 'custom';
}

export const defaultPresets: OverlayPreset[] = [
  {
    id: 'lower-third',
    name: 'Lower Third',
    description: 'Professional lower third banner',
    type: 'text',
    content: 'Your Name Here',
    position: { x: 50, y: 500 },
    size: { width: 600, height: 80 },
    style: {
      fontSize: 28,
      fontWeight: 'bold',
      color: '#ffffff',
      backgroundColor: 'rgba(99, 102, 241, 0.9)',
      opacity: 1,
    },
    category: 'professional',
  },
  {
    id: 'watermark-corner',
    name: 'Corner Watermark',
    description: 'Small logo in corner',
    type: 'image',
    content: 'https://via.placeholder.com/120x60/6366f1/ffffff?text=LOGO',
    position: { x: 1100, y: 50 },
    size: { width: 120, height: 60 },
    style: { opacity: 0.7 },
    category: 'branding',
  },
  {
    id: 'breaking-news',
    name: 'Breaking News',
    description: 'Alert style banner',
    type: 'text',
    content: '🔴 LIVE • Breaking News',
    position: { x: 50, y: 50 },
    size: { width: 400, height: 60 },
    style: {
      fontSize: 24,
      fontWeight: 'bold',
      color: '#ffffff',
      backgroundColor: 'rgba(239, 68, 68, 0.95)',
      opacity: 1,
    },
    category: 'info',
  },
  {
    id: 'centered-title',
    name: 'Centered Title',
    description: 'Large centered text overlay',
    type: 'text',
    content: 'Stream Title',
    position: { x: 440, y: 250 },
    size: { width: 400, height: 100 },
    style: {
      fontSize: 48,
      fontWeight: 'bold',
      color: '#ffffff',
      backgroundColor: 'rgba(0, 0, 0, 0.7)',
      opacity: 1,
    },
    category: 'info',
  },
  {
    id: 'social-handle',
    name: 'Social Handle',
    description: 'Display social media handle',
    type: 'text',
    content: '@yourusername',
    position: { x: 50, y: 650 },
    size: { width: 300, height: 50 },
    style: {
      fontSize: 20,
      fontWeight: 'normal',
      color: '#ffffff',
      backgroundColor: 'rgba(0, 0, 0, 0.6)',
      opacity: 1,
    },
    category: 'branding',
  },
  {
    id: 'countdown-timer',
    name: 'Timer Display',
    description: 'Show countdown or time',
    type: 'text',
    content: '00:00',
    position: { x: 1100, y: 650 },
    size: { width: 150, height: 60 },
    style: {
      fontSize: 32,
      fontWeight: 'bold',
      color: '#22c55e',
      backgroundColor: 'rgba(0, 0, 0, 0.8)',
      opacity: 1,
    },
    category: 'info',
  },
];
