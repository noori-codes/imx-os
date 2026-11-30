"use client";

/**
 * Streams the exact YouTube focus mixes the user chose (embed API).
 * We do not download or redistribute those files — YouTube hosts playback.
 * Playback is pinned to the lowest video quality to cut bandwidth.
 */
export type FocusAmbienceId = "first" | "second" | "third";

export const FOCUS_YOUTUBE_IDS: Record<FocusAmbienceId, string> = {
  /** Yellow Brick Cinema — Study Music Alpha Waves */
  first: "WPni755-Krg",
  /** Giuseppe Centonze — Soft Piano / Find Your Focus */
  second: "6X_OEUFV0v4",
  /** CS study mix — cinematic ambient playlist */
  third: "Yys43tMxMoc",
};

/** Lowest YouTube ladder rung (≈144p) — audio still plays, far less data. */
const LOW_QUALITY = "tiny";

const HOST_ID = "imx-focus-youtube-host";
const PLAYER_MOUNT_ID = "imx-focus-youtube-mount";

type YtPlayer = {
  destroy: () => void;
  loadVideoById: (
    idOrOpts:
      | string
      | {
          videoId: string;
          suggestedQuality?: string;
        },
  ) => void;
  playVideo: () => void;
  pauseVideo: () => void;
  stopVideo: () => void;
  seekTo: (seconds: number, allowSeekAhead: boolean) => void;
  setVolume: (volume: number) => void;
  mute: () => void;
  unMute: () => void;
  getPlayerState: () => number;
  setPlaybackQuality: (quality: string) => void;
  setPlaybackQualityRange?: (min: string, max: string) => void;
};

type YtNamespace = {
  Player: new (
    el: HTMLElement | string,
    opts: {
      height?: string;
      width?: string;
      videoId?: string;
      playerVars?: Record<string, number | string>;
      events?: {
        onReady?: (e: { target: YtPlayer }) => void;
        onStateChange?: (e: { data: number; target: YtPlayer }) => void;
        onError?: (e: { data: number }) => void;
      };
    },
  ) => YtPlayer;
  PlayerState: {
    ENDED: number;
    PLAYING: number;
    PAUSED: number;
    BUFFERING: number;
    CUED: number;
  };
};

declare global {
  interface Window {
    YT?: YtNamespace;
    onYouTubeIframeAPIReady?: () => void;
    __imxFocusYtReady?: Promise<void>;
  }
}

let wantPlay = false;
let activeId: FocusAmbienceId | null = null;
let playGeneration = 0;
let player: YtPlayer | null = null;
let pendingVideoId: string | null = null;
let pendingVolume = 0.7;
let apiLoading: Promise<void> | null = null;

function ensureMount(): HTMLDivElement | null {
  if (typeof document === "undefined") return null;

  let host = document.getElementById(HOST_ID) as HTMLDivElement | null;
  if (!host) {
    host = document.createElement("div");
    host.id = HOST_ID;
    host.setAttribute("aria-hidden", "true");
    // Tiny off-screen box — also nudges YouTube toward a low render size.
    host.style.cssText =
      "position:fixed;width:1px;height:1px;left:-9999px;top:0;overflow:hidden;pointer-events:none;opacity:0;";
    document.body.appendChild(host);
  }

  let mount = document.getElementById(
    PLAYER_MOUNT_ID,
  ) as HTMLDivElement | null;
  if (!mount) {
    mount = document.createElement("div");
    mount.id = PLAYER_MOUNT_ID;
    host.appendChild(mount);
  }
  return mount;
}

function loadYoutubeApi(): Promise<void> {
  if (typeof window === "undefined") return Promise.reject();
  if (window.YT?.Player) return Promise.resolve();
  if (window.__imxFocusYtReady) return window.__imxFocusYtReady;

  apiLoading = new Promise<void>((resolve) => {
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      prev?.();
      resolve();
    };
    if (!document.querySelector('script[src*="youtube.com/iframe_api"]')) {
      const script = document.createElement("script");
      script.src = "https://www.youtube.com/iframe_api";
      script.async = true;
      document.head.appendChild(script);
    }
    if (window.YT?.Player) resolve();
  });
  window.__imxFocusYtReady = apiLoading;
  return apiLoading;
}

