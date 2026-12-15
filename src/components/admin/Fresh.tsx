"use client";

import { createContext, Fragment, useCallback, useContext, useLayoutEffect, useRef, useState } from "react";

const Saved = createContext<() => void>(() => {});
/** Tells the `Fresh` around this form that it was saved. */
export const useFormSaved = () => useContext(Saved);

/**
 * Next keeps a page that was left, with everything typed in it, and shows it again on the next visit. That is right for a
 * form that was left half done, but a form that was saved must start over: it calls `useFormSaved()` once it is.
 * `version` changes when newer data of the same thing arrives.
 */
export function Fresh({ version, children }: { version?: string | null; children: React.ReactNode }) {
  const [round, setRound] = useState(0);
  const saved = useRef(false);
  // Runs when the page is hidden, so the form does not change under the reader's eyes.
  useLayoutEffect(() => () => {
    if (!saved.current) return;
    saved.current = false;
    setRound((n) => n + 1);
  }, []);
  const done = useCallback(() => { saved.current = true; }, []);
  return <Saved value={done}><Fragment key={round === 0 ? "first" : `${round} ${version}`}>{children}</Fragment></Saved>;
}
