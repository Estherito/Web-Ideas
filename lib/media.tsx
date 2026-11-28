"use client";
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import type { Film } from "./assets";

interface MediaState {
  /** visitor has switched sound on */
  sound: boolean;
  toggleSound: () => void;
  /** film currently open in theater mode */
  theater: Film | null;
  openTheater: (f: Film) => void;
  closeTheater: () => void;
}

const Ctx = createContext<MediaState | null>(null);

export function MediaProvider({ children }: { children: ReactNode }) {
  const [sound, setSound] = useState(false);
  const [theater, setTheater] = useState<Film | null>(null);
  const toggleSound = useCallback(() => setSound((s) => !s), []);
  const openTheater = useCallback((f: Film) => setTheater(f), []);
  const closeTheater = useCallback(() => setTheater(null), []);
  const value = useMemo(
    () => ({ sound, toggleSound, theater, openTheater, closeTheater }),
    [sound, toggleSound, theater, openTheater, closeTheater]
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useMedia() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useMedia must be used inside <MediaProvider>");
  return c;
}
