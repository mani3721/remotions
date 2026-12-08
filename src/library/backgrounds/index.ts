import type { BackgroundName, BackgroundProps } from "../types";
import { Gradient } from "./Gradient";
import { NightCity } from "./NightCity";
import { Office } from "./Office";
import { Street } from "./Street";

export const BACKGROUNDS: Record<BackgroundName, React.FC<BackgroundProps>> = {
  Office,
  NightCity,
  Street,
  Gradient,
};

export { Gradient, NightCity, Office, Street };
