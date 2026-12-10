"use client";

import { useEffect, useRef, useState } from "react";
import { themeSong } from "@/lib/site";

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

/**
 * Neon "play entrance theme" button. Never autoplays; the file only downloads after the first click
 * (preload="none"). Progress is shown as a thin sunset bar under the button.
 */
export function ThemePlayer() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [error, setError] = useState(false);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    const onTime = () => setTime(audio.currentTime);
    const onMeta = () => setDuration(audio.duration);
    const onEnded = () => {
      setPlaying(false);
      audio.currentTime = 0;
    };
    const onError = () => {
      setPlaying(false);
      setError(true);
    };
    audio.addEventListener("play", onPlay);
    audio.addEventListener("pause", onPause);
    audio.addEventListener("timeupdate", onTime);
    audio.addEventListener("loadedmetadata", onMeta);
    audio.addEventListener("ended", onEnded);
    audio.addEventListener("error", onError);
    return () => {
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("pause", onPause);
      audio.removeEventListener("timeupdate", onTime);
      audio.removeEventListener("loadedmetadata", onMeta);
      audio.removeEventListener("ended", onEnded);
      audio.removeEventListener("error", onError);
    };
  }, []);

  const toggle = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      setError(false);
      audio.play().catch(() => setError(true));
    } else {
      audio.pause();
    }
  };

  const progress = duration > 0 ? Math.min(100, (time / duration) * 100) : 0;
  const started = playing || time > 0;

  return (
    <div className="theme-player">
      <button
        type="button"
        className={`theme-player__btn${playing ? " is-playing" : ""}`}
        onClick={toggle}
        aria-pressed={playing}
      >
        <span className="theme-player__icon" aria-hidden="true">
          {playing ? (
            <svg viewBox="0 0 16 16">
              <rect x="3" y="2" width="3.5" height="12" rx="1" />
              <rect x="9.5" y="2" width="3.5" height="12" rx="1" />
            </svg>
          ) : (
            <svg viewBox="0 0 16 16">
              <path d="M4 2.2v11.6a.8.8 0 0 0 1.2.7l9.4-5.8a.8.8 0 0 0 0-1.4L5.2 1.5A.8.8 0 0 0 4 2.2Z" />
            </svg>
          )}
        </span>
        <span className="theme-player__label">
          {playing ? "Pause" : "Play"} {themeSong.title}
        </span>
        <span className="theme-player__eq" aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
        </span>
      </button>
      {started && (
        <span className="theme-player__time" aria-hidden="true">
          {formatTime(time)}
          {duration > 0 && ` / ${formatTime(duration)}`}
        </span>
      )}
      <span className="theme-player__bar" aria-hidden="true">
        <span style={{ width: `${progress}%` }} />
      </span>
      {error && (
        <span className="theme-player__error" role="status">
          The song couldn&apos;t load. Try again.
        </span>
      )}
      <audio ref={audioRef} src={themeSong.src} preload="none" />
    </div>
  );
}
