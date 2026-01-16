import { useState, useRef, useCallback, useEffect } from 'react';
import type { Overlay } from "../types/overlay";
import { cn } from '../lib/utils';

interface DraggableOverlayProps {
  overlay: Overlay;
  isSelected: boolean;
  onSelect: () => void;
  onUpdate: (updates: Partial<Overlay>) => void;
  containerRef: React.RefObject<HTMLDivElement>;
}

export const DraggableOverlay = ({
  overlay,
  isSelected,
  onSelect,
  onUpdate,
  containerRef,
}: DraggableOverlayProps) => {
  const overlayRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [resizeStart, setResizeStart] = useState({ width: 0, height: 0, x: 0, y: 0 });

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    onSelect();
    setIsDragging(true);
    setDragStart({
      x: e.clientX - overlay.position.x,
      y: e.clientY - overlay.position.y,
    });
  }, [overlay.position, onSelect]);

  const handleResizeMouseDown = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    setIsResizing(true);
    setResizeStart({
      width: overlay.size.width,
      height: overlay.size.height,
      x: e.clientX,
      y: e.clientY,
    });
  }, [overlay.size]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (isDragging && containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        const x = Math.max(0, Math.min(e.clientX - dragStart.x, rect.width - overlay.size.width));
        const y = Math.max(0, Math.min(e.clientY - dragStart.y, rect.height - overlay.size.height));
        onUpdate({ position: { x, y } });
      }

      if (isResizing) {
        const deltaX = e.clientX - resizeStart.x;
        const deltaY = e.clientY - resizeStart.y;
        const newWidth = Math.max(50, resizeStart.width + deltaX);
        const newHeight = Math.max(30, resizeStart.height + deltaY);
        onUpdate({ size: { width: newWidth, height: newHeight } });
      }
    };

    const handleMouseUp = () => {
      setIsDragging(false);
      setIsResizing(false);
    };

    if (isDragging || isResizing) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, isResizing, dragStart, resizeStart, containerRef, overlay.size, onUpdate]);

  return (
    <div
      ref={overlayRef}
      className={cn(
        "absolute cursor-move select-none transition-shadow duration-150",
        isSelected && "ring-2 ring-primary ring-offset-2 ring-offset-transparent",
        (isDragging || isResizing) && "z-50"
      )}
      style={{
        left: overlay.position.x,
        top: overlay.position.y,
        width: overlay.size.width,
        height: overlay.size.height,
        opacity: overlay.style?.opacity ?? 1,
      }}
      onMouseDown={handleMouseDown}
    >
      {overlay.type === 'text' ? (
        <div
          className="w-full h-full flex items-center justify-center px-3 py-2 rounded overflow-hidden"
          style={{
            fontSize: overlay.style?.fontSize || 24,
            fontWeight: overlay.style?.fontWeight || 'bold',
            color: overlay.style?.color || '#ffffff',
            backgroundColor: overlay.style?.backgroundColor || 'rgba(0, 0, 0, 0.5)',
          }}
        >
          <span className="truncate">{overlay.content}</span>
        </div>
      ) : (
        <img
          src={overlay.content}
          alt="Overlay"
          className="w-full h-full object-contain rounded"
          draggable={false}
        />
      )}

      {/* Resize Handle */}
      {isSelected && (
        <div
          className="absolute bottom-0 right-0 w-4 h-4 bg-primary rounded-tl cursor-se-resize hover:bg-primary/80 transition-colors"
          onMouseDown={handleResizeMouseDown}
        />
      )}
    </div>
  );
};
