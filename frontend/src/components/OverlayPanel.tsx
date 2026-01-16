import { useState } from 'react';
import { Plus, Type, Image, Trash2, Edit2, Move, Maximize, Sparkles } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Slider } from './ui/slider';
import { type Overlay, type OverlayType } from '../types/overlay';
import { PresetsModal } from './PresetsModal';
import { type OverlayPreset } from '../types/presets';
import { cn } from '../lib/utils';

interface OverlayPanelProps {
  overlays: Overlay[];
  selectedOverlay: Overlay | null;
  onCreateOverlay: (type: OverlayType, content: string) => void;
  onUpdateOverlay: (id: string, updates: Partial<Overlay>) => void;
  onDeleteOverlay: (id: string) => void;
  onSelectOverlay: (id: string | null) => void;
}

export const OverlayPanel = ({
  overlays,
  selectedOverlay,
  onCreateOverlay,
  onUpdateOverlay,
  onDeleteOverlay,
  onSelectOverlay,
}: OverlayPanelProps) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [showPresets, setShowPresets] = useState(false);
  const [newOverlayType, setNewOverlayType] = useState<OverlayType>('text');
  const [newContent, setNewContent] = useState('');

  const handleApplyPreset = (preset: OverlayPreset) => {
    onCreateOverlay(preset.type, preset.content);
    // Update the created overlay with preset styles
    setTimeout(() => {
      const newestOverlay = overlays[overlays.length - 1];
      if (newestOverlay) {
        onUpdateOverlay(newestOverlay.id, {
          position: preset.position,
          size: preset.size,
          style: preset.style,
        });
      }
    }, 100);
  };

  const handleAddOverlay = () => {
    if (newContent.trim()) {
      onCreateOverlay(newOverlayType, newContent);
      setNewContent('');
      setShowAddForm(false);
    }
  };

  return (
    <div className="h-auto min-h-[500px] flex flex-col glass-strong rounded-lg">
      {/* Header */}
      <div className="p-4 border-b border-border">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold text-foreground">Overlays</h2>
          <span className="text-xs text-muted-foreground px-2 py-1 bg-secondary rounded-full">
            {overlays.length} items
          </span>
        </div>
        
        {!showAddForm ? (
          <div className="space-y-2">
            <Button 
              onClick={() => setShowAddForm(true)}
              className="w-full gradient-primary text-primary-foreground hover:opacity-90"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Overlay
            </Button>
            <Button 
              onClick={() => setShowPresets(true)}
              variant="secondary"
              className="w-full"
            >
              <Sparkles className="w-4 h-4 mr-2" />
              Choose Preset
            </Button>
          </div>
        ) : (
          <div className="space-y-3 animate-slide-up">
            {/* Type Selection */}
            <div className="flex gap-2">
              <Button
                variant={newOverlayType === 'text' ? 'default' : 'secondary'}
                size="sm"
                onClick={() => setNewOverlayType('text')}
                className="flex-1"
              >
                <Type className="w-4 h-4 mr-2" />
                Text
              </Button>
              <Button
                variant={newOverlayType === 'image' ? 'default' : 'secondary'}
                size="sm"
                onClick={() => setNewOverlayType('image')}
                className="flex-1"
              >
                <Image className="w-4 h-4 mr-2" />
                Image
              </Button>
            </div>

            {/* Content Input */}
            {newOverlayType === 'text' ? (
              <Input
                placeholder="Enter text..."
                value={newContent}
                onChange={(e) => setNewContent(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAddOverlay()}
              />
            ) : (
              <div className="space-y-2">
                <Input
                  placeholder="Enter image URL..."
                  value={newContent}
                  onChange={(e) => setNewContent(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAddOverlay()}
                />
                <div className="text-xs text-center text-muted-foreground">or</div>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  className="w-full"
                  onClick={() => {
                    const input = document.createElement('input');
                    input.type = 'file';
                    input.accept = 'image/*';
                    input.onchange = (e) => {
                      const file = (e.target as HTMLInputElement).files?.[0];
                      if (file) {
                        const reader = new FileReader();
                        reader.onload = (event) => {
                          setNewContent(event.target?.result as string);
                        };
                        reader.readAsDataURL(file);
                      }
                    };
                    input.click();
                  }}
                >
                  Upload Local Image
                </Button>
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-2">
              <Button size="sm" onClick={handleAddOverlay} className="flex-1">
                Add
              </Button>
              <Button size="sm" variant="ghost" onClick={() => {
                setShowAddForm(false);
                setNewContent('');
              }}>
                Cancel
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Overlay List */}
      <div className="flex-1x p-2 space-y-2">
        {overlays.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-secondary flex items-center justify-center">
              <Type className="w-6 h-6" />
            </div>
            <p className="text-sm">No overlays yet</p>
            <p className="text-xs mt-1">Add text or images to display</p>
          </div>
        ) : (
          overlays.map((overlay) => (
            <div
              key={overlay.id}
              onClick={() => onSelectOverlay(overlay.id)}
              className={cn(
                "p-3 rounded-lg cursor-pointer transition-all duration-150 border",
                selectedOverlay?.id === overlay.id
                  ? "bg-primary/10 border-primary/50"
                  : "bg-secondary/50 border-transparent hover:bg-secondary hover:border-border"
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0 flex-1">
                  <div className={cn(
                    "w-8 h-8 rounded flex items-center justify-center shrink-0",
                    overlay.type === 'text' ? "bg-primary/20" : "bg-accent/20"
                  )}>
                    {overlay.type === 'text' ? (
                      <Type className="w-4 h-4 text-primary" />
                    ) : (
                      <Image className="w-4 h-4 text-accent" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium truncate text-foreground">
                      {overlay.type === 'text' ? overlay.content : 'Image Overlay'}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {Math.round(overlay.position.x)}, {Math.round(overlay.position.y)}
                    </p>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 shrink-0 text-destructive hover:text-destructive hover:bg-destructive/10"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteOverlay(overlay.id);
                  }}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Selected Overlay Properties */}
      {selectedOverlay && (
        <div className="p-4 border-t border-border space-y-3 animate-slide-up">
          <h3 className="text-sm font-medium text-foreground flex items-center gap-2">
            <Edit2 className="w-4 h-4" />
            Properties
          </h3>

          {selectedOverlay.type === 'text' && (
            <>
              {/* Text Content */}
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Content</Label>
                <Input
                  value={selectedOverlay.content}
                  onChange={(e) => onUpdateOverlay(selectedOverlay.id, { content: e.target.value })}
                />
              </div>

              {/* Font Size */}
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground flex items-center justify-between">
                  Font Size
                  <span className="text-foreground">{selectedOverlay.style?.fontSize || 24}px</span>
                </Label>
                <Slider
                  value={[selectedOverlay.style?.fontSize || 24]}
                  onValueChange={([value]) => onUpdateOverlay(selectedOverlay.id, {
                    style: { ...selectedOverlay.style, fontSize: value }
                  })}
                  min={12}
                  max={72}
                  step={1}
                />
              </div>

              {/* Text Color */}
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Text Color</Label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={selectedOverlay.style?.color || '#ffffff'}
                    onChange={(e) => onUpdateOverlay(selectedOverlay.id, {
                      style: { ...selectedOverlay.style, color: e.target.value }
                    })}
                    className="h-10 w-full rounded border border-border cursor-pointer"
                  />
                  <span className="text-xs font-mono text-muted-foreground w-20">
                    {selectedOverlay.style?.color || '#ffffff'}
                  </span>
                </div>
              </div>

              {/* Background Color */}
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Background Color</Label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={selectedOverlay.style?.backgroundColor?.replace(/rgba?\((.+)\)/, (_, rgb) => {
                      const [r, g, b] = rgb.split(',').map((v: string) => parseInt(v.trim()));
                      return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
                    }) || '#000000'}
                    onChange={(e) => {
                      const hex = e.target.value;
                      const r = parseInt(hex.slice(1, 3), 16);
                      const g = parseInt(hex.slice(3, 5), 16);
                      const b = parseInt(hex.slice(5, 7), 16);
                      const currentBgColor = selectedOverlay.style?.backgroundColor || 'rgba(0, 0, 0, 0.5)';
                      const alpha = currentBgColor.match(/[\d.]+(?=\))/)?.[0] || '0.5';
                      onUpdateOverlay(selectedOverlay.id, {
                        style: { ...selectedOverlay.style, backgroundColor: `rgba(${r}, ${g}, ${b}, ${alpha})` }
                      });
                    }}
                    className="h-10 w-full rounded border border-border cursor-pointer"
                  />
                </div>
              </div>

              {/* Background Opacity */}
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground flex items-center justify-between">
                  Background Opacity
                  <span className="text-foreground">
                    {Math.round((parseFloat((selectedOverlay.style?.backgroundColor || 'rgba(0, 0, 0, 0.5)').match(/[\d.]+(?=\))/)?.[0] || '0.5')) * 100)}%
                  </span>
                </Label>
                <Slider
                  value={[parseFloat((selectedOverlay.style?.backgroundColor || 'rgba(0, 0, 0, 0.5)').match(/[\d.]+(?=\))/)?.[0] || '0.5') * 100]}
                  onValueChange={([value]) => {
                    const currentBgColor = selectedOverlay.style?.backgroundColor || 'rgba(0, 0, 0, 0.5)';
                    const rgb = currentBgColor.match(/\d+/g) || ['0', '0', '0'];
                    onUpdateOverlay(selectedOverlay.id, {
                      style: { ...selectedOverlay.style, backgroundColor: `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${value / 100})` }
                    });
                  }}
                  min={0}
                  max={100}
                  step={5}
                />
              </div>
            </>
          )}

          {/* Opacity */}
          <div className="space-y-2">
            <Label className="text-xs text-muted-foreground flex items-center justify-between">
              Opacity
              <span className="text-foreground">{Math.round((selectedOverlay.style?.opacity ?? 1) * 100)}%</span>
            </Label>
            <Slider
              value={[(selectedOverlay.style?.opacity ?? 1) * 100]}
              onValueChange={([value]) => onUpdateOverlay(selectedOverlay.id, {
                style: { ...selectedOverlay.style, opacity: value / 100 }
              })}
              min={10}
              max={100}
              step={5}
            />
          </div>

          {/* Position Info */}
          <div className="grid grid-cols-2 gap-2">
            <div className="p-2 bg-secondary rounded text-center">
              <Move className="w-3 h-3 mx-auto mb-1 text-muted-foreground" />
              <p className="text-xs font-mono text-foreground">
                {Math.round(selectedOverlay.position.x)}, {Math.round(selectedOverlay.position.y)}
              </p>
            </div>
            <div className="p-2 bg-secondary rounded text-center">
              <Maximize className="w-3 h-3 mx-auto mb-1 text-muted-foreground" />
              <p className="text-xs font-mono text-foreground">
                {Math.round(selectedOverlay.size.width)} × {Math.round(selectedOverlay.size.height)}
              </p>
            </div>
          </div>
        </div>
      )}
      
      <PresetsModal 
        isOpen={showPresets}
        onClose={() => setShowPresets(false)}
        onApplyPreset={handleApplyPreset}
      />
    </div>
  );
};