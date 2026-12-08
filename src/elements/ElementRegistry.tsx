import type React from "react";
import { AnimatedChart } from "./AnimatedChart";
import { MapPinRoute } from "./MapPinRoute";
import { NumberCounter } from "./NumberCounter";
import { SplitComparison } from "./SplitComparison";
import { StampBadge } from "./StampBadge";

/**
 * Element registry: the `type` string used in a clip's `overlayElements` -> animated component.
 * Every element enters through <ElementSlot> (spring damping 26, stiffness 120: no bounce, no shake).
 * To add a new element: build a component under src/elements/ and register it here.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const elementRegistry: Record<string, React.ComponentType<any>> = {
  AnimatedChart,
  NumberCounter,
  StampBadge,
  SplitComparison,
  MapPinRoute,
};

export type ElementType = keyof typeof elementRegistry;
