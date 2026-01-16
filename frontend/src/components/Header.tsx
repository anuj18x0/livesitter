import { Tv, Settings, Github } from 'lucide-react';
import { Button } from '../components/ui/button';

export const Header = () => {
  return (
    <header className="flex items-center justify-between px-3 sm:px-4 md:px-6 py-3 md:py-4 border-b border-border glass">
      <div className="flex items-center gap-2 sm:gap-3">
        <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg gradient-primary flex items-center justify-center glow-primary">
          <Tv className="w-4 h-4 sm:w-5 sm:h-5 text-primary-foreground" />
        </div>
        <div>
          <h1 className="font-bold text-sm sm:text-base md:text-lg text-foreground tracking-tight">StreamOverlay</h1>
          <p className="text-xs text-muted-foreground hidden sm:block">RTSP Livestream Manager</p>
        </div>
      </div>

      <div className="flex items-center gap-1 sm:gap-2">
        <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground w-8 h-8 sm:w-10 sm:h-10">
          <Settings className="w-4 h-4 sm:w-5 sm:h-5" />
        </Button>
        <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground w-8 h-8 sm:w-10 sm:h-10">
          <Github className="w-4 h-4 sm:w-5 sm:h-5" />
        </Button>
      </div>
    </header>
  );
};
