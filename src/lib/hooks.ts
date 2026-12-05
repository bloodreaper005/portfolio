import { useEffect, useState } from "react";
import { engine } from "./engine";
import { sound } from "./sound";
import { sky, type SkyState } from "./sky";

/** Current station id as you scroll (re-renders only when it changes). */
export function useStation() {
  const [s, set] = useState<{ i: number; id: string }>({ i: 0, id: "departure" });
  useEffect(
    () =>
      engine.onStation((i, id) => {
        set((o) => (o.id === id ? o : { i, id }));
      }),
    [],
  );
  return s;
}

export function useSound() {
  const [on, set] = useState(sound.on);
  useEffect(() => sound.subscribe(set), []);
  return on;
}

/** The real sky, re-rendering at most once a minute (or when the phase changes). */
export function useSky(): SkyState {
  const [s, set] = useState<SkyState>(sky.state);
  useEffect(
    () =>
      sky.onTick((n) => {
        set((o) => (o.mins === n.mins && o.phase === n.phase ? o : n));
      }),
    [],
  );
  return s;
}
