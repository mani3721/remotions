/**
 * Toon: the channel's main character. One place for outfit + palette.
 * Change values here and every scene using <Toon /> updates.
 */
export type Expression = "neutral" | "smug" | "shock" | "grin" | "laugh";

export const TOON_PALETTE = {
  outline: "#1b1424",
  skin: "#fbf6ee",
  cap: "#232b4a", // navy newsboy cap
  capBand: "#f2a93b", // gold piping
  jacket: "#7a2e4d", // plum jacket
  jacketShade: "#5d2139",
  lapel: "#9a4466",
  shirt: "#f4efe6",
  tie: "#2fa59a", // teal tie
  scarf: "#2fa59a", // teal scarf
  scarfStripe: "#f2a93b",
  trousers: "#1b1424",
  shoes: "#c9703a",
  glasses: "#1b1424",
  cheek: "#f4a7a0",
} as const;

export type ToonPalette = { [K in keyof typeof TOON_PALETTE]: string };

export const TOON_OUTFIT = {
  hat: true as boolean, // false = hair tuft variant
  glasses: true as boolean,
  scarf: true as boolean,
  strokeWidth: 5,
};

/** Background gradients for the six look-dev panels. */
export const TOON_BACKDROPS: { name: string; top: string; bottom: string; floor: string }[] = [
  { name: "Daylight", top: "#9ec6ee", bottom: "#e4eefa", floor: "#b9c6d6" },
  { name: "Warm Study", top: "#7d5535", bottom: "#b98a5e", floor: "#9b7048" },
  { name: "Cobalt Twist", top: "#1d2c8f", bottom: "#2f45c0", floor: "#2a3aa3" },
  { name: "Sunset", top: "#f2b98d", bottom: "#a98ab0", floor: "#a38399" },
  { name: "Sky", top: "#9ec6ee", bottom: "#e4eefa", floor: "#b9c6d6" },
  { name: "Cold Noir", top: "#141b4a", bottom: "#2a3a7a", floor: "#222d63" },
];
