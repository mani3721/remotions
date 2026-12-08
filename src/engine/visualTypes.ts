import type React from "react";

/** A hand-built scene registered under a timeline id. `layered: true` = it places its own <Plane>s (parallax). */
export type VisualComponent = React.ComponentType<{ withAudio?: boolean }> & { layered?: boolean };
