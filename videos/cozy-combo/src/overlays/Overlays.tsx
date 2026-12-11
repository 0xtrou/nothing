// The 2D half of the video, built from @0xtrou/cozy-ui components: title card, HUD, manga cut-ins, the charge panel and the goal card.
import { Badge, Card, CardContent, CardDescription, CardHeader, CardTitle, Progress } from "@0xtrou/cozy-ui";
import type { CSSProperties, ReactNode } from "react";
import { CUES, SCENES, ease, lerp, pop, prog } from "../time";

const C = {
  page: "#F3E7C9",
  surface: "#FBF4E2",
  text: "#3B2618",
  outline: "#5A3A28",
  primary: "#B04A2C",
  primaryWall: "#8C3920",
  secondary: "#E9C77E",
  reward: "#E2A93A",
  rewardWall: "#B9832A",
  success: "#4F7330",
  sky: "#BFE3EE",
  info: "#5D7486",
};

/** Chunky outlined display text in the kit's font. */
export function Shout({ children, size, color = C.surface, stroke = C.outline, style }: { children: ReactNode; size: number; color?: string; stroke?: string; style?: CSSProperties }) {
  return (
    <div
      style={{
        fontFamily: '"Nunito", ui-rounded, sans-serif',
        fontWeight: 900,
        fontSize: size,
        lineHeight: 0.95,
        letterSpacing: size * 0.01,
        color,
        WebkitTextStroke: `${Math.max(3, size * 0.075)}px ${stroke}`,
        paintOrder: "stroke fill",
        textShadow: `0 ${size * 0.07}px 0 ${stroke}`,
        whiteSpace: "nowrap",
        ...style,
      }}
    >
      {children}
    </div>
  );
}

/** Speed lines: radial bursts for the charge panel, parallel streaks for cut-ins. */
function SpeedLines({ t, kind, color, w, h }: { t: number; kind: "radial" | "streak"; color: string; w: number; h: number }) {
  const n = kind === "radial" ? 64 : 26;
  const lines = [];
  for (let i = 0; i < n; i++) {
    const r = ((i * 7919) % 97) / 97;
    if (kind === "radial") {
      const a = (i / n) * Math.PI * 2 + r * 0.05;
      const inner = 0.28 + 0.12 * ((r * 13 + t * 9) % 1);
      const R = Math.hypot(w, h);
      const cx = w / 2;
      const cy = h / 2;
      const wid = 0.012 + r * 0.02;
      lines.push(
        <polygon
          key={i}
          points={`${cx + Math.cos(a - wid) * R} ${cy + Math.sin(a - wid) * R} ${cx + Math.cos(a) * R * inner} ${cy + Math.sin(a) * R * inner} ${cx + Math.cos(a + wid) * R} ${cy + Math.sin(a + wid) * R}`}
          fill={color}
        />,
      );
    } else {
      const y = r * h;
      const len = w * (0.2 + r * 0.4);
      const x = ((r * 5 + t * 3.5) % 1.6) * w - len;
      lines.push(<rect key={i} x={w - x - len} y={y} width={len} height={2 + r * 6} rx={3} fill={color} />);
    }
  }
  return (
    <svg width={w} height={h} style={{ position: "absolute", inset: 0 }}>
      {lines}
    </svg>
  );
}

