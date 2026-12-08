import React from "react";
import { PaperBillionChar, PaperBillionCharProps } from "../../characters/PaperBillionChar";

export const AO = {
  silver: "#aeb4bd",
  silverDark: "#7d848e",
  tieGray: "#3c4048",
  green: "#12805c",
  greenDark: "#0b5c42",
  navy: "#1b2a4a",
  yellow: "#f5c84b",
  black: "#15110f",
} as const;

export type AOCharName =
  | "apple"
  | "openai"
  | "designExec"
  | "designExecGreen"
  | "engineer"
  | "designer"
  | "judge"
  | "factoryManager"
  | "buyer"
  | "writer"
  | "candidate"
  | "courier"
  | "investor"
  | "ceo"
  | "hwLeadSilver"
  | "hwLeadGreen";

type Preset = Omit<PaperBillionCharProps, "x" | "y" | "scale" | "dir" | "enterDelay" | "seed">;

export const AO_CAST: Record<AOCharName, Preset> = {
  apple: { outfit: "suit", hairColor: AO.black, hairStyle: "sideswept", topColor: "#9aa1ab", tieColor: AO.tieGray, pinColor: AO.silver, propKind: "folder", propColor: AO.silver },
  openai: { outfit: "suit", hairColor: AO.black, hairStyle: "curly", topColor: AO.greenDark, tieColor: AO.green, pinColor: AO.green, propKind: "folder", propColor: AO.green },
  designExec: { outfit: "cardigan", hairColor: AO.black, hairStyle: "parted", topColor: "#aeb4bd", pinColor: AO.silver, propKind: "box", propColor: AO.silver },
  designExecGreen: { outfit: "cardigan", hairColor: AO.black, hairStyle: "parted", topColor: AO.green, pinColor: AO.green, propKind: "box", propColor: AO.silver },
  engineer: { outfit: "zip", hairColor: AO.black, hairStyle: "messy", topColor: AO.navy, pinColor: AO.green, propKind: "ledger", propColor: "#e8f1ec" },
  designer: { outfit: "turtleneck", hairColor: "#c9ccd1", hairStyle: "sweptback", topColor: "#181818", pinColor: AO.green, propKind: "folder", propColor: "#f1e7cf" },
  judge: { outfit: "robe", hairColor: "#ffffff", hairStyle: "cap", topColor: "#141414" },
  factoryManager: { outfit: "zip", hardHat: "#f08a1c", topColor: AO.navy, propKind: "ledger", propColor: "#d9c9a3" },
  buyer: { outfit: "vest", hairColor: AO.black, hairStyle: "cap", topColor: "#aeb4bd", pinColor: AO.silver, propKind: "ledger", propColor: "#d9c9a3" },
  writer: { outfit: "sweater", hairColor: "#6b4423", hairStyle: "cap", topColor: "#d9c7a3", propKind: "folder", propColor: "#fff6d8" },
  candidate: { outfit: "vest", hairColor: "#4a3222", hairStyle: "messy", topColor: "#aecbe0", propKind: "box", propColor: "#6b4a2e" },
  courier: { outfit: "vest", hairColor: "#3d2a1a", hairStyle: "parted", topColor: "#e3d9c3", pinColor: AO.silver, propKind: "box", propColor: "#15110f" },
  investor: { outfit: "cardigan", hairColor: "#4a4d54", hairStyle: "sweptback", topColor: "#6d3b52", pinColor: "#d4af37", propKind: "box", propColor: "#6b4a2e" },
  ceo: { outfit: "suit", hairColor: "#9a9da4", hairStyle: "cap", topColor: "#8f969f", tieColor: "#b9bec6", pinColor: AO.silver, propKind: "folder", propColor: "#6b4a2e" },
  hwLeadSilver: { outfit: "hoodie", hairColor: AO.black, hairStyle: "cap", topColor: "#c7ccd3", pinColor: AO.silver, propKind: "folder", propColor: "#e8edf2" },
  hwLeadGreen: { outfit: "hoodie", hairColor: AO.black, hairStyle: "curly", topColor: AO.greenDark, pinColor: AO.green, propKind: "box", propColor: "#d7dbe0" },
};

export const AOChar: React.FC<
  { who: AOCharName } & Omit<PaperBillionCharProps, "outfit"> & { outfit?: PaperBillionCharProps["outfit"] }
> = ({ who, ...rest }) => <PaperBillionChar {...AO_CAST[who]} {...rest} />;
