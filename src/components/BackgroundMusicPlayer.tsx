import { Music, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import {
  TRAVEL_MOOD_PRESETS,
  TravelSoundtrackEngine,
  type TravelMoodId,
} from '../utils/travelSoundtrack';

export function BackgroundMusicPlayer() {
  const engineRef = useRef<TravelSoundtrackEngine | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const userPausedRef = useRef(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [mood, setMood] = useState<TravelMoodId>('safar-acoustic');
  const [volume, setVolume] = useState(60);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const engine = new TravelSoundtrackEngine();
    engine.setMood('safar-acoustic');
    engine.setVolume(0.6);
    engineRef.current = engine;

    let disposed = false;

    const cleanupUnlockListeners = () => {
      window.removeEventListener('pointerdown', handleFirstInteraction, true);
      window.removeEventListener('keydown', handleFirstInteraction, true);
      window.removeEventListener('touchstart', handleFirstInteraction, true);
      window.removeEventListener('touchend', handleFirstInteraction, true);
      window.removeEventListener('wheel', handleFirstInteraction, true);
      window.removeEventListener('scroll', handleFirstInteraction, true);
    };

    const tryAutoStart = async () => {
      if (disposed || userPausedRef.current) return;
      const started = await engine.start();
      if (disposed) return;
      if (started) {
        setIsPlaying(true);
        cleanupUnlockListeners();
      }
    };

    const handleFirstInteraction = (e: Event) => {
      if (
        containerRef.current &&
        e.target instanceof Node &&
        containerRef.current.contains(e.target)
      ) {
        return;
      }
      void tryAutoStart();
    };

    window.addEventListener('pointerdown', handleFirstInteraction, true);
    window.addEventListener('keydown', handleFirstInteraction, true);
    window.addEventListener('touchstart', handleFirstInteraction, true);
    window.addEventListener('touchend', handleFirstInteraction, true);
    window.addEventListener('wheel', handleFirstInteraction, {
      capture: true,
      passive: true,
    });
    window.addEventListener('scroll', handleFirstInteraction, {
      capture: true,
      passive: true,
    });

    void tryAutoStart();

    return () => {
      disposed = true;
      cleanupUnlockListeners();
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  async function togglePlay() {
    const engine = engineRef.current;
    if (!engine) return;
    if (isPlaying) {
      userPausedRef.current = true;
      engine.stop();
      setIsPlaying(false);
    } else {
      userPausedRef.current = false;
      const started = await engine.start();
      setIsPlaying(started);
    }
  }

  async function handleSelectMood(nextMood: TravelMoodId) {
    setMood(nextMood);
    const engine = engineRef.current;
    if (!engine) return;
    engine.setMood(nextMood);
    if (!isPlaying) {
      userPausedRef.current = false;
      const started = await engine.start();
      setIsPlaying(started);
    }
  }

  function handleVolumeChange(nextVal: number) {
    setVolume(nextVal);
    engineRef.current?.setVolume(nextVal / 100);
  }

  const activePreset =
    TRAVEL_MOOD_PRESETS.find((m) => m.id === mood) ?? TRAVEL_MOOD_PRESETS[0];

  return (
    <div ref={containerRef} className="relative flex items-center gap-1.5">
      <button
        type="button"
        onClick={() => void togglePlay()}
        aria-label={isPlaying ? 'Pause travel soundtrack' : 'Play travel soundtrack'}
        className={`inline-flex items-center gap-2 px-3 py-2 text-xs sm:text-[13px] font-semibold rounded-lg border transition-[background-color,border-color,color,transform] duration-150 min-h-[38px] whitespace-nowrap cursor-pointer active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF385C] ${
          isPlaying
            ? 'bg-[#FF385C]/10 border-[#FF385C]/30 text-[#D70466]'
            : 'bg-white border-black/[0.1] text-[#222222] hover:bg-[#F7F7F7]'
        }`}
      >
        {isPlaying ? (
          <Pause className="w-3.5 h-3.5 shrink-0 fill-current" aria-hidden="true" />
        ) : (
          <Play className="w-3.5 h-3.5 shrink-0 fill-current" aria-hidden="true" />
        )}
        <span className="hidden sm:inline">
          {isPlaying ? activePreset.label : 'Travel Vibe'}
        </span>
      </button>

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label="Soundtrack mood & volume settings"
        className="inline-flex items-center justify-center w-[38px] h-[38px] rounded-lg border border-black/[0.1] bg-white hover:bg-[#F7F7F7] text-[#484848] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF385C]"
      >
        <Music className="w-4 h-4" aria-hidden="true" />
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Background travel soundtrack controls"
          className="absolute right-0 top-[calc(100%+8px)] w-72 bg-white rounded-xl border border-black/[0.08] shadow-[0_12px_36px_rgba(0,0,0,0.12)] p-3.5 z-50"
        >
          <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-black/[0.06]">
            <div>
              <p className="text-xs font-semibold text-[#181818]">
                Travel Instrumental
              </p>
              <p className="text-[11px] text-[#717171]">
                Bansuri flute & acoustic strings
              </p>
            </div>
            <button
              type="button"
              onClick={() => void togglePlay()}
              className="px-2.5 py-1.5 rounded-lg text-[11.5px] font-semibold bg-[#181818] text-white hover:bg-black cursor-pointer"
            >
              {isPlaying ? 'Pause' : 'Play'}
            </button>
          </div>

          <div className="mt-2.5 space-y-1.5">
            {TRAVEL_MOOD_PRESETS.map((preset) => {
              const selected = preset.id === mood;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => void handleSelectMood(preset.id)}
                  className={`w-full text-left px-2.5 py-2 rounded-lg border transition-colors cursor-pointer ${
                    selected
                      ? 'bg-[#FF385C]/8 border-[#FF385C]/30'
                      : 'bg-white border-transparent hover:bg-[#F7F7F7]'
                  }`}
                >
                  <p
                    className={`text-xs font-semibold ${
                      selected ? 'text-[#D70466]' : 'text-[#222222]'
                    }`}
                  >
                    {preset.label}
                  </p>
                  <p className="text-[11px] text-[#717171]">{preset.subtitle}</p>
                </button>
              );
            })}
          </div>

          <div className="mt-3 pt-2.5 border-t border-black/[0.06] flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => handleVolumeChange(volume === 0 ? 60 : 0)}
              aria-label={volume === 0 ? 'Unmute audio' : 'Mute audio'}
              className="text-[#484848] hover:text-[#181818] cursor-pointer"
            >
              {volume === 0 ? (
                <VolumeX className="w-4 h-4" />
              ) : (
                <Volume2 className="w-4 h-4" />
              )}
            </button>
            <input
              type="range"
              min={0}
              max={100}
              value={volume}
              aria-label="Soundtrack volume"
              onChange={(e) => handleVolumeChange(Number(e.target.value))}
              className="flex-1 accent-[#FF385C] cursor-pointer h-1.5"
            />
            <span className="text-[11px] tabular-nums text-[#717171] w-8 text-right">
              {volume}%
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