/** Face portraits in the same toy style as the 3D characters. */
export function Face({ who, size, mood = "focus" }: { who: "momo" | "pip"; size: number; mood?: "focus" | "happy" }) {
  const hair = who === "momo" ? "#3B2618" : "#6B4226";
  return (
    <svg width={size} height={size} viewBox="0 0 200 200">
      {who === "momo" ? (
        <>
          <path d="M40 70 L52 10 L92 46 Z" fill={hair} stroke={C.outline} strokeWidth={6} strokeLinejoin="round" />
          <path d="M160 70 L148 10 L108 46 Z" fill={hair} stroke={C.outline} strokeWidth={6} strokeLinejoin="round" />
        </>
      ) : (
        <>
          <path d="M100 30 L100 6" stroke="#4F7330" strokeWidth={6} strokeLinecap="round" />
          <ellipse cx={118} cy={8} rx={18} ry={9} fill="#8DB84A" stroke={C.outline} strokeWidth={4} transform="rotate(-25 118 8)" />
          <ellipse cx={84} cy={10} rx={15} ry={8} fill="#8DB84A" stroke={C.outline} strokeWidth={4} transform="rotate(25 84 10)" />
        </>
      )}
      <circle cx={100} cy={110} r={82} fill="#F6D7B0" stroke={C.outline} strokeWidth={7} />
      <path d="M22 100 C 30 40, 170 40, 178 100 C 150 70, 50 70, 22 100 Z" fill={hair} stroke={C.outline} strokeWidth={6} strokeLinejoin="round" />
      {mood === "focus" ? (
        <>
          <path d="M52 92 L88 104" stroke={C.outline} strokeWidth={9} strokeLinecap="round" />
          <path d="M148 92 L112 104" stroke={C.outline} strokeWidth={9} strokeLinecap="round" />
          <ellipse cx={72} cy={122} rx={11} ry={10} fill="#2B1A10" />
          <ellipse cx={128} cy={122} rx={11} ry={10} fill="#2B1A10" />
          <circle cx={76} cy={118} r={4} fill="#fff" />
          <circle cx={132} cy={118} r={4} fill="#fff" />
          <path d="M86 160 Q100 152 114 160" stroke={C.outline} strokeWidth={6} fill="none" strokeLinecap="round" />
          <path d="M166 96 q8 14 0 22 q-8 -8 0 -22 Z" fill={C.sky} stroke={C.outline} strokeWidth={3} />
        </>
      ) : (
        <>
          <path d="M60 124 Q72 108 84 124" stroke="#2B1A10" strokeWidth={8} fill="none" strokeLinecap="round" />
          <path d="M116 124 Q128 108 140 124" stroke="#2B1A10" strokeWidth={8} fill="none" strokeLinecap="round" />
          <path d="M80 150 Q100 178 120 150 Z" fill={C.primaryWall} stroke={C.outline} strokeWidth={5} strokeLinejoin="round" />
        </>
      )}
      <ellipse cx={52} cy={146} rx={14} ry={8} fill="#F2A08C" />
      <ellipse cx={148} cy={146} rx={14} ry={8} fill="#F2A08C" />
    </svg>
  );
}

/* ---------- title ---------- */

export function TitleCard({ t, u, tall }: { t: number; u: number; tall: boolean }) {
  const [a, b] = SCENES.title;
  if (t > b + 0.3) return null;
  const inP = pop(t, a + 0.1, 0.5);
  const out = prog(t, b - 0.15, b + 0.25, ease.in);
  return (
    <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", pointerEvents: "none" }}>
      <div style={{ transform: `translateY(${out * -900 * u}px) scale(${0.6 + inP * 0.4}) rotate(${(1 - inP) * -6}deg)`, opacity: Math.min(1, inP * 1.5) }}>
        <Card style={{ width: 400, transform: `scale(${u * (tall ? 2.0 : 2.1)})`, transformOrigin: "center" }}>
          <CardHeader>
            <div style={{ display: "flex", gap: 8, marginBottom: 6 }}>
              <Badge variant="secondary" bounce>
                Episode 1
              </Badge>
              <Badge variant="success">Combo Cup</Badge>
            </div>
            <CardTitle style={{ fontSize: 44, fontWeight: 900, lineHeight: 1, color: C.primary }}>COZY FC</CardTitle>
            <CardDescription style={{ fontSize: 18 }}>The Meadow Combo · vs Pebble United</CardDescription>
          </CardHeader>
        </Card>
      </div>
    </div>
  );
}

/* ---------- HUD ---------- */

