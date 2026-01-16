import { type Overlay, type OverlayType } from '../types/overlay';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Types for API requests/responses
export interface CreateOverlayRequest {
  type: OverlayType;
  content: string;
  stream_url: string;
  position: { x: number; y: number };
  size: { width: number; height: number };
  style?: Overlay['style'];
}

export interface UpdateOverlayRequest {
  type?: OverlayType;
  content?: string;
  position?: { x: number; y: number };
  size?: { width: number; height: number };
  style?: Overlay['style'];
}

export interface ApiOverlay {
  _id: string;
  type: OverlayType;
  content: string;
  position: { x: number; y: number };
  size: { width: number; height: number };
  style?: Overlay['style'];
  created_at: string;
  updated_at: string;
}

// Transform API overlay to frontend overlay format
const transformOverlay = (apiOverlay: ApiOverlay): Overlay => ({
  id: apiOverlay._id,
  type: apiOverlay.type,
  content: apiOverlay.content,
  position: apiOverlay.position,
  size: apiOverlay.size,
  style: apiOverlay.style,
  createdAt: new Date(apiOverlay.created_at),
  updatedAt: new Date(apiOverlay.updated_at),
});

// API Service
export const overlayApi = {
  // Get all overlays for a specific stream
  async getAll(streamUrl?: string): Promise<Overlay[]> {
    const url = new URL(`${API_BASE_URL}/overlays`);
    if (streamUrl) {
      url.searchParams.append('stream_url', streamUrl);
    }
    
    const response = await fetch(url.toString());
    if (!response.ok) {
      throw new Error('Failed to fetch overlays');
    }
    const data: ApiOverlay[] = await response.json();
    return data.map(transformOverlay);
  },

  // Get single overlay
  async getById(id: string): Promise<Overlay> {
    const response = await fetch(`${API_BASE_URL}/overlays/${id}`);
    if (!response.ok) {
      throw new Error('Failed to fetch overlay');
    }
    const data: ApiOverlay = await response.json();
    return transformOverlay(data);
  },

  // Create overlay
  async create(overlay: CreateOverlayRequest): Promise<Overlay> {
    const response = await fetch(`${API_BASE_URL}/overlays`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(overlay),
    });
    if (!response.ok) {
      throw new Error('Failed to create overlay');
    }
    const data: ApiOverlay = await response.json();
    return transformOverlay(data);
  },

  // Update overlay
  async update(id: string, updates: UpdateOverlayRequest): Promise<Overlay> {
    const response = await fetch(`${API_BASE_URL}/overlays/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(updates),
    });
    if (!response.ok) {
      throw new Error('Failed to update overlay');
    }
    const data: ApiOverlay = await response.json();
    return transformOverlay(data);
  },

  // Delete overlay
  async delete(id: string): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/overlays/${id}`, {
      method: 'DELETE',
    });
    if (!response.ok) {
      throw new Error('Failed to delete overlay');
    }
  },
};

// Stream settings API
export interface StreamSettingsResponse {
  rtsp_url: string;
  hls_url: string | null;
  is_streaming: boolean;
}

export const streamApi = {
  // Get current stream settings
  async getSettings(): Promise<StreamSettingsResponse> {
    const response = await fetch(`${API_BASE_URL}/stream/settings`);
    if (!response.ok) {
      throw new Error('Failed to fetch stream settings');
    }
    return response.json();
  },

  // Start stream with RTSP URL
  async startStream(rtspUrl: string): Promise<StreamSettingsResponse> {
    const response = await fetch(`${API_BASE_URL}/stream/start`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ rtsp_url: rtspUrl }),
    });
    if (!response.ok) {
      throw new Error('Failed to start stream');
    }
    return response.json();
  },

  // Stop stream
  async stopStream(): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/stream/stop`, {
      method: 'POST',
    });
    if (!response.ok) {
      throw new Error('Failed to stop stream');
    }
  },
};
