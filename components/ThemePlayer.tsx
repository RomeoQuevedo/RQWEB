"use client";

import { useEffect, useRef, useState } from "react";
import { themeSongs } from "@/lib/site";

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

/** Marks that the first song already auto-played in this browser session (tab), so it only happens once. */
const AUTOPLAY_KEY = "rq_theme_autoplayed";

/** Events that count as a user gesture, letting the browser allow audio that it blocked on load. */
const GESTURE_EVENTS = ["pointerdown", "pointerup", "keydown", "touchend"] as const;

/**
 * Neon song buttons for the hero, one per song in `themeSongs`, sharing a single audio element so only
 * one song plays at a time. Songs play in list order: when one ends the next starts, and after the last
 * one the player stops and returns to the first song. When the site is opened the list plays through
 * once on its own; after that the visitor starts and stops songs with the buttons.
 *
 * Most browsers block sound until the visitor interacts with the page. If the automatic start is
 * blocked, the song starts on the visitor's first click, tap or key press anywhere on the page instead.
 */
export function ThemePlayer() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [current, setCurrent] = useState(0);
  // Mirror of `current` for the audio event listeners, which are attached once
  const currentRef = useRef(0);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [error, setError] = useState(false);

  /** Point the audio element at song `index`, reset the clock, and remember it as current. */
  const load = (audio: HTMLAudioElement, index: number) => {
    audio.src = themeSongs[index].src;
    currentRef.current = index;
    setCurrent(index);
    setTime(0);
    setDuration(0);
  };

  // One automatic play of the first song per browser session
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    try {
      if (sessionStorage.getItem(AUTOPLAY_KEY)) return;
    } catch {
      // storage unavailable (private mode etc.) — still try once for this page view
    }

    let done = false;
    const stopListening = () => {
      for (const ev of GESTURE_EVENTS) window.removeEventListener(ev, onGesture, true);
    };
    const markDone = () => {
      done = true;
      stopListening();
      try {
        sessionStorage.setItem(AUTOPLAY_KEY, "1");
      } catch {
        // ignore
      }
    };
    const attempt = () => {
      if (done || !audio.paused) return;
      audio.play().then(markDone, () => {
        // blocked by the browser's autoplay policy — wait for a gesture
      });
    };
    function onGesture(e: Event) {
      if (done) return;
      // The visitor is using the player itself: let the buttons decide, and don't autoplay later.
      if (e.target instanceof Element && e.target.closest(".theme-player")) {
        markDone();
        return;
      }
      attempt();
    }

    for (const ev of GESTURE_EVENTS) window.addEventListener(ev, onGesture, true);
    attempt();
    return stopListening;
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    const onTime = () => setTime(audio.currentTime);
    const onMeta = () => setDuration(audio.duration);
    const onEnded = () => {
      const next = currentRef.current + 1;
      if (next < themeSongs.length) {
        // Continue with the next song in the list
        load(audio, next);
        audio.play().catch(() => setError(true));
      } else {
        // End of the list: stop and go back to the first song
        setPlaying(false);
        load(audio, 0);
      }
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

  const play = (audio: HTMLAudioElement) => {
    setError(false);
    audio.play().catch(() => setError(true));
  };

  const select = (index: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    if (index === current) {
      if (audio.paused) play(audio);
      else audio.pause();
      return;
    }
    // Switch songs: load the new file and start it from the top
    audio.pause();
    load(audio, index);
    play(audio);
  };

  const progress = duration > 0 ? Math.min(100, (time / duration) * 100) : 0;
  const started = playing || time > 0;
  const song = themeSongs[current];

  return (
    <div className="theme-player">
      <div className="theme-player__tracks">
        {themeSongs.map((s, i) => {
          const isPlaying = playing && i === current;
          return (
            <button
              key={s.id}
              type="button"
              className={`theme-player__btn${isPlaying ? " is-playing" : ""}`}
              onClick={() => select(i)}
              aria-pressed={isPlaying}
            >
              <span className="theme-player__icon" aria-hidden="true">
                {isPlaying ? (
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
                {isPlaying ? "Pause" : "Play"} {s.title}
              </span>
              <span className="theme-player__eq" aria-hidden="true">
                <i />
                <i />
                <i />
                <i />
              </span>
            </button>
          );
        })}
      </div>
      <div className="theme-player__status" aria-hidden="true">
        <span className="theme-player__bar">
          <span style={{ width: `${progress}%` }} />
        </span>
        {started && (
          <span className="theme-player__time">
            {song.title} · {formatTime(time)}
            {duration > 0 && ` / ${formatTime(duration)}`}
          </span>
        )}
      </div>
      {error && (
        <span className="theme-player__error" role="status">
          The song couldn&apos;t load. Try again.
        </span>
      )}
      <audio ref={audioRef} src={themeSongs[0].src} preload="none" />
    </div>
  );
}
