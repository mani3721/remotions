import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { PaperBillionChar } from "../../characters/PaperBillionChar";
import { BoardroomSet, PB_FADE_FRAMES, PBStage, StorefrontSet, SuburbSet } from "./paperBillionSets";
import { COLA01_FRAMES, Visual01CountingRoom } from "./Visual01CountingRoom";

export const PB_SCENE_FRAMES = 120;

/** Suburban lawn: teal/purple hoodie holding a "5 YEARS" box, Pepsi-side suit holding "1923". */
export const Visual02Suburb: React.FC = () => (
  <PBStage frames={PB_SCENE_FRAMES} origin="45% 62%">
    {(d) => (
      <SuburbSet drift={d}>
        <PaperBillionChar x={520} y={1010} scale={1.55} dir={1} outfit="hoodie" hair="brown" propLabel="5 YEARS" propKind="box" seed={1} enterDelay={6} />
        <PaperBillionChar x={1150} y={1010} scale={1.55} dir={-1} outfit="suit" side="pepsi" hair="charcoal" mustache propLabel="1923" propKind="folder" seed={3} enterDelay={14} />
      </SuburbSet>
    )}
  </PBStage>
);

/** Boardroom face-off: Coke (red tie, glasses) vs Pepsi (blue tie, mustache). */
export const Visual03Boardroom: React.FC = () => (
  <PBStage frames={PB_SCENE_FRAMES} origin="50% 55%">
    {(d) => (
      <BoardroomSet drift={d}>
        <PaperBillionChar x={560} y={1020} scale={1.55} dir={1} outfit="suit" side="coke" glasses propLabel="NEW COKE" propKind="box" seed={1} enterDelay={6} />
        <PaperBillionChar x={1360} y={1020} scale={1.55} dir={-1} outfit="suit" side="pepsi" hair="charcoal" mustache propLabel="$93.9B" propKind="ledger" seed={4} enterDelay={14} />
      </BoardroomSet>
    )}
  </PBStage>
);

/** Corner soda shop: hoodie with a "1923" ledger and a Coke-side suit. */
export const Visual04Storefront: React.FC = () => (
  <PBStage frames={PB_SCENE_FRAMES} origin="50% 65%">
    {(d) => (
      <StorefrontSet drift={d}>
        <PaperBillionChar x={600} y={1030} scale={1.5} dir={1} outfit="hoodie" hair="charcoal" propLabel="1923" propKind="ledger" seed={2} enterDelay={6} />
        <PaperBillionChar x={1240} y={1030} scale={1.5} dir={-1} outfit="suit" side="coke" glasses propLabel="5 YEARS" propKind="folder" seed={5} enterDelay={14} />
      </StorefrontSet>
    )}
  </PBStage>
);

/** Four scenes chained with 12-frame overlapping crossfades (later scenes fade in on top, so no black gaps). */
const SCENES = [Visual01CountingRoom, Visual02Suburb, Visual03Boardroom, Visual04Storefront];
const LENGTHS = [COLA01_FRAMES, PB_SCENE_FRAMES, PB_SCENE_FRAMES, PB_SCENE_FRAMES];
const STARTS = LENGTHS.map((_, i) => LENGTHS.slice(0, i).reduce((a, b) => a + b - PB_FADE_FRAMES, 0));
export const COLA_REEL_FRAMES = STARTS[STARTS.length - 1] + LENGTHS[LENGTHS.length - 1];

export const ColaWarsReel: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#f6ecd6" }}>
    {SCENES.map((Scene, i) => (
      <Sequence key={i} from={STARTS[i]} durationInFrames={LENGTHS[i]} style={{ zIndex: i }}>
        <Scene />
      </Sequence>
    ))}
  </AbsoluteFill>
);
