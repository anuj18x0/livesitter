import { useState, useCallback, useEffect, useRef } from 'react';
import { type Overlay, type OverlayType } from '../types/overlay';
import { overlayApi } from '../services/api';

export const useOverlays = (streamUrl?: string | null) => {
  const [overlays, setOverlays] = useState<Overlay[]>([]);
  const [selectedOverlayId, setSelectedOverlayId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Debounce timer ref for position/size updates
  const updateTimerRef = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

  // Fetch overlays on mount or when streamUrl changes
  useEffect(() => {
    const fetchOverlays = async () => {
      try {
        setIsLoading(true);
        // Only fetch overlays if we have a stream URL
        if (streamUrl) {
          const data = await overlayApi.getAll(streamUrl);
          setOverlays(data);
        } else {
          setOverlays([]);
        }
        setError(null);
      } catch (err) {
        console.error('Failed to fetch overlays:', err);
        setError('Failed to load overlays');
      } finally {
        setIsLoading(false);
      }
    };
    fetchOverlays();
  }, [streamUrl]);

  const createOverlay = useCallback(async (type: OverlayType, content: string) => {
    try {
      if (!streamUrl) {
        throw new Error('No stream URL available');
      }

      const defaultStyle = type === 'text' ? {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#ffffff',
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        opacity: 1,
      } : { opacity: 1 };

      const newOverlay = await overlayApi.create({
        type,
        content,
        stream_url: streamUrl,
        position: { x: 50, y: 50 },
        size: type === 'text' ? { width: 200, height: 50 } : { width: 150, height: 100 },
        style: defaultStyle,
      });
      
      setOverlays(prev => [...prev, newOverlay]);
      setSelectedOverlayId(newOverlay.id);
      return newOverlay;
    } catch (err) {
      console.error('Failed to create overlay:', err);
      setError('Failed to create overlay');
      throw err;
    }
  }, [streamUrl]);

  const updateOverlay = useCallback((id: string, updates: Partial<Overlay>) => {
    // Update locally immediately for smooth UI
    setOverlays(prev => prev.map(overlay => 
      overlay.id === id 
        ? { ...overlay, ...updates, updatedAt: new Date() }
        : overlay
    ));

    // Clear existing timer for this overlay
    if (updateTimerRef.current[id]) {
      clearTimeout(updateTimerRef.current[id]);
    }

    // Debounce API call for position/size updates (drag/resize)
    updateTimerRef.current[id] = setTimeout(async () => {
      try {
        await overlayApi.update(id, updates);
      } catch (err) {
        console.error('Failed to update overlay:', err);
        // Could revert the local change here if needed
      }
    }, 300);
  }, []);

  const deleteOverlay = useCallback(async (id: string) => {
    try {
      await overlayApi.delete(id);
      setOverlays(prev => prev.filter(overlay => overlay.id !== id));
      if (selectedOverlayId === id) {
        setSelectedOverlayId(null);
      }
    } catch (err) {
      console.error('Failed to delete overlay:', err);
      setError('Failed to delete overlay');
    }
  }, [selectedOverlayId]);

  const selectOverlay = useCallback((id: string | null) => {
    setSelectedOverlayId(id);
  }, []);

  const importOverlays = useCallback(async (importedOverlays: Overlay[]) => {
    try {
      if (!streamUrl) {
        throw new Error('No stream URL available');
      }

      // Delete all existing overlays for this stream
      await Promise.all(overlays.map(o => overlayApi.delete(o.id)));
      
      // Create all imported overlays for this stream
      const newOverlays: Overlay[] = [];
      for (const overlay of importedOverlays) {
        const { id, createdAt, updatedAt, ...overlayData } = overlay;
        const created = await overlayApi.create({
          ...overlayData,
          stream_url: streamUrl,
        });
        newOverlays.push(created);
      }
      
      setOverlays(newOverlays);
      setSelectedOverlayId(null);
    } catch (err) {
      console.error('Failed to import overlays:', err);
      setError('Failed to import overlays');
      throw err;
    }
  }, [overlays, streamUrl]);

  const selectedOverlay = overlays.find(o => o.id === selectedOverlayId) || null;

  return {
    overlays,
    selectedOverlay,
    selectedOverlayId,
    isLoading,
    error,
    createOverlay,
    updateOverlay,
    deleteOverlay,
    selectOverlay,
    importOverlays,
  };
};
