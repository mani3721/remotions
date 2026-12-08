export type Mood = "normal" | "dark" | "warm";
export type BackgroundName = "Office" | "NightCity" | "Street" | "Gradient";
export type TemplateName = "TalkScene" | "BigText" | "Compare" | "ListScene" | "BigNumber";
export type PoseName = "idle" | "talk" | "point" | "walk" | "sit" | "shrug" | "celebrate";
export type CameraMove =
  | "pushIn"
  | "pullOut"
  | "pan"
  | "whipPan"
  | "punchIn"
  | "shake"
  | "tilt"
  | "rackFocus";
export type SfxName = "whoosh" | "pop" | "impact" | "click" | "riser" | "ding";

export type CompareSide = { title: string; subtitle?: string; at?: number };

// Template-specific content. All times are absolute milliseconds in voice.mp3.
export type SceneProps = {
  headline?: string; // BigText headline / TalkScene kicker
  title?: string; // ListScene title
  items?: { text: string; at: number }[]; // ListScene
  left?: CompareSide; // Compare
  right?: CompareSide;
  value?: number; // BigNumber
  label?: string;
  sub?: string;
  at?: number; // BigNumber reveal time
  subAt?: number;
};

export type Scene = {
  beat: string;
  start: number; // ms, start of the first word
  end: number; // ms, end of the last word
  text: string;
  template: TemplateName;
  background: BackgroundName;
  mood: Mood;
  pose: PoseName;
  camera: CameraMove;
  emphasisWords: string[];
  sfx: { name: SfxName; at: number }[]; // at = absolute ms
  props?: SceneProps;
};

export type Word = {
  text: string;
  startMs: number;
  endMs: number;
  timestampMs: number | null;
  confidence: number | null;
};

export type TemplateProps = {
  scene: Scene;
  duration: number; // nominal scene length in frames
  toLocal: (ms: number) => number; // absolute ms -> scene-local frame
};

export type BackgroundProps = {
  mood: Mood;
  behind?: React.ReactNode; // actors drawn behind front props (e.g. seated at the desk)
  children?: React.ReactNode;
};
