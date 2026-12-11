import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import T from "./timeline.json";

export const SCENES = T.scenes as Record<keyof typeof T.scenes, [number, number]>;
export const CUES = T.cues;

/** Current time in seconds. */
export function useSeconds() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return frame / fps;
}

/** 0..1 progress of t between a and b, clamped, optionally eased. */
export function prog(t: number, a: number, b: number, ease: (x: number) => number = (x) => x) {
  return ease(interpolate(t, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
}

export const ease = {
  out: Easing.out(Easing.cubic),
  inOut: Easing.inOut(Easing.cubic),
  in: Easing.in(Easing.quad),
  back: Easing.out(Easing.back(2)),
};

/** A springy pop from 0 to 1 starting at `at` (seconds). */
export function pop(t: number, at: number, dur = 0.35) {
  if (t < at) return 0;
  const x = Math.min(1, (t - at) / dur);
  return 1 - Math.exp(-6 * x) * Math.cos(9 * x);
}

export const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
export function lerp3(a: [number, number, number], b: [number, number, number], u: number): [number, number, number] {
  return [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
}
