import { useState } from 'react';
import { Sparkles, Layers, Tag, Info, X } from 'lucide-react';
import { Button } from './ui/button';
import { defaultPresets, type OverlayPreset } from '../types/presets';
import { cn } from '../lib/utils';

interface PresetsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApplyPreset: (preset: OverlayPreset) => void;
}

const categoryIcons = {
  professional: Layers,
  branding: Tag,
  info: Info,
  custom: Sparkles,
};

export const PresetsModal = ({ isOpen, onClose, onApplyPreset }: PresetsModalProps) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  if (!isOpen) return null;

  const filteredPresets = selectedCategory === 'all' 
    ? defaultPresets 
    : defaultPresets.filter(p => p.category === selectedCategory);

  const categories = [
    { id: 'all', label: 'All', count: defaultPresets.length },
    { id: 'professional', label: 'Professional', count: defaultPresets.filter(p => p.category === 'professional').length },
    { id: 'branding', label: 'Branding', count: defaultPresets.filter(p => p.category === 'branding').length },
    { id: 'info', label: 'Info', count: defaultPresets.filter(p => p.category === 'info').length },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-card border border-border rounded-lg shadow-2xl w-full max-w-4xl max-h-[85vh] flex flex-col animate-slide-up">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg gradient-primary flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-foreground">Overlay Presets</h2>
              <p className="text-sm text-muted-foreground">Choose a professional template to get started</p>
            </div>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="w-5 h-5" />
          </Button>
        </div>

        {/* Category Filter */}
        <div className="flex gap-2 p-4 border-b border-border overflow-x-auto">
          {categories.map((cat) => (
            <Button
              key={cat.id}
              variant={selectedCategory === cat.id ? 'default' : 'secondary'}
              size="sm"
              onClick={() => setSelectedCategory(cat.id)}
              className="shrink-0"
            >
              {cat.label} ({cat.count})
            </Button>
          ))}
        </div>

        {/* Presets Grid */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredPresets.map((preset) => {
              const Icon = categoryIcons[preset.category];
              return (
                <div
                  key={preset.id}
                  className="glass rounded-lg p-4 hover:bg-secondary/50 transition-all cursor-pointer group border border-transparent hover:border-primary/50"
                  onClick={() => {
                    onApplyPreset(preset);
                    onClose();
                  }}
                >
                  {/* Preview */}
                  <div className="relative w-full aspect-video bg-gradient-to-br from-secondary to-background rounded-lg mb-3 overflow-hidden">
                    <div className="absolute inset-0 flex items-center justify-center p-4">
                      {preset.type === 'text' ? (
                        <div
                          className="rounded px-4 py-2 text-center"
                          style={{
                            fontSize: Math.min(preset.style?.fontSize || 24, 20),
                            fontWeight: preset.style?.fontWeight,
                            color: preset.style?.color,
                            backgroundColor: preset.style?.backgroundColor,
                          }}
                        >
                          {preset.content}
                        </div>
                      ) : (
                        <img 
                          src={preset.content} 
                          alt={preset.name}
                          className="max-w-full max-h-full object-contain"
                        />
                      )}
                    </div>
                  </div>

                  {/* Info */}
                  <div className="flex items-start gap-2 mb-2">
                    <Icon className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-sm text-foreground truncate">{preset.name}</h3>
                      <p className="text-xs text-muted-foreground line-clamp-2">{preset.description}</p>
                    </div>
                  </div>

                  {/* Type Badge */}
                  <div className="flex items-center justify-between">
                    <span className={cn(
                      "text-xs px-2 py-1 rounded-full",
                      preset.type === 'text' 
                        ? "bg-primary/20 text-primary" 
                        : "bg-accent/20 text-accent"
                    )}>
                      {preset.type}
                    </span>
                    <span className="text-xs text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity">
                      Click to apply →
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
