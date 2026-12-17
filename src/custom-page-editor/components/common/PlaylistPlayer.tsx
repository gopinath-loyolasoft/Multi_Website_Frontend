import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Pause, Play, SkipBack, SkipForward, Music } from 'lucide-react';
import { formatDuration, getMediaUrl } from '../../utils/mediaHelpers';

export interface PlaylistTrack {
  id: string;
  url: string;
  title?: string;
  artist?: string;
  artworkUrl?: string;
  duration?: number;
  fileName?: string;
}

interface PlaylistPlayerProps {
  tracks: PlaylistTrack[];
  playOrder?: 'sequential' | 'shuffle';
  showImages?: boolean;
  showArtist?: boolean;
  showTrackNumbers?: boolean;
  showTrackLength?: boolean;
  waveformStyle?: 'bars' | 'line' | 'blocks';
  waveformColor?: string;
  waveformBg?: string;
}

const BAR_COUNT = 64;

const hashString = (str: string): number => {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
};

const buildBars = (seed: string): number[] => {
  const base = hashString(seed || 'playlist');
  return Array.from({ length: BAR_COUNT }, (_, i) => {
    const n = Math.sin((i + 1) * 12.9898 + base * 0.0001) * 43758.5453;
    const frac = n - Math.floor(n);
    return 0.22 + frac * 0.78;
  });
};

