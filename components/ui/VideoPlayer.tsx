'use client';

import React, { useRef, useState, useEffect, useCallback, useId } from 'react';
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Volume1,
  Maximize,
  Minimize,
  RotateCcw,
  RotateCw,
  ShieldCheck,
  Settings,
  Check,
} from 'lucide-react';

export interface VideoPlayerProps {
  src: string;
  poster?: string;
  title?: string;
  autoPlay?: boolean;
  className?: string;
  onEnded?: () => void;
  playerId?: string;
  paused?: boolean;
  initialTime?: number;
  syncTime?: number;
  onTimeUpdate?: (currentTime: number) => void;
  onPlayStateChange?: (isPlaying: boolean) => void;
}

export const VideoPlayer: React.FC<VideoPlayerProps> = ({
  src,
  poster,
  title,
  autoPlay = false,
  className = '',
  onEnded,
  playerId,
  paused = false,
  initialTime,
  syncTime,
  onTimeUpdate: onTimeUpdateProp,
  onPlayStateChange,
}) => {
  const generatedId = useId();
  const actualPlayerId = playerId || generatedId;

  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const controlsTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const initialTimeAppliedRef = useRef(false);
  const lastSyncRef = useRef<number | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [isSpeedMenuOpen, setIsSpeedMenuOpen] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [hoverTime, setHoverTime] = useState<number | null>(null);
  const [hoverPosition, setHoverPosition] = useState<number>(0);

  // Format seconds to mm:ss
  const formatTime = (timeInSeconds: number) => {
    if (isNaN(timeInSeconds) || timeInSeconds < 0) return '00:00';
    const minutes = Math.floor(timeInSeconds / 60);
    const seconds = Math.floor(timeInSeconds % 60);
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  // Play / Pause
  const togglePlay = useCallback(() => {
    if (!videoRef.current) return;
    if (videoRef.current.preload === 'none') {
      videoRef.current.preload = 'auto';
    }
    if (videoRef.current.paused || videoRef.current.ended) {
      videoRef.current.play().catch(() => {});
    } else {
      videoRef.current.pause();
    }
  }, []);

  // Seek
  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const targetTime = parseFloat(e.target.value);
    if (videoRef.current) {
      videoRef.current.currentTime = targetTime;
      setCurrentTime(targetTime);
    }
  };

  // Skip +/- seconds
  const skip = (seconds: number) => {
    if (videoRef.current) {
      videoRef.current.currentTime = Math.min(
        Math.max(videoRef.current.currentTime + seconds, 0),
        duration
      );
    }
  };

  // Volume
  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setVolume(val);
    if (videoRef.current) {
      videoRef.current.volume = val;
      videoRef.current.muted = val === 0;
      setIsMuted(val === 0);
    }
  };

  const toggleMute = () => {
    if (!videoRef.current) return;
    const nextMuted = !isMuted;
    videoRef.current.muted = nextMuted;
    setIsMuted(nextMuted);
    if (!nextMuted && volume === 0) {
      setVolume(0.5);
      videoRef.current.volume = 0.5;
    }
  };

  // Playback rate
  const handleSpeedChange = (speed: number) => {
    if (videoRef.current) {
      videoRef.current.playbackRate = speed;
      setPlaybackRate(speed);
      setIsSpeedMenuOpen(false);
    }
  };

  // Fullscreen
  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  };

  // Fullscreen change listener
  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, []);

  // Auto hide controls
  const handleMouseMove = () => {
    setShowControls(true);
    if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
    if (isPlaying) {
      controlsTimeoutRef.current = setTimeout(() => {
        if (!isSpeedMenuOpen) setShowControls(false);
      }, 2500);
    }
  };

  // Timeline hover scrub preview
  const handleTimelineMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const pos = (e.clientX - rect.left) / rect.width;
    const clampedPos = Math.max(0, Math.min(1, pos));
    setHoverPosition(clampedPos * 100);
    setHoverTime(clampedPos * duration);
  };

  const handleTimelineMouseLeave = () => {
    setHoverTime(null);
  };

  // Synchronize external paused state (e.g. when opening Cinema modal)
  useEffect(() => {
    if (paused && videoRef.current && !videoRef.current.paused) {
      videoRef.current.pause();
      setIsPlaying(false);
    }
  }, [paused]);

  // Synchronize playback position from external source (e.g. returning from cinema view)
  useEffect(() => {
    const video = videoRef.current;
    if (!video || syncTime === undefined) return;
    if (lastSyncRef.current === syncTime) return;
    lastSyncRef.current = syncTime;

    if (Math.abs(video.currentTime - syncTime) > 0.4) {
      try {
        video.currentTime = syncTime;
        setCurrentTime(syncTime);
      } catch {
        // ignore seek error
      }
    }
  }, [syncTime]);

  // Global single-player enforcement: when any player plays, pause this player if different ID
  useEffect(() => {
    const handleOtherPlay = (e: Event) => {
      const customEvent = e as CustomEvent<{ playerId: string }>;
      if (customEvent.detail && customEvent.detail.playerId !== actualPlayerId) {
        if (videoRef.current && !videoRef.current.paused) {
          videoRef.current.pause();
          setIsPlaying(false);
        }
      }
    };

    window.addEventListener('ais:video-play', handleOtherPlay);
    return () => window.removeEventListener('ais:video-play', handleOtherPlay);
  }, [actualPlayerId]);

  // Handle cached / ready video on initial render
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (video.readyState >= 1) {
      setDuration(video.duration);
      if (initialTime !== undefined && initialTime > 0 && !initialTimeAppliedRef.current) {
        initialTimeAppliedRef.current = true;
        try {
          video.currentTime = initialTime;
          setCurrentTime(initialTime);
        } catch {
          // ignore
        }
      }
      if (autoPlay && !paused && video.paused) {
        video.play().catch(() => {});
      }
    }
  }, [autoPlay, paused, initialTime]);

  // Video Event listeners
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const onPlay = () => {
      setIsPlaying(true);
      if (onPlayStateChange) onPlayStateChange(true);
      if (typeof window !== 'undefined') {
        window.dispatchEvent(
          new CustomEvent('ais:video-play', { detail: { playerId: actualPlayerId } })
        );
      }
    };

    const onPause = () => {
      setIsPlaying(false);
      if (onPlayStateChange) onPlayStateChange(false);
    };

    const onTimeUpdate = () => {
      setCurrentTime(video.currentTime);
      if (onTimeUpdateProp) {
        onTimeUpdateProp(video.currentTime);
      }
    };

    const onLoadedMetadata = () => {
      setDuration(video.duration);
      if (initialTime !== undefined && initialTime > 0 && !initialTimeAppliedRef.current) {
        initialTimeAppliedRef.current = true;
        try {
          video.currentTime = initialTime;
          setCurrentTime(initialTime);
        } catch {
          // ignore
        }
      }
      if (autoPlay && !paused) {
        video.play().catch(() => {});
      }
    };

    const onWaiting = () => setIsBuffering(true);
    const onPlaying = () => setIsBuffering(false);
    const onVideoEnded = () => {
      setIsPlaying(false);
      if (onEnded) onEnded();
    };

    video.addEventListener('play', onPlay);
    video.addEventListener('pause', onPause);
    video.addEventListener('timeupdate', onTimeUpdate);
    video.addEventListener('loadedmetadata', onLoadedMetadata);
    video.addEventListener('waiting', onWaiting);
    video.addEventListener('playing', onPlaying);
    video.addEventListener('ended', onVideoEnded);

    return () => {
      video.removeEventListener('play', onPlay);
      video.removeEventListener('pause', onPause);
      video.removeEventListener('timeupdate', onTimeUpdate);
      video.removeEventListener('loadedmetadata', onLoadedMetadata);
      video.removeEventListener('waiting', onWaiting);
      video.removeEventListener('playing', onPlaying);
      video.removeEventListener('ended', onVideoEnded);
    };
  }, [autoPlay, paused, initialTime, onEnded, onTimeUpdateProp, onPlayStateChange, actualPlayerId]);

  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => isPlaying && setShowControls(false)}
      className={`relative w-full aspect-video bg-[#0A111E] rounded-xl overflow-hidden select-none group shadow-lg border border-[var(--border)] ${className}`}
    >
      <video
        ref={videoRef}
        src={src}
        poster={poster}
        playsInline
        preload="none"
        onClick={togglePlay}
        className="w-full h-full object-contain cursor-pointer"
      />

      {/* Top Header Overlay */}
      <div
        className={`absolute top-0 left-0 right-0 p-4 bg-gradient-to-b from-black/80 via-black/40 to-transparent flex items-center justify-between transition-opacity duration-300 z-20 ${
          showControls || !isPlaying ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      >
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-bold bg-[#0070F2] text-white shadow-xs">
            <ShieldCheck className="w-3.5 h-3.5 text-cyan-300" />
            <span>Clean Core Verified Demo</span>
          </span>
          {title && (
            <span className="text-xs font-semibold text-white/90 drop-shadow-sm truncate max-w-[280px] sm:max-w-md hidden sm:inline-block">
              {title}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-white/10 text-white/80 border border-white/20">
            1080p · 60fps
          </span>
        </div>
      </div>

      {/* Center Big Play/Pause Button on Pause or Click */}
      {!isPlaying && (
        <div
          onClick={togglePlay}
          data-cursor="play"
          className="absolute inset-0 flex items-center justify-center bg-black/35 backdrop-blur-[2px] cursor-pointer z-10 transition-all hover:bg-black/45"
        >
          <button
            type="button"
            aria-label="Play demo video"
            className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-[#0070F2] text-white flex items-center justify-center shadow-2xl transition-transform transform hover:scale-110 active:scale-95 group/btn"
          >
            <Play className="w-8 h-8 sm:w-10 sm:h-10 ml-1 fill-white" />
          </button>
        </div>
      )}

      {/* Buffering Indicator */}
      {isBuffering && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-15 bg-black/20">
          <div className="w-10 h-10 border-4 border-cyan-400 border-t-transparent rounded-full animate-spin" />
        </div>
      )}

      {/* Bottom Controls Bar */}
      <div
        className={`absolute bottom-0 left-0 right-0 pt-8 pb-3 px-3 sm:px-5 bg-gradient-to-t from-black/95 via-black/70 to-transparent transition-opacity duration-300 z-20 ${
          showControls || !isPlaying ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      >
        {/* Timeline Scrub Bar */}
        <div
          className="relative w-full h-2 mb-3 bg-white/20 hover:h-3 rounded-full cursor-pointer transition-all flex items-center group/timeline"
          onMouseMove={handleTimelineMouseMove}
          onMouseLeave={handleTimelineMouseLeave}
        >
          {/* Progress fill */}
          <div
            className="h-full bg-gradient-to-r from-[#0070F2] to-[#00C8F8] rounded-full relative"
            style={{ width: `${progressPercent}%` }}
          >
            <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3.5 h-3.5 bg-white rounded-full shadow-md transform scale-0 group-hover/timeline:scale-100 transition-transform" />
          </div>

          {/* Hover timecode tooltip */}
          {hoverTime !== null && (
            <div
              className="absolute -top-7 -translate-x-1/2 px-2 py-0.5 rounded bg-black/90 text-[10px] font-mono text-white border border-white/20 shadow-md pointer-events-none"
              style={{ left: `${hoverPosition}%` }}
            >
              {formatTime(hoverTime)}
            </div>
          )}

          {/* Invisible interactive input */}
          <input
            type="range"
            min={0}
            max={duration || 100}
            step={0.1}
            value={currentTime}
            onChange={handleSeek}
            aria-label="Seek video"
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          />
        </div>

        {/* Action Controls Row */}
        <div className="flex items-center justify-between text-white text-xs sm:text-sm">
          {/* Left Controls: Play, Skip, Time */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={togglePlay}
              aria-label={isPlaying ? 'Pause' : 'Play'}
              className="p-1.5 rounded-lg hover:bg-white/15 text-white transition-colors"
            >
              {isPlaying ? <Pause className="w-4 h-4 sm:w-5 sm:h-5 fill-current" /> : <Play className="w-4 h-4 sm:w-5 sm:h-5 fill-current" />}
            </button>

            <button
              type="button"
              onClick={() => skip(-10)}
              title="Rewind 10 seconds"
              className="p-1.5 rounded-lg hover:bg-white/15 text-white/80 hover:text-white transition-colors hidden sm:block"
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => skip(10)}
              title="Fast forward 10 seconds"
              className="p-1.5 rounded-lg hover:bg-white/15 text-white/80 hover:text-white transition-colors hidden sm:block"
            >
              <RotateCw className="w-4 h-4" />
            </button>

            {/* Volume */}
            <div className="flex items-center gap-1.5 group/volume">
              <button
                type="button"
                onClick={toggleMute}
                aria-label={isMuted ? 'Unmute' : 'Mute'}
                className="p-1.5 rounded-lg hover:bg-white/15 text-white/80 hover:text-white transition-colors"
              >
                {isMuted || volume === 0 ? (
                  <VolumeX className="w-4 h-4 sm:w-5 sm:h-5 text-red-400" />
                ) : volume < 0.5 ? (
                  <Volume1 className="w-4 h-4 sm:w-5 sm:h-5" />
                ) : (
                  <Volume2 className="w-4 h-4 sm:w-5 sm:h-5" />
                )}
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={isMuted ? 0 : volume}
                onChange={handleVolumeChange}
                aria-label="Volume slider"
                className="w-14 sm:w-18 h-1 accent-[#0070F2] bg-white/20 rounded cursor-pointer opacity-80 group-hover/volume:opacity-100 transition-opacity"
              />
            </div>

            {/* Time Stamp */}
            <div className="text-[11px] sm:text-xs font-mono text-white/80 ml-1">
              <span className="text-white font-medium">{formatTime(currentTime)}</span>
              <span className="mx-1 text-white/40">/</span>
              <span>{formatTime(duration)}</span>
            </div>
          </div>

          {/* Right Controls: Speed, Fullscreen */}
          <div className="flex items-center gap-2">
            {/* Speed Selector */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setIsSpeedMenuOpen(!isSpeedMenuOpen)}
                className="px-2 py-1 rounded-md text-[11px] font-mono font-bold bg-white/10 hover:bg-white/20 text-white transition-colors flex items-center gap-1"
              >
                <span>{playbackRate}x</span>
              </button>

              {isSpeedMenuOpen && (
                <div className="absolute right-0 bottom-full mb-2 py-1 bg-slate-900 border border-white/15 rounded-lg shadow-xl text-xs z-30 min-w-[70px]">
                  {[0.75, 1, 1.25, 1.5, 2].map((speed) => (
                    <button
                      key={speed}
                      type="button"
                      onClick={() => handleSpeedChange(speed)}
                      className={`w-full px-2.5 py-1 text-left flex items-center justify-between text-[11px] font-mono hover:bg-white/10 transition-colors ${
                        playbackRate === speed ? 'text-cyan-400 font-bold' : 'text-white/80'
                      }`}
                    >
                      <span>{speed}x</span>
                      {playbackRate === speed && <Check className="w-3 h-3 text-cyan-400" />}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Fullscreen */}
            <button
              type="button"
              onClick={toggleFullscreen}
              aria-label={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
              className="p-1.5 rounded-lg hover:bg-white/15 text-white/80 hover:text-white transition-colors"
            >
              {isFullscreen ? <Minimize className="w-4 h-4 sm:w-5 sm:h-5" /> : <Maximize className="w-4 h-4 sm:w-5 sm:h-5" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
