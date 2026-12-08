import { Composition } from "remotion";
import { BankruptcyScene, BANKRUPTCY_SCENE_FRAMES } from "./BankruptcyScene";
import { MyComponent } from "./Composition";
import {
  defaultFinancePaperStoryProps,
  financePaperStorySchema,
  MainFinanceStory,
  TOTAL_FRAMES,
} from "./MainFinanceStory";
import {
  defaultPaperFinanceStory3DProps,
  PaperFinanceStory3D,
  paperFinanceStory3DSchema,
} from "./PaperFinanceStory3D";
import { defaultScene3DProps, Scene3D, scene3DSchema } from "./Scene3D";
import {
  defaultSpaceIntro3DProps,
  SpaceIntro3D,
  spaceIntro3DSchema,
} from "./SpaceIntro3D";
import { NightCity10s, NIGHT_CITY_FRAMES } from "./NightCity10s";
import { Visual01CountingRoom, COLA01_FRAMES } from "./projects/cola-wars/Visual01CountingRoom";
import {
  defaultPureMotionDocProps,
  PURE_MOTION_FPS,
  PURE_MOTION_FRAMES,
  PureMotionDoc,
  pureMotionDocSchema,
} from "./PureMotionDoc";
import {
  COLA_REEL_FRAMES,
  ColaWarsReel,
  PB_SCENE_FRAMES,
  Visual02Suburb,
  Visual03Boardroom,
  Visual04Storefront,
} from "./projects/cola-wars/PaperBillionScenes";
import { ToonSheet } from "./ToonSheet";
import { appleVsOpenAiVisuals, AOV_FRAMES, AOV_REEL_FRAMES, AppleVsOpenAiReel } from "./projects/apple-vs-openai/visuals";
import { calculateVideoMetadata, defaultVideoProps, FPS, Video } from "./Video";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="PureMotionDoc-16x9"
        component={PureMotionDoc}
        schema={pureMotionDocSchema}
        defaultProps={defaultPureMotionDocProps}
        durationInFrames={PURE_MOTION_FRAMES}
        fps={PURE_MOTION_FPS}
        width={1920}
        height={1080}
      />
      <Composition
        id="PureMotionDoc-9x16"
        component={PureMotionDoc}
        schema={pureMotionDocSchema}
        defaultProps={defaultPureMotionDocProps}
        durationInFrames={PURE_MOTION_FRAMES}
        fps={PURE_MOTION_FPS}
        width={1080}
        height={1920}
      />
      <Composition id="ToonSheet" component={ToonSheet} durationInFrames={90} fps={30} width={1920} height={1080} />
      <Composition
        id="FinancePaperStory1Min"
        component={MainFinanceStory}
        schema={financePaperStorySchema}
        defaultProps={defaultFinancePaperStoryProps}
        durationInFrames={TOTAL_FRAMES}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="PaperFinanceStory3D"
        component={PaperFinanceStory3D}
        schema={paperFinanceStory3DSchema}
        defaultProps={defaultPaperFinanceStory3DProps}
        durationInFrames={150}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="SpaceIntro3D"
        component={SpaceIntro3D}
        schema={spaceIntro3DSchema}
        defaultProps={defaultSpaceIntro3DProps}
        durationInFrames={150}
        fps={30}
        // Switch to 1920 x 1080 here for a 16:9 version.
        width={1080}
        height={1920}
      />
      <Composition
        id="SpaceShowcase3D"
        component={Scene3D}
        schema={scene3DSchema}
        defaultProps={defaultScene3DProps}
        durationInFrames={300}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="Video"
        component={Video}
        defaultProps={defaultVideoProps}
        calculateMetadata={calculateVideoMetadata}
        durationInFrames={FPS * 60}
        fps={FPS}
        width={1920}
        height={1080}
      />
      <Composition
        id="BankruptcyScene"
        component={BankruptcyScene}
        durationInFrames={BANKRUPTCY_SCENE_FRAMES}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition id="AppleVsOpenAI-Reel" component={AppleVsOpenAiReel} durationInFrames={AOV_REEL_FRAMES} fps={30} width={1920} height={1080} />
      <Composition id="AppleVsOpenAI-Visual01" component={appleVsOpenAiVisuals.v01 as React.FC} durationInFrames={AOV_FRAMES.v01} fps={30} width={1920} height={1080} />
      <Composition id="AppleVsOpenAI-Visual13" component={appleVsOpenAiVisuals.v13 as React.FC} durationInFrames={AOV_FRAMES.v13} fps={30} width={1920} height={1080} />
      <Composition id="AppleVsOpenAI-Visual25" component={appleVsOpenAiVisuals.v25 as React.FC} durationInFrames={AOV_FRAMES.v25} fps={30} width={1920} height={1080} />
      <Composition id="AppleVsOpenAI-Visual37" component={appleVsOpenAiVisuals.v37 as React.FC} durationInFrames={AOV_FRAMES.v37} fps={30} width={1920} height={1080} />
      <Composition id="AppleVsOpenAI-Visual49" component={appleVsOpenAiVisuals.v49 as React.FC} durationInFrames={AOV_FRAMES.v49} fps={30} width={1920} height={1080} />
      <Composition id="AppleVsOpenAI-Visual61" component={appleVsOpenAiVisuals.v61 as React.FC} durationInFrames={AOV_FRAMES.v61} fps={30} width={1920} height={1080} />
      <Composition id="AppleVsOpenAI-Visual73" component={appleVsOpenAiVisuals.v73 as React.FC} durationInFrames={AOV_FRAMES.v73} fps={30} width={1920} height={1080} />
      <Composition id="AppleVsOpenAI-Visual85" component={appleVsOpenAiVisuals.v85 as React.FC} durationInFrames={AOV_FRAMES.v85} fps={30} width={1920} height={1080} />
      <Composition id="AppleVsOpenAI-Visual97" component={appleVsOpenAiVisuals.v97 as React.FC} durationInFrames={AOV_FRAMES.v97} fps={30} width={1920} height={1080} />
      <Composition id="AppleVsOpenAI-Visual109" component={appleVsOpenAiVisuals.v109 as React.FC} durationInFrames={AOV_FRAMES.v109} fps={30} width={1920} height={1080} />
      <Composition id="AppleVsOpenAI-Visual121" component={appleVsOpenAiVisuals.v121 as React.FC} durationInFrames={AOV_FRAMES.v121} fps={30} width={1920} height={1080} />
      <Composition id="AppleVsOpenAI-Visual133" component={appleVsOpenAiVisuals.v133 as React.FC} durationInFrames={AOV_FRAMES.v133} fps={30} width={1920} height={1080} />
      <Composition id="AppleVsOpenAI-Visual134" component={appleVsOpenAiVisuals.v134 as React.FC} durationInFrames={AOV_FRAMES.v134} fps={30} width={1920} height={1080} />
      <Composition id="AppleVsOpenAI-Visual135" component={appleVsOpenAiVisuals.v135 as React.FC} durationInFrames={AOV_FRAMES.v135} fps={30} width={1920} height={1080} />
      <Composition id="AppleVsOpenAI-Visual136" component={appleVsOpenAiVisuals.v136 as React.FC} durationInFrames={AOV_FRAMES.v136} fps={30} width={1920} height={1080} />
      <Composition id="AppleVsOpenAI-Visual137" component={appleVsOpenAiVisuals.v137 as React.FC} durationInFrames={AOV_FRAMES.v137} fps={30} width={1920} height={1080} />
      <Composition id="AppleVsOpenAI-Visual138" component={appleVsOpenAiVisuals.v138 as React.FC} durationInFrames={AOV_FRAMES.v138} fps={30} width={1920} height={1080} />
      <Composition id="AppleVsOpenAI-Visual139" component={appleVsOpenAiVisuals.v139 as React.FC} durationInFrames={AOV_FRAMES.v139} fps={30} width={1920} height={1080} />
      <Composition id="AppleVsOpenAI-Visual140" component={appleVsOpenAiVisuals.v140 as React.FC} durationInFrames={AOV_FRAMES.v140} fps={30} width={1920} height={1080} />
      <Composition id="AppleVsOpenAI-Visual141" component={appleVsOpenAiVisuals.v141 as React.FC} durationInFrames={AOV_FRAMES.v141} fps={30} width={1920} height={1080} />
      <Composition id="AppleVsOpenAI-Visual142" component={appleVsOpenAiVisuals.v142 as React.FC} durationInFrames={AOV_FRAMES.v142} fps={30} width={1920} height={1080} />
      <Composition id="AppleVsOpenAI-Visual143" component={appleVsOpenAiVisuals.v143 as React.FC} durationInFrames={AOV_FRAMES.v143} fps={30} width={1920} height={1080} />
      <Composition id="AppleVsOpenAI-Visual144" component={appleVsOpenAiVisuals.v144 as React.FC} durationInFrames={AOV_FRAMES.v144} fps={30} width={1920} height={1080} />
      <Composition id="AppleVsOpenAI-Visual145" component={appleVsOpenAiVisuals.v145 as React.FC} durationInFrames={AOV_FRAMES.v145} fps={30} width={1920} height={1080} />
      <Composition id="AppleVsOpenAI-Visual157" component={appleVsOpenAiVisuals.v157 as React.FC} durationInFrames={AOV_FRAMES.v157} fps={30} width={1920} height={1080} />
      <Composition id="AppleVsOpenAI-Visual166" component={appleVsOpenAiVisuals.v166 as React.FC} durationInFrames={AOV_FRAMES.v166} fps={30} width={1920} height={1080} />
      <Composition id="ColaWars-Reel" component={ColaWarsReel} durationInFrames={COLA_REEL_FRAMES} fps={30} width={1920} height={1080} />
      <Composition id="ColaWars-Visual02" component={Visual02Suburb} durationInFrames={PB_SCENE_FRAMES} fps={30} width={1920} height={1080} />
      <Composition id="ColaWars-Visual03" component={Visual03Boardroom} durationInFrames={PB_SCENE_FRAMES} fps={30} width={1920} height={1080} />
      <Composition id="ColaWars-Visual04" component={Visual04Storefront} durationInFrames={PB_SCENE_FRAMES} fps={30} width={1920} height={1080} />
      <Composition
        id="ColaWars-Visual01"
        component={Visual01CountingRoom}
        durationInFrames={COLA01_FRAMES}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="NightCity10s"
        component={NightCity10s}
        durationInFrames={NIGHT_CITY_FRAMES}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="MyComp"
        component={MyComponent}
        durationInFrames={360}
        fps={30}
        width={1920}
        height={1080}
      />
    </>
  );
};
