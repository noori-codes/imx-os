"use client";

import { create } from "zustand";

export const FOCUS_TRACKS = [
  {
    id: "first",
    label: "Alpha study",
    hint: "Alpha",
    scene: "warm-desk",
    tone: "from-foreground/20 to-foreground/5",
  },
  {
    id: "second",
    label: "Soft piano",
    hint: "Piano",
    scene: "night-air",
    tone: "from-foreground/25 to-muted/40",
  },
  {
    id: "third",
    label: "Quiet keys",
    hint: "Keys",
    scene: "soft-rain",
    tone: "from-muted-foreground/25 to-foreground/5",
  },
  {
    id: "fourth",
    label: "Ethereal",
    hint: "Film",
    scene: "deep-library",
    tone: "from-foreground/18 to-muted/50",
  },
] as const;

export type FocusSceneId = (typeof FOCUS_TRACKS)[number]["scene"];
export type FocusTrackId = (typeof FOCUS_TRACKS)[number]["id"];

export const DEFAULT_FOCUS_TRACK: FocusTrackId = "first";

const VOLUME_KEY = "imx-focus-sound-volume";
const SCENE_KEY = "imx-focus-scene";

type AmbienceApi = typeof import("@/lib/focus-ambience");

type FocusSoundState = {
  activeId: string;
  playing: boolean;
  volume: number;
  play: (id?: string) => Promise<void>;
  pause: () => void;
  toggle: (id?: string) => Promise<void>;
  setVolume: (volume: number) => void;
  setScene: (id: string) => void;
};

let ambienceApi: AmbienceApi | null = null;
let ambienceLoading: Promise<AmbienceApi> | null = null;

function loadAmbience() {
  if (ambienceApi) return Promise.resolve(ambienceApi);
  if (!ambienceLoading) {
    ambienceLoading = import("@/lib/focus-ambience").then((mod) => {
      ambienceApi = mod;
      return mod;
    });
  }
  return ambienceLoading;
}

function trackById(id: string) {
  return FOCUS_TRACKS.find((track) => track.id === id) ?? FOCUS_TRACKS[3];
}

function asAmbienceId(id: string): FocusTrackId {
  return trackById(id).id;
}

export function focusSceneForTrack(id: string): FocusSceneId {
  return trackById(id).scene;
}

function readVolume() {
  if (typeof window === "undefined") return 0.7;
  const saved = window.localStorage.getItem(VOLUME_KEY);
  const next = saved ? Number(saved) : 0.7;
  return Number.isFinite(next) && next >= 0 && next <= 1 ? next : 0.7;
}

function readSavedTrack() {
  if (typeof window === "undefined") return DEFAULT_FOCUS_TRACK;
  const saved = window.localStorage.getItem(SCENE_KEY);
  if (saved && FOCUS_TRACKS.some((track) => track.id === saved)) {
    return saved as FocusTrackId;
  }
  return DEFAULT_FOCUS_TRACK;
}

function persistTrack(id: string) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(SCENE_KEY, id);
  } catch {
    /* ignore */
  }
}

function applySceneAttr(id: string) {
  if (typeof document === "undefined") return;
  const scene = focusSceneForTrack(id);
  document.documentElement.dataset.focusScene = scene;
  document
    .querySelectorAll<HTMLElement>(
      ".focus-studio, .focus-session-lock, .focus-stage",
    )
    .forEach((el) => {
      el.dataset.focusScene = scene;
    });
}

export const useFocusSound = create<FocusSoundState>((set, get) => ({
  activeId: DEFAULT_FOCUS_TRACK,
  playing: false,
  volume: readVolume(),

  play: async (id) => {
    if (typeof window === "undefined") return;

    const trackId = id ?? get().activeId ?? DEFAULT_FOCUS_TRACK;
    persistTrack(trackId);
    applySceneAttr(trackId);
    set({ activeId: trackId, playing: true });

    try {
      const api = await loadAmbience();
      const ok = await api.playFocusAmbience(
        asAmbienceId(trackId),
        get().volume,
      );
      if (!ok) set({ playing: false });
    } catch {
      set({ playing: false });
    }
  },

  pause: () => {
    ambienceApi?.pauseFocusAmbience();
    set({ playing: false });
  },

  toggle: async (id) => {
    const target = id ?? get().activeId;
    const isThisTrack = get().activeId === target;
    const audible =
      Boolean(ambienceApi?.isFocusAmbiencePlaying()) &&
      (ambienceApi?.currentFocusAmbienceId() === asAmbienceId(target) ||
        isThisTrack);

    if (isThisTrack && (get().playing || audible)) {
      get().pause();
      return;
    }

    await get().play(target);
  },

  setScene: (id) => {
    const track = trackById(id);
    persistTrack(track.id);
    applySceneAttr(track.id);
    set({ activeId: track.id });
  },

  setVolume: (volume) => {
    const next = Math.min(1, Math.max(0, volume));
    ambienceApi?.setFocusAmbienceVolume(next);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(VOLUME_KEY, String(next));
    }
    set({ volume: next });
  },
}));

/** Hydrate persisted scene on Focus mount (client only). */
export function hydrateFocusScene() {
  if (typeof window === "undefined") return;
  const id = readSavedTrack();
  useFocusSound.setState({ activeId: id });
  applySceneAttr(id);
}

export function playDefaultFocusSound() {
  const id = useFocusSound.getState().activeId || readSavedTrack();
  void useFocusSound.getState().play(id);
}

export function stopFocusSound() {
  useFocusSound.getState().pause();
}
