"use client";

/**
 * Focus loops matched to Yellow Brick alpha / soft piano / cinematic ambient.
 * Compact 128kbps MP3s; browser-cached after first play.
 */
export type FocusAmbienceId = "first" | "second" | "third" | "fourth";

const TRACK_SRC: Record<FocusAmbienceId, string> = {
  first: "/focus/alpha-study.mp3",
  second: "/focus/soft-piano.mp3",
  third: "/focus/quiet-keys.mp3",
  fourth: "/focus/ethereal-focus.mp3",
};

const AUDIO_ID = "imx-focus-audio";

let wantPlay = false;
let activeId: FocusAmbienceId | null = null;
let playGeneration = 0;

function getAudio(): HTMLAudioElement | null {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return null;
  }

  let el = document.getElementById(AUDIO_ID) as HTMLAudioElement | null;
  if (!el) {
    el = document.createElement("audio");
    el.id = AUDIO_ID;
    el.className = "hidden";
    el.preload = "none";
    el.setAttribute("playsinline", "");
    document.body.appendChild(el);
  }

  el.loop = true;
  el.setAttribute("loop", "");
  return el;
}

export async function playFocusAmbience(
  id: FocusAmbienceId,
  volume: number,
): Promise<boolean> {
  const generation = ++playGeneration;
  wantPlay = true;

  const el = getAudio();
  if (!el) {
    wantPlay = false;
    return false;
  }

  const nextSrc = TRACK_SRC[id];
  const absolute = new URL(nextSrc, window.location.origin).href;
  el.volume = Math.min(1, Math.max(0, volume));
  el.muted = false;

  if (el.src !== absolute) {
    el.src = nextSrc;
  }
  el.loop = true;

  try {
    await el.play();
  } catch {
    if (generation === playGeneration) wantPlay = false;
    return false;
  }

  if (!wantPlay || generation !== playGeneration) {
    el.pause();
    return false;
  }

  activeId = id;
  return true;
}

export function pauseFocusAmbience() {
  wantPlay = false;
  playGeneration += 1;
  activeId = null;
  const el = getAudio();
  if (el) {
    el.pause();
  }
}

export function setFocusAmbienceVolume(volume: number) {
  const el = getAudio();
  if (el) el.volume = Math.min(1, Math.max(0, volume));
}

export function isFocusAmbiencePlaying() {
  const el = getAudio();
  return Boolean(wantPlay && el && !el.paused);
}

export function currentFocusAmbienceId() {
  return activeId;
}