function linearToYtVolume(volume: number) {
  return Math.round(Math.min(1, Math.max(0, volume)) * 100);
}

function forceLowQuality(yt: YtPlayer) {
  try {
    yt.setPlaybackQuality(LOW_QUALITY);
    yt.setPlaybackQualityRange?.(LOW_QUALITY, LOW_QUALITY);
  } catch {
    /* quality APIs are best-effort; YouTube may ignore on some clients */
  }
}

function loadLowQualityVideo(yt: YtPlayer, videoId: string) {
  yt.loadVideoById({
    videoId,
    suggestedQuality: LOW_QUALITY,
  });
  forceLowQuality(yt);
}

function onStateChange(e: { data: number; target: YtPlayer }) {
  const YT = window.YT;
  if (!YT || !wantPlay) return;

  // Re-pin low quality whenever playback resumes / buffers (YT often upscales).
  if (
    e.data === YT.PlayerState.PLAYING ||
    e.data === YT.PlayerState.BUFFERING ||
    e.data === YT.PlayerState.CUED
  ) {
    forceLowQuality(e.target);
  }

  if (e.data === YT.PlayerState.ENDED) {
    e.target.seekTo(0, true);
    forceLowQuality(e.target);
    e.target.playVideo();
  }
}

async function ensurePlayer(videoId: string, volume: number): Promise<YtPlayer> {
  await loadYoutubeApi();
  const mount = ensureMount();
  if (!mount || !window.YT) throw new Error("YouTube API unavailable");

  pendingVolume = volume;

  if (player) {
    player.setVolume(linearToYtVolume(volume));
    player.unMute();
    loadLowQualityVideo(player, videoId);
    return player;
  }

  pendingVideoId = videoId;

  return new Promise<YtPlayer>((resolve, reject) => {
    try {
      player = new window.YT!.Player(mount, {
        height: "1",
        width: "1",
        videoId,
        playerVars: {
          autoplay: 1,
          controls: 0,
          disablekb: 1,
          fs: 0,
          modestbranding: 1,
          playsinline: 1,
          rel: 0,
          // Hint lowest ladder; still best-effort.
          vq: "tiny",
          origin: window.location.origin,
        },
        events: {
          onReady: (e) => {
            e.target.setVolume(linearToYtVolume(pendingVolume));
            e.target.unMute();
            forceLowQuality(e.target);
            if (pendingVideoId && pendingVideoId !== videoId) {
              loadLowQualityVideo(e.target, pendingVideoId);
            }
            if (wantPlay) e.target.playVideo();
            resolve(e.target);
          },
          onStateChange,
          onError: () => {
            wantPlay = false;
            reject(new Error("YouTube playback error"));
          },
        },
      });
    } catch (err) {
      reject(err);
    }
  });
}

export async function playFocusAmbience(
  id: FocusAmbienceId,
  volume: number,
): Promise<boolean> {
  const generation = ++playGeneration;
  wantPlay = true;
  pendingVolume = volume;

  const videoId = FOCUS_YOUTUBE_IDS[id];

  try {
    const yt = await ensurePlayer(videoId, volume);
    if (!wantPlay || generation !== playGeneration) {
      yt.pauseVideo();
      return false;
    }
    yt.setVolume(linearToYtVolume(volume));
    yt.unMute();
    forceLowQuality(yt);
    yt.playVideo();
    activeId = id;
    return true;
  } catch {
    if (generation === playGeneration) wantPlay = false;
    activeId = null;
    return false;
  }
}

export function pauseFocusAmbience() {
  wantPlay = false;
  playGeneration += 1;
  activeId = null;
  try {
    player?.pauseVideo();
  } catch {
    /* ignore */
  }
}

export function setFocusAmbienceVolume(volume: number) {
  pendingVolume = volume;
  try {
    player?.setVolume(linearToYtVolume(volume));
    if (volume <= 0.001) player?.mute();
    else player?.unMute();
  } catch {
    /* ignore */
  }
}

export function isFocusAmbiencePlaying() {
  if (!wantPlay || !player || !window.YT) return false;
  try {
    const state = player.getPlayerState();
    return (
      state === window.YT.PlayerState.PLAYING ||
      state === window.YT.PlayerState.BUFFERING
    );
  } catch {
    return wantPlay;
  }
}

export function currentFocusAmbienceId() {
  return activeId;
}