export const PlaylistPlayer: React.FC<PlaylistPlayerProps> = ({
  tracks,
  playOrder = 'sequential',
  showImages = true,
  showArtist = true,
  showTrackNumbers = true,
  showTrackLength = true,
  waveformStyle = 'bars',
  waveformColor = '#2563eb',
  waveformBg = '#e2e8f0',
}) => {
  const validTracks = useMemo(
    () => (Array.isArray(tracks) ? tracks.filter((t) => t && getMediaUrl(t.url)) : []),
    [tracks]
  );
  const [current, setCurrent] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [durations, setDurations] = useState<Record<string, number>>({});
  const [playRequested, setPlayRequested] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  const safeColor = waveformColor || '#2563eb';
  const safeBg = waveformBg || 'linear-gradient(90deg, #e2e8f0, #f8fafc)';

  useEffect(() => {
    setCurrent((c) => (c >= validTracks.length ? 0 : c));
  }, [validTracks.length]);

  const currentTrack = validTracks[current];

  useEffect(() => {
    const audio = audioRef.current;
    setProgress(0);
    setPlaying(false);
    setDuration(Number(currentTrack?.duration) || 0);
    if (!audio || !currentTrack) return;
    try {
      audio.load();
    } catch {
      // Ignore load errors
    }
  }, [current, currentTrack?.url, currentTrack?.duration]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !currentTrack?.url) return;
    if (playRequested) {
      setPlayRequested(false);
      audio
        .play()
        .then(() => setPlaying(true))
        .catch(() => setPlaying(false));
    }
  }, [playRequested, current, currentTrack?.url]);

  if (validTracks.length === 0 || !currentTrack) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-5 text-center text-xs text-slate-500">
        Add audio tracks to build the playlist.
      </div>
    );
  }

  const currentSrc = getMediaUrl(currentTrack.url);
  const bars = buildBars(currentTrack.id || currentSrc || currentTrack.title || 'track');

  const formatTrackTime = (track: PlaylistTrack): string => {
    const d = durations[track.id] || (currentTrack.id === track.id && duration) || Number(track.duration) || 0;
    return formatDuration(d) || '0:00';
  };

  const chooseNext = (): number => {
    if (validTracks.length <= 1) return current;
    if (playOrder === 'shuffle') {
      const options = validTracks.map((_, i) => i).filter((i) => i !== current);
      return options[Math.floor(Math.random() * options.length)] ?? 0;
    }
    return (current + 1) % validTracks.length;
  };

  const choosePrev = (): number => {
    if (validTracks.length <= 1) return current;
    if (playOrder === 'shuffle') {
      const options = validTracks.map((_, i) => i).filter((i) => i !== current);
      return options[Math.floor(Math.random() * options.length)] ?? 0;
    }
    return (current - 1 + validTracks.length) % validTracks.length;
  };

  const toggleTrack = (idx: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    if (idx === current) {
      if (playing) {
        audio.pause();
        setPlaying(false);
      } else {
        setPlayRequested(true);
      }
      return;
    }
    setCurrent(idx);
    setPlayRequested(true);
  };

  const seekToRatio = (ratio: number) => {
    const audio = audioRef.current;
    const safeRatio = Math.min(1, Math.max(0, ratio));
    const total = duration || Number(currentTrack.duration) || 0;
    if (audio && total > 0 && Number.isFinite(audio.duration)) {
      audio.currentTime = safeRatio * (audio.duration || total);
    }
    setProgress(safeRatio);
  };

  const seekBy = (seconds: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    const total = Number.isFinite(audio.duration) ? audio.duration : duration;
    if (!total) return;
    const next = Math.min(total, Math.max(0, audio.currentTime + seconds));
    audio.currentTime = next;
    setProgress(total > 0 ? next / total : 0);
  };

  const barWidthCls = waveformStyle === 'line' ? 'w-[2px]' : waveformStyle === 'blocks' ? 'w-2' : 'w-1';
  const barHeightScale = waveformStyle === 'line' ? 0.35 : 1;

  return (
    <div className="cpe-playlist rounded-xl border border-slate-200 bg-white overflow-hidden text-sm">
      <audio
        ref={audioRef}
        src={currentSrc || undefined}
        preload="metadata"
        onTimeUpdate={(e) => {
          const audio = e.currentTarget;
          if (audio.duration && Number.isFinite(audio.duration)) {
            setProgress(audio.currentTime / audio.duration);
          }
        }}
        onLoadedMetadata={(e) => {
          const audio = e.currentTarget;
          if (audio.duration && Number.isFinite(audio.duration)) {
            setDuration(audio.duration);
            setDurations((prev) => ({ ...prev, [currentTrack.id]: audio.duration }));
          }
        }}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => {
          const next = chooseNext();
          if (next === current) {
            setPlaying(false);
            setProgress(0);
          } else {
            setCurrent(next);
            setPlayRequested(true);
          }
        }}
        className="hidden"
      />

      <div
        className="p-3 cpe-sm:p-4 flex flex-col cpe-sm:flex-row gap-3 cpe-sm:items-center"
        style={{ background: safeBg }}
      >
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              setCurrent(choosePrev());
              setPlayRequested(true);
            }}
            title="Previous track"
            aria-label="Previous track"
            className="p-1.5 rounded-full bg-white/80 hover:bg-white text-slate-700 border border-slate-200"
          >
            <SkipBack className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              const audio = audioRef.current;
              if (!audio) return;
              if (playing) {
                audio.pause();
                setPlaying(false);
              } else {
                setPlayRequested(true);
              }
            }}
            aria-label={playing ? 'Pause' : 'Play'}
            className="w-11 h-11 rounded-full flex items-center justify-center text-white shadow-sm overflow-hidden"
            style={{ background: safeColor }}
          >
            {currentTrack.artworkUrl ? (
              <img
                src={getMediaUrl(currentTrack.artworkUrl)}
                alt=""
                className="w-full h-full object-cover opacity-85"
              />
            ) : playing ? (
              <Pause className="w-5 h-5" />
            ) : (
              <Play className="w-5 h-5" />
            )}
          </button>
          <button
            type="button"
            onClick={() => {
              setCurrent(chooseNext());
              setPlayRequested(true);
            }}
            title="Next track"
            aria-label="Next track"
            className="p-1.5 rounded-full bg-white/80 hover:bg-white text-slate-700 border border-slate-200"
          >
            <SkipForward className="w-4 h-4" />
          </button>
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2 mb-1">
            <div className="min-w-0">
              <div className="font-bold text-xs truncate text-slate-900">
                {currentTrack.title || 'Untitled Track'}
              </div>
              {showArtist && currentTrack.artist && (
                <div className="text-[11px] text-slate-600 truncate">{currentTrack.artist}</div>
              )}
            </div>
            {showTrackLength && (
              <div className="text-[10px] font-mono text-slate-600 shrink-0">
                {formatDuration(progress * (duration || 0)) || '0:00'} / {formatDuration(duration) || '0:00'}
              </div>
            )}
          </div>
          <div
            role="slider"
            tabIndex={0}
            aria-label="Seek in waveform"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progress * 100)}
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              if (rect.width > 0) seekToRatio((e.clientX - rect.left) / rect.width);
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowRight') {
                e.preventDefault();
                seekBy(5);
              } else if (e.key === 'ArrowLeft') {
                e.preventDefault();
                seekBy(-5);
              }
            }}
            className="h-12 rounded-lg px-1.5 flex items-center gap-[2px] cursor-pointer outline-none focus:ring-2 focus:ring-blue-400"
          >
            {bars.map((h, i) => {
              const played = i / bars.length <= progress;
              return (
                <span
                  key={i}
                  className={`${barWidthCls} rounded-sm shrink-0`}
                  style={{
                    height: `${Math.max(8, h * 100 * barHeightScale)}%`,
                    background: played ? safeColor : 'rgba(148, 163, 184, 0.55)',
                    flex: waveformStyle === 'line' ? '1 1 0' : undefined,
                  }}
                />
              );
            })}
          </div>
        </div>
      </div>

      <ul className="divide-y divide-slate-100 bg-white">
        {validTracks.map((track, idx) => {
          const active = idx === current;
          const thumb = showImages && track.artworkUrl ? getMediaUrl(track.artworkUrl) : '';
          return (
            <li key={track.id || `${track.url}-${idx}`}>
              <button
                type="button"
                onClick={() => toggleTrack(idx)}
                aria-label={`${active && playing ? 'Pause' : 'Play'} ${track.title || `Track ${idx + 1}`}`}
                className={`w-full px-3 py-2 flex items-center gap-2.5 text-left transition ${
                  active ? 'bg-blue-50/70' : 'hover:bg-slate-50'
                }`}
              >
                {showImages && (
                  <span className="w-8 h-8 rounded-md overflow-hidden bg-slate-100 flex items-center justify-center shrink-0">
                    {thumb ? (
                      <img src={thumb} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <Music className="w-4 h-4 text-slate-400" />
                    )}
                  </span>
                )}
                {showTrackNumbers && (
                  <span className="w-5 text-center text-[11px] font-mono text-slate-500 shrink-0">
                    {idx + 1}
                  </span>
                )}
                <span className="min-w-0 flex-1">
                  <span className="block text-xs font-semibold text-slate-800 truncate">
                    {track.title || `Track ${idx + 1}`}
                  </span>
                  {showArtist && track.artist && (
                    <span className="block text-[10px] text-slate-500 truncate">{track.artist}</span>
                  )}
                </span>
                {showTrackLength && (
                  <span className="text-[10px] font-mono text-slate-500 shrink-0">
                    {formatTrackTime(track)}
                  </span>
                )}
                <span className="text-[10px] font-bold text-blue-600 shrink-0">
                  {active && playing ? 'Pause' : 'Play'}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
};
