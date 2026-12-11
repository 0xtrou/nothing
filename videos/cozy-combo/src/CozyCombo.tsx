// The whole 10-second demo: a 3D toy pitch underneath, Cozy UI overlays on top, one synthesized soundtrack.
import "@0xtrou/cozy-ui/fonts.css";
import "@0xtrou/cozy-ui/styles.css";
import { ThreeCanvas } from "@remotion/three";
import { useEffect, useState } from "react";
import { AbsoluteFill, Audio, continueRender, delayRender, staticFile, useVideoConfig } from "remotion";
import { ChargePanel, CutIn, Flash, GoalCard, Hud, TitleCard } from "./overlays/Overlays";
import { Scene } from "./three/Scene";
import { CUES, useSeconds } from "./time";

// Everything moves from the frame number, so the kit's own CSS motion is switched off inside the video.
const FREEZE = `.cozy-video *, .cozy-video *::before, .cozy-video *::after { transition: none !important; animation: none !important; }`;

export function CozyCombo() {
  const t = useSeconds();
  const { width: w, height: h } = useVideoConfig();
  const tall = h > w;
  const u = Math.min(w, h) / 1080;

  const [handle] = useState(() => delayRender("fonts"));
  useEffect(() => {
    document.fonts.ready.then(() => continueRender(handle));
  }, [handle]);

  return (
    <AbsoluteFill className="cozy-video" data-palette="village" style={{ background: "linear-gradient(180deg, #9FD3E6 0%, #BFE3EE 45%, #F3E7C9 100%)", fontFamily: '"Nunito", ui-rounded, sans-serif' }}>
      <style>{FREEZE}</style>
      <Audio src={staticFile("music.wav")} />
      <ThreeCanvas flat width={w} height={h} gl={{ antialias: true, alpha: true }} camera={{ fov: 40, near: 0.1, far: 200, position: [0, 5, 12] }}>
        <Scene t={t} tall={tall} />
      </ThreeCanvas>
      {/* soft vignette keeps the eye in the middle */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 60%, rgba(59,38,24,0.22) 100%)", pointerEvents: "none" }} />
      <Hud t={t} u={u} tall={tall} />
      <CutIn t={t} at={CUES.comboPass} title="PETAL PASS!" sub="Pip → Momo" who="pip" combo={1} u={u} w={w} h={h} tall={tall} />
      <CutIn t={t} at={CUES.comboSpin} title="TEACUP SPIN!" sub="Momo" who="momo" combo={2} color="#5D7486" u={u} w={w} h={h} tall={tall} />
      <ChargePanel t={t} u={u} w={w} h={h} tall={tall} />
      <Flash t={t} />
      <GoalCard t={t} u={u} w={w} h={h} tall={tall} />
      <TitleCard t={t} u={u} tall={tall} />
    </AbsoluteFill>
  );
}
