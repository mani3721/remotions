import React, { createContext, useContext } from "react";
import { useCurrentFrame as remotionFrame } from "remotion";

/** Lets a hand-built scene play faster when its clip is shorter than the length it was designed for. */
const TimeScaleContext = createContext(1);

export const TimeScale: React.FC<{ scale: number; children: React.ReactNode }> = ({ scale, children }) => (
  <TimeScaleContext.Provider value={scale}>{children}</TimeScaleContext.Provider>
);

/** Drop-in replacement for remotion's useCurrentFrame inside scenes: frame * the clip's time scale. */
export const useCurrentFrame = (): number => remotionFrame() * useContext(TimeScaleContext);