export function Hud({ t, u, tall }: { t: number; u: number; tall: boolean }) {
  if (t < SCENES.title[1] - 0.1 || (t > SCENES.charge[0] && t < SCENES.charge[1])) return null;
  const inP = prog(t, SCENES.title[1] - 0.1, SCENES.title[1] + 0.3, ease.back);
  const scored = t >= CUES.goal;
  const scoreBump = scored ? pop(t, CUES.goal, 0.4) : 0;
  const combo = t >= CUES.comboShot ? 3 : t >= CUES.comboSpin ? 2 : t >= CUES.comboPass ? 1 : 0;
  const comboAt = combo === 3 ? CUES.comboShot : combo === 2 ? CUES.comboSpin : CUES.comboPass;
  const comboPop = combo ? pop(t, comboAt, 0.35) : 0;
  const s = u * (tall ? 1.9 : 1.6);
  return (
    <div
      style={{
        position: "absolute",
        left: "50%",
        top: (tall ? 110 : 34) * u,
        transform: `translate(-50%, ${(1 - inP) * -200 * u}px) scale(${s})`,
        transformOrigin: "top center",
        display: "flex",
        alignItems: "center",
        gap: 10,
      }}
    >
      <Card style={{ padding: "8px 16px", flexDirection: "row", alignItems: "center", gap: 12, display: "flex" }}>
        <span style={{ fontWeight: 900, color: C.primary, fontSize: 18 }}>COZY FC</span>
        <span style={{ fontWeight: 900, fontSize: 24, color: C.text, display: "inline-block", transform: `scale(${1 + Math.max(0, scoreBump - 0.6) * 1.2})`, minWidth: 70, margin: "0 6px", textAlign: "center" }}>
          {scored ? 1 : 0} – 0
        </span>
        <span style={{ fontWeight: 900, color: C.info, fontSize: 18 }}>PEBBLE UTD</span>
      </Card>
      {combo > 0 && (
        <div style={{ transform: `scale(${0.4 + comboPop * 0.6})` }}>
          <Badge variant={combo === 3 ? "primary" : "secondary"} style={{ fontSize: 16, padding: "4px 12px" }}>
            COMBO ×{combo}
          </Badge>
        </div>
      )}
    </div>
  );
}

/* ---------- cut-ins ---------- */

export function CutIn({ t, at, title, sub, who, u, w, h, tall, color = C.primary, combo }: { t: number; at: number; title: string; sub: string; who: "momo" | "pip"; u: number; w: number; h: number; tall: boolean; color?: string; combo: number }) {
  const hold = 1.05;
  if (t < at - 0.05 || t > at + hold + 0.3) return null;
  const inP = prog(t, at, at + 0.22, ease.out);
  const outP = prog(t, at + hold, at + hold + 0.25, ease.in);
  const bandH = (tall ? 480 : 290) * u;
  const y = tall ? h * 0.7 : h * 0.76;
  const x = (1 - inP) * -w * 1.2 + outP * w * 1.2;
  const titleSize = (tall ? 92 : 118) * u;
  return (
    <div style={{ position: "absolute", left: -w * 0.1, top: y - bandH / 2, width: w * 1.2, height: bandH, transform: `translateX(${x}px) skewY(-6deg)`, overflow: "visible" }}>
      <div style={{ position: "absolute", inset: 0, background: color, borderTop: `${10 * u}px solid ${C.outline}`, borderBottom: `${10 * u}px solid ${C.outline}`, boxShadow: `0 ${14 * u}px 0 ${C.primaryWall}`, overflow: "hidden" }}>
        <SpeedLines t={t} kind="streak" color="rgba(251,244,226,0.35)" w={w} h={bandH} />
      </div>
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", gap: 36 * u, padding: `0 ${tall ? 40 * u + w * 0.1 : 140 * u + w * 0.1}px`, transform: "skewY(6deg)" }}>
        <div style={{ flex: "none", borderRadius: "50%", background: C.surface, border: `${8 * u}px solid ${C.outline}`, padding: 6 * u, transform: `rotate(${(1 - inP) * -30}deg)` }}>
          <Face who={who} size={(tall ? 220 : 230) * u} mood="focus" />
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 * u, minWidth: 0 }}>
          <div style={{ display: "flex", gap: 10, transform: `scale(${u * 2.2})`, transformOrigin: "left center" }}>
            <Badge variant="secondary">COMBO ×{combo}</Badge>
            <Badge variant="outline" style={{ background: C.surface }}>
              {sub}
            </Badge>
          </div>
          <Shout size={titleSize} color={C.surface} style={{ transform: `translateX(${(1 - inP) * 120 * u}px)` }}>
            {title}
          </Shout>
        </div>
      </div>
    </div>
  );
}

