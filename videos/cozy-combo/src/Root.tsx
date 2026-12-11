import { Composition } from "remotion";
import { CozyCombo } from "./CozyCombo";
import T from "./timeline.json";

export function Root() {
  const frames = Math.round(T.duration * T.fps);
  return (
    <>
      <Composition id="CozyComboWide" component={CozyCombo} durationInFrames={frames} fps={T.fps} width={1920} height={1080} />
      <Composition id="CozyComboTall" component={CozyCombo} durationInFrames={frames} fps={T.fps} width={1080} height={1920} />
    </>
  );
}
