import type { TemplateName, TemplateProps } from "../types";
import { BigNumber } from "./BigNumber";
import { BigText } from "./BigText";
import { Compare } from "./Compare";
import { ListScene } from "./ListScene";
import { TalkScene } from "./TalkScene";

export const TEMPLATES: Record<TemplateName, React.FC<TemplateProps>> = {
  TalkScene,
  BigText,
  Compare,
  ListScene,
  BigNumber,
};

export { beatTransition, TRANSITION_FRAMES } from "./Transition";
export { BigNumber, BigText, Compare, ListScene, TalkScene };