/* ---------- charge panel ---------- */

export function ChargePanel({ t, u, w, h, tall }: { t: number; u: number; w: number; h: number; tall: boolean }) {
  const [a, b] = SCENES.charge;
  if (t < a - 0.05 || t > b + 0.12) return null;
  const inP = prog(t, a, a + 0.18, ease.out);
  const out = prog(t, b - 0.05, b + 0.12);
  const charge = prog(t, a + 0.25, b - 0.2, ease.inOut);
  const shake = charge > 0.7 ? Math.sin(t * 120) * 6 * u * (charge - 0.7) * 3 : 0;
  const titleP = pop(t, CUES.comboShot, 0.4);
  const faceSize = (tall ? 620 : 520) * u;
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", clipPath: `circle(${inP * 120}% at 50% 50%)`, opacity: 1 - out }}>
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(circle at 50% 48%, #FFE7A8 0%, ${C.reward} 38%, ${C.primary} 100%)` }} />
      <SpeedLines t={t} kind="radial" color="rgba(251,244,226,0.55)" w={w} h={h} />
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: (tall ? 60 : 24) * u,
          transform: `translate(${shake}px, ${-shake}px)`,
        }}
      >
        <div style={{ borderRadius: "50%", background: C.surface, border: `${12 * u}px solid ${C.outline}`, boxShadow: `0 ${18 * u}px 0 ${C.primaryWall}`, transform: `scale(${0.9 + charge * 0.12})` }}>
          <Face who="momo" size={faceSize * (tall ? 1 : 0.62)} mood="focus" />
        </div>
        <div style={{ transform: `scale(${titleP}) rotate(-4deg)`, textAlign: "center" }}>
          <Shout size={(tall ? 128 : 112) * u} color={C.surface}>
            SUNSET
          </Shout>
          <Shout size={(tall ? 128 : 112) * u} color="#FFE7A8">
            METEOR SHOT!!
          </Shout>
        </div>
        <div style={{ width: (tall ? 820 : 900) * u, display: "flex", alignItems: "center", gap: 18 * u }}>
          <div style={{ transform: `scale(${u * 2})`, transformOrigin: "left center", width: `${100 / (u * 2)}%`, flex: "none" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <Badge variant="secondary">POWER</Badge>
              <div style={{ flex: 1 }}>
                <Progress value={Math.round(charge * 100)} tone="reward" />
              </div>
              <Badge variant={charge > 0.98 ? "success" : "outline"} style={{ background: charge > 0.98 ? undefined : C.surface, minWidth: 54, justifyContent: "center" }}>
                {Math.round(charge * 100)}%
              </Badge>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- impact flash ---------- */

export function Flash({ t }: { t: number }) {
  const f = Math.max(0, 1 - Math.abs(t - CUES.shot) / 0.1) * 0.85 + Math.max(0, 1 - (t - CUES.net) / 0.22) * (t >= CUES.net ? 0.6 : 0);
  if (f <= 0.01) return null;
  return <div style={{ position: "absolute", inset: 0, background: "#FFF6DC", opacity: f, mixBlendMode: "screen" }} />;
}

/* ---------- goal ---------- */

function Confetti({ t, w, h, u }: { t: number; w: number; h: number; u: number }) {
  const since = t - CUES.goal;
  if (since < 0) return null;
  const bits = [];
  const colours = [C.primary, C.reward, C.sky, "#8DB84A", C.surface, C.secondary];
  for (let i = 0; i < 90; i++) {
    const r = ((i * 2654435761) % 1000) / 1000;
    const r2 = ((i * 40503) % 997) / 997;
    const side = i % 2 ? 1 : -1;
    const vx = side * (0.18 + r * 0.42) * w;
    const vy = -(0.6 + r2 * 0.7) * h;
    const x = w / 2 + side * w * 0.42 * -1 + vx * since * 0.9;
    const y = h * 0.95 + vy * since + 0.9 * h * since * since;
    const rot = since * (200 + r * 500) * side;
    bits.push(<div key={i} style={{ position: "absolute", left: x, top: y, width: (24 + r * 26) * u, height: (14 + r2 * 14) * u, background: colours[i % colours.length], borderRadius: 3 * u, transform: `rotate(${rot}deg)`, border: `${2 * u}px solid ${C.outline}` }} />);
  }
  return <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>{bits}</div>;
}

export function GoalCard({ t, u, w, h, tall }: { t: number; u: number; w: number; h: number; tall: boolean }) {
  if (t < CUES.goal) return null;
  const letters = "GOAL!".split("");
  const card = pop(t, CUES.goal + 0.45, 0.45);
  const tag = prog(t, 9.2, 9.5, ease.out);
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <Confetti t={t} w={w} h={h} u={u} />
      <div style={{ position: "absolute", left: 0, right: 0, top: tall ? h * 0.26 : h * 0.14, display: "flex", justifyContent: "center", gap: 6 * u }}>
        {letters.map((ch, i) => {
          const p = pop(t, CUES.goal + i * 0.06, 0.4);
          const bob = Math.sin((t - CUES.goal) * 8 - i * 0.8) * 10 * u * Math.min(1, (t - CUES.goal) * 2);
          return (
            <div key={i} style={{ transform: `translateY(${(1 - p) * 220 * u + bob}px) scale(${p}) rotate(${(i - 2) * 4}deg)` }}>
              <Shout size={(tall ? 260 : 250) * u} color={i % 2 ? C.reward : C.surface}>
                {ch}
              </Shout>
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", left: "50%", top: tall ? h * 0.58 : h * 0.64, transform: `translate(-50%, 0) scale(${card * u * (tall ? 2.0 : 1.7)})`, transformOrigin: "top center" }}>
        <Card style={{ padding: "14px 22px", minWidth: 380 }}>
          <CardContent style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10, padding: 0 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <Face who="momo" size={64} mood="happy" />
              <div>
                <CardTitle style={{ fontSize: 26, fontWeight: 900 }}>Momo scores!</CardTitle>
                <CardDescription style={{ fontSize: 14 }}>Petal Pass → Teacup Spin → Sunset Meteor</CardDescription>
              </div>
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <Badge variant="secondary" bounce>
                COMBO ×3
              </Badge>
              <Badge variant="success">+300</Badge>
              <Badge variant="primary">COZY FC 1 – 0</Badge>
            </div>
          </CardContent>
        </Card>
      </div>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: (tall ? 120 : 34) * u,
          display: "flex",
          justifyContent: "center",
          opacity: tag,
          transform: `translateY(${lerp(30, 0, tag) * u}px) scale(${u * (tall ? 1.9 : 1.5)})`,
          transformOrigin: "bottom center",
        }}
      >
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <Badge variant="outline" style={{ background: C.surface }}>
            made with @0xtrou/cozy-ui
          </Badge>
          <Badge variant="secondary">npm i @0xtrou/cozy-ui</Badge>
        </div>
      </div>
    </div>
  );
}
