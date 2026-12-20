import React, { createContext, useCallback, useContext, useMemo, useState } from "react";
import { bugs } from "./data";

const HuntContext = createContext(null);
export const useHunt = () => useContext(HuntContext);

const idle = { active: false, found: [], startedAt: 0, seconds: 0, message: "", misses: 0 };

export function HuntProvider({ children }) {
  const [state, setState] = useState(idle);
  const [report, setReport] = useState(null); // a bug id, "done", or null

  const start = useCallback(() => {
    setState({
      ...idle,
      active: true,
      startedAt: Date.now(),
      message: "Select anything with a dashed outline that looks wrong. Buttons can be broken too.",
    });
  }, []);

  const stop = useCallback(() => {
    setState(idle);
    setReport(null);
  }, []);

  const isBroken = useCallback((id) => state.active && !state.found.includes(id), [state.active, state.found]);

  const inspect = useCallback(
    (bug, label) => {
      if (bug && isBroken(bug)) {
        setState({
          ...state,
          found: [...state.found, bug],
          message: "",
          seconds: Math.round((Date.now() - state.startedAt) / 1000),
        });
        setReport(bug);
        return;
      }
      const misses = state.misses + 1;
      const tip = misses % 3 === 0 ? " Stuck? Try a hint." : "";
      setState({ ...state, misses, message: `${label}: ${bug ? "already fixed." : "working as intended."}${tip}` });
    },
    [isBroken, state]
  );

  const hint = useCallback(() => {
    const next = bugs.find((b) => !state.found.includes(b.id));
    if (!next) return;
    setState({ ...state, message: next.hint });
    document.getElementById(next.section)?.scrollIntoView();
  }, [state]);

  const closeReport = useCallback(() => {
    if (report === "done") stop();
    else setReport(state.found.length === bugs.length ? "done" : null);
  }, [report, state.found.length, stop]);

  const value = useMemo(
    () => ({ ...state, report, start, stop, isBroken, inspect, hint, closeReport }),
    [state, report, start, stop, isBroken, inspect, hint, closeReport]
  );
  return <HuntContext.Provider value={value}>{children}</HuntContext.Provider>;
}

// Plain content normally. During a hunt it becomes a button that can be inspected.
export function Check({ label, bug, children }) {
  const { active, inspect } = useHunt();
  if (!active) return children;
  return (
    <button
      type="button"
      className="check"
      onClick={(e) => {
        e.stopPropagation();
        inspect(bug, label);
      }}
    >
      {children}
    </button>
  );
}
