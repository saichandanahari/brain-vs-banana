import { useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { sound } from '../utils/sound.ts';

export function SoundToggle() {
  const [muted, setMuted] = useState(sound.isMuted);

  const toggleSound = () => {
    sound.isMuted = !sound.isMuted;
    setMuted(sound.isMuted);
    if (!sound.isMuted) {
      sound.playPop();
    }
  };

  return (
    <button
      id="sound-toggle-btn"
      onClick={toggleSound}
      aria-label={muted ? 'Unmute sounds' : 'Mute sounds'}
      className="absolute top-4 right-4 z-50 p-2.5 rounded-full bg-amber-100/80 hover:bg-amber-200 border-2 border-amber-300 text-amber-900 transition-all shadow-sm flex items-center justify-center hover:scale-105 active:scale-95"
      title={muted ? 'Unmute Cartoon Sounds' : 'Mute Cartoon Sounds'}
    >
      {muted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5 text-amber-700" />}
    </button>
  );
}
