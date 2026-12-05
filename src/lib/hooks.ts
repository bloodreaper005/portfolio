import { useEffect, useState } from "react";
import { engine } from "./engine";
import { sound } from "./sound";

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
