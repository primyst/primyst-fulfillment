import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import {
  Bell,
  BarChart3,
  Boxes,
  Check,
  CheckCircle2,
  ClipboardList,
  CreditCard,
  LayoutDashboard,
  PackageCheck,
  Plus,
  Search,
  Users,
} from "lucide-react";

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1350;
export const DURATION = 30 * FPS;

/* ------------------------------------------------------------------ */
/*  Look: same palette and type as the original piece                  */
/* ------------------------------------------------------------------ */
const bg = "#f7f8fa";
const ink = "#101828";
const muted = "#667085";
const line = "#e4e7ec";
const blue = "#155eef";
const blueSoft = "#eef4ff";
const white = "#ffffff";
const green = "#027a48";
const greenSoft = "#ecfdf3";
const amber = "#c2410c";
const amberSoft = "#fff7ed";
const FONT = "Inter, Arial, sans-serif";

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */
const E = Easing.bezier(0.22, 1, 0.36, 1);
const EIO = Easing.bezier(0.45, 0, 0.15, 1);

// 0 -> 1 between frames a and b
const prog = (
  f: number,
  a: number,
  b: number,
  e: (t: number) => number = E
) =>
  interpolate(f, [a, b], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: e,
  });
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const fmt = (n: number) =>
  String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
const usd = (n: number) => "$" + fmt(n) + ".00";
const typed = (s: string, f: number, start: number, per = 1.3) =>
  s.slice(0, Math.max(0, Math.min(s.length, Math.floor((f - start) / per))));
const press = (f: number, c: number) => (f >= c - 2 && f <= c + 7 ? 1 : 0);

type IconType = typeof Boxes;
type Tone = "green" | "amber" | "blue" | "slate";
type Page = "overview" | "orders" | "payments" | "inventory" | "fulfilment";
type Cur = { x: number; y: number };

/* ------------------------------------------------------------------ */
/*  The story, in frames (30fps). Everything below is driven by these. */
/* ------------------------------------------------------------------ */
const T = {
  navOrders: 95,
  newOrder: 125,
  customerClick: 152,
  createClick: 232,
  navPayments: 290,
  recordClick: 322,
  confirmClick: 372,
  navInventory: 448,
  navFulfil: 598,
  navOverview: 748,
};
const CLICKS = [95, 125, 152, 232, 290, 322, 372, 448, 598, 748];
const DRAGS: [number, number][] = [
  [640, 668],
  [690, 716],
];

const APP_W = 1280;
const APP_H = 800;
const VX = 540;
const VY = 760;
const NAV_Y = (i: number) => 110 + i * 52;

// Cursor path: [frame, x, y] in app coordinates
const CUR: [number, number, number][] = [
  [0, 1180, 760],
  [28, 900, 560],
  [62, 560, 330],
  [92, 110, 184],
  [96, 110, 184],
  [122, 1172, 120],
  [126, 1172, 120],
  [150, 1050, 144],
  [154, 1050, 144],
  [215, 1060, 330],
  [228, 1050, 744],
  [234, 1050, 744],
  [262, 640, 380],
  [286, 110, 236],
  [292, 110, 236],
  [318, 1160, 242],
  [324, 1160, 242],
  [348, 760, 360],
  [368, 904, 592],
  [374, 904, 592],
  [400, 700, 330],
  [444, 110, 288],
  [450, 110, 288],
  [474, 720, 330],
  [540, 720, 470],
  [594, 110, 340],
  [600, 110, 340],
  [636, 369, 262],
  [640, 369, 262],
  [668, 623, 262],
  [690, 623, 262],
  [716, 877, 262],
  [722, 877, 262],
  [744, 110, 132],
  [750, 110, 132],
  [786, 700, 440],
  [826, 700, 440],
];

// Camera: [frame, focus x, focus y, zoom] in app coordinates
const CAM: [number, number, number, number][] = [
  [0, 640, 400, 0.8],
  [75, 640, 400, 0.86],
  [100, 520, 300, 1.05],
  [124, 900, 240, 1.25],
  [150, 1030, 380, 1.45],
  [210, 1030, 520, 1.5],
  [232, 1040, 640, 1.55],
  [260, 760, 290, 1.4],
  [290, 520, 300, 1.1],
  [322, 930, 300, 1.3],
  [345, 750, 420, 1.5],
  [376, 790, 470, 1.5],
  [400, 900, 270, 1.4],
  [450, 520, 320, 1.1],
  [480, 740, 380, 1.4],
  [530, 760, 420, 1.45],
  [598, 520, 320, 1.1],
  [624, 640, 330, 1.15],
  [650, 560, 330, 1.35],
  [700, 820, 330, 1.35],
  [726, 740, 340, 1.1],
  [752, 520, 320, 1.1],
  [790, 700, 420, 1.3],
  [826, 640, 400, 0.9],
  [900, 640, 400, 0.84],
];

const curAt = (f: number): Cur => {
  if (f <= CUR[0][0]) return { x: CUR[0][1], y: CUR[0][2] };
  for (let i = 0; i < CUR.length - 1; i++) {
    const a = CUR[i];
    const b = CUR[i + 1];
    if (f <= b[0]) {
      const t = EIO((f - a[0]) / (b[0] - a[0]));
      const dx = b[1] - a[1];
      const dy = b[2] - a[2];
      const dist = Math.hypot(dx, dy);
      const arc = dist < 1 ? 0 : Math.sin(Math.PI * t) * Math.min(40, dist * 0.08);
      const nx = dist < 1 ? 0 : -dy / dist;
      const ny = dist < 1 ? 0 : dx / dist;
      return { x: a[1] + dx * t + nx * arc, y: a[2] + dy * t + ny * arc };
    }
  }
  const l = CUR[CUR.length - 1];
  return { x: l[1], y: l[2] };
};

const camAt = (f: number) => {
  let x = CAM[0][1];
  let y = CAM[0][2];
  let s = CAM[0][3];
  if (f > CAM[0][0]) {
    x = CAM[CAM.length - 1][1];
    y = CAM[CAM.length - 1][2];
    s = CAM[CAM.length - 1][3];
    for (let i = 0; i < CAM.length - 1; i++) {
      const a = CAM[i];
      const b = CAM[i + 1];
      if (f <= b[0]) {
        const t = EIO((f - a[0]) / (b[0] - a[0]));
        x = lerp(a[1], b[1], t);
        y = lerp(a[2], b[2], t);
        s = lerp(a[3], b[3], t);
        break;
      }
    }
  }
  // keep the window filling the frame sideways when zoomed in
  if (s >= 1) {
    const half = VX / s;
    x = Math.min(Math.max(x, half - 40), APP_W - half + 40);
  } else {
    x = APP_W / 2;
  }
  return { x, y, s };
};

const PAGES: { f: number; page: Page }[] = [
  { f: 0, page: "overview" },
  { f: T.navOrders + 2, page: "orders" },
  { f: T.navPayments + 2, page: "payments" },
  { f: T.navInventory + 2, page: "inventory" },
  { f: T.navFulfil + 2, page: "fulfilment" },
  { f: T.navOverview + 2, page: "overview" },
];
const pageAt = (f: number) => {
  let c = PAGES[0];
  for (const p of PAGES) if (f >= p.f) c = p;
  return { page: c.page, start: c.f };
};

/* ------------------------------------------------------------------ */
/*  Small building blocks                                              */
/* ------------------------------------------------------------------ */
const Box: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  r?: number;
  bg?: string;
  border?: string;
  shadow?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}> = ({ x, y, w, h, r = 16, bg = white, border = line, shadow, style, children }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      width: w,
      height: h,
      borderRadius: r,
      background: bg,
      border: border ? `1px solid ${border}` : "none",
      boxShadow: shadow,
      boxSizing: "border-box",
      ...style,
    }}
  >
    {children}
  </div>
);

const Txt: React.FC<{
  x: number;
  y: number;
  size?: number;
  weight?: number;
  color?: string;
  w?: number;
  align?: "left" | "right" | "center";
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({ x, y, size = 13, weight = 500, color = ink, w, align = "left", style, children }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      width: w,
      textAlign: align,
      fontSize: size,
      fontWeight: weight,
      color,
      whiteSpace: "nowrap",
      lineHeight: 1.2,
      ...style,
    }}
  >
    {children}
  </div>
);

const Chip: React.FC<{
  tone: Tone;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ tone, children, style }) => {
  const m: Record<Tone, [string, string]> = {
    green: [greenSoft, green],
    amber: [amberSoft, amber],
    blue: [blueSoft, blue],
    slate: ["#f2f4f7", "#475467"],
  };
  return (
    <span
      style={{
        display: "inline-block",
        fontSize: 11,
        fontWeight: 600,
        padding: "5px 10px",
        borderRadius: 99,
        background: m[tone][0],
        color: m[tone][1],
        whiteSpace: "nowrap",
        ...style,
      }}
    >
      {children}
    </span>
  );
};

const PageTitle: React.FC<{ title: string; sub: string }> = ({ title, sub }) => (
  <>
    <Txt x={252} y={96} size={26} weight={800}>
      {title}
    </Txt>
    <Txt x={252} y={132} size={13} color={muted}>
      {sub}
    </Txt>
  </>
);

const TableHead: React.FC<{ cols: [string, number][] }> = ({ cols }) => (
  <>
    <Box
      x={252}
      y={168}
      w={996}
      h={44}
      r={16}
      bg="#f9fafb"
      style={{ borderBottomLeftRadius: 0, borderBottomRightRadius: 0 }}
    />
    {cols.map(([label, x]) => (
      <Txt key={label} x={252 + x} y={184} size={11} weight={600} color={muted}>
        {label}
      </Txt>
    ))}
  </>
);

const Toast: React.FC<{
  f: number;
  a: number;
  b: number;
  title: string;
  sub: string;
}> = ({ f, a, b, title, sub }) => {
  const p = prog(f, a, a + 14) * (1 - prog(f, b, b + 12));
  if (p <= 0.001) return null;
  return (
    <Box
      x={520}
      y={84}
      w={344}
      h={64}
      r={14}
      shadow="0 18px 50px rgba(16,24,40,.18)"
      style={{ opacity: p, transform: `translateY(${(1 - p) * -18}px)`, zIndex: 20 }}
    >
      <div
        style={{
          position: "absolute",
          left: 16,
          top: 16,
          width: 32,
          height: 32,
          borderRadius: 16,
          background: greenSoft,
          display: "grid",
          placeItems: "center",
        }}
      >
        <Check size={17} color={green} strokeWidth={3} />
      </div>
      <Txt x={62} y={14} size={13} weight={700}>
        {title}
      </Txt>
      <Txt x={62} y={34} size={11} color={muted}>
        {sub}
      </Txt>
    </Box>
  );
};


/* ------------------------------------------------------------------ */
/*  Pages                                                              */
/* ------------------------------------------------------------------ */
const PageShell: React.FC<{ lf: number; children: React.ReactNode }> = ({ lf, children }) => {
  const t = prog(lf, 0, 14);
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: APP_W,
        height: APP_H,
        opacity: t,
        transform: `translateY(${(1 - t) * 14}px)`,
      }}
    >
      {children}
    </div>
  );
};

/* ---------- Overview ---------- */
const WEEK = [18, 22, 19, 26, 24, 29];
const OV_BASE = [
  { id: "AK-1048", c: "Northstar Stores", s: "Ready", tone: "green" as Tone },
  { id: "AK-1047", c: "Mason & Co.", s: "Processing", tone: "amber" as Tone },
  { id: "AK-1046", c: "Greenline Market", s: "Dispatched", tone: "slate" as Tone },
  { id: "AK-1045", c: "Eastgate Wholesale", s: "Dispatched", tone: "slate" as Tone },
];

const OverviewPage: React.FC<{ f: number; lf: number; final: boolean }> = ({ f, lf, final }) => {
  const k = final ? prog(f, 758, 800, EIO) : 0;
  const glow = Math.sin(Math.PI * k);
  const kpis: { label: string; Icon: IconType; value: string; detail: string }[] = [
    { label: "Active orders", Icon: ClipboardList, value: String(Math.round(lerp(128, 129, k))), detail: "orders in progress" },
    { label: "Payments recorded", Icon: CreditCard, value: "$" + fmt(lerp(184300, 189316, k)), detail: "this month" },
    { label: "Units in stock", Icon: Boxes, value: fmt(lerp(2481, 2387, k)), detail: "across the warehouse" },
    { label: "Ready to dispatch", Icon: PackageCheck, value: String(Math.round(lerp(42, 43, k))), detail: "orders waiting" },
  ];

  // chart
  const today = final ? 32 : 31;
  const vals = [...WEEK, today];
  const pts = vals.map((v, i) => [24 + i * (548 / 6), 210 - ((v - 10) / 26) * 140]);
  const d = pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" ");
  const area = d + ` L${pts[6][0].toFixed(1)} 210 L24 210 Z`;
  const draw = prog(lf, 8, 50, EIO);
  const last = pts[6];
  const phase = final && f >= 770 ? ((f - 770) % 40) / 40 : -1;

  // recent orders
  const p = final ? prog(f, 764, 782) : 0;
  const rows = [
    { id: "AK-1049", c: "Harbour Fresh Market", s: "Ready", tone: "green" as Tone },
    ...OV_BASE,
  ];

  // activity
  const act = final
    ? [
        ["Order AK-1049 created", "09:12"],
        ["Payment recorded", "$5,016.00 · 09:14"],
        ["Stock reserved", "94 units · 09:14"],
        ["Ready to dispatch", "09:31"],
      ]
    : [
        ["AK-1046 dispatched", "08:05"],
        ["Payment recorded", "AK-1045 · 08:20"],
        ["AK-1047 moved to packing", "08:30"],
        ["AK-1048 ready", "08:41"],
      ];
  const lineP = final ? prog(f, 772, 826, EIO) : prog(lf, 24, 60, EIO);

  return (
    <PageShell lf={lf}>
      <PageTitle title="Operations overview" sub="Everything happening across the business." />
      <Box x={1168} y={98} w={80} h={32} r={8}>
        <Txt x={0} y={9} w={80} align="center" size={11}>
          Today
        </Txt>
      </Box>

      {kpis.map(({ label, Icon, value, detail }, i) => (
        <Box
          key={label}
          x={252 + i * 255}
          y={176}
          w={231}
          h={132}
          r={14}
          shadow={glow > 0.01 ? `0 0 0 ${2 * glow}px rgba(21,94,239,${0.35 * glow})` : undefined}
        >
          <div
            style={{
              position: "absolute",
              left: 16,
              top: 16,
              width: 34,
              height: 34,
              borderRadius: 10,
              background: blueSoft,
              display: "grid",
              placeItems: "center",
            }}
          >
            <Icon size={17} color={blue} />
          </div>
          <Txt x={16} y={62} size={12} color={muted}>
            {label}
          </Txt>
          <Txt x={16} y={78} size={28} weight={800}>
            {value}
          </Txt>
          <Txt x={16} y={114} size={11} color={muted}>
            {detail}
          </Txt>
        </Box>
      ))}

      <Box x={252} y={332} w={596} h={262} r={14}>
        <Txt x={24} y={20} size={14} weight={700}>
          Orders this week
        </Txt>
        <Txt x={24} y={40} size={11} color={muted}>
          New orders per day
        </Txt>
        <svg
          width={596}
          height={262}
          viewBox="0 0 596 262"
          style={{ position: "absolute", left: 0, top: 0 }}
        >
          <defs>
            <linearGradient id="areaG" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={blue} stopOpacity="0.18" />
              <stop offset="1" stopColor={blue} stopOpacity="0" />
            </linearGradient>
          </defs>
          {[0, 1, 2, 3].map((g) => (
            <line key={g} x1={24} x2={572} y1={70 + g * 46.6} y2={70 + g * 46.6} stroke={line} strokeWidth={1} />
          ))}
          <path d={area} fill="url(#areaG)" opacity={draw} />
          <path
            d={d}
            fill="none"
            stroke={blue}
            strokeWidth={3}
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={1 - draw}
          />
          {phase >= 0 && (
            <circle cx={last[0]} cy={last[1]} r={6 + 16 * phase} fill="none" stroke={blue} strokeWidth={2} opacity={1 - phase} />
          )}
          <circle cx={last[0]} cy={last[1]} r={5} fill={blue} stroke={white} strokeWidth={3} opacity={draw > 0.95 ? 1 : 0} />
        </svg>
        {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day, i) => (
          <Txt key={day} x={24 + i * (548 / 6) - 12} y={224} size={11} color={muted} w={24} align="center">
            {day}
          </Txt>
        ))}
        {final && (
          <Box
            x={last[0] - 110}
            y={last[1] - 44}
            w={124}
            h={30}
            r={99}
            bg={ink}
            border=""
            style={{ opacity: prog(f, 776, 790) }}
          >
            <Txt x={0} y={8} w={124} align="center" size={11} weight={600} color={white}>
              32 orders today
            </Txt>
          </Box>
        )}
      </Box>

      <Box x={872} y={332} w={376} h={262} r={14}>
        <Txt x={20} y={20} size={14} weight={700}>
          Recent orders
        </Txt>
        <Txt x={316} y={22} size={11} color={blue}>
          View all
        </Txt>
        {rows.map((r, i) => {
          const y = 64 + (i - 1) * 48 + 48 * p;
          const op = i === 0 ? p : i === 4 ? 1 - p : 1;
          if (op <= 0.001) return null;
          return (
            <div
              key={r.id}
              style={{
                position: "absolute",
                left: 20,
                right: 20,
                top: y,
                height: 48,
                opacity: op,
                borderTop: i === 1 && p < 0.5 ? "none" : `1px solid ${line}`,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <div>
                <div style={{ fontSize: 12, fontWeight: 700 }}>{r.id}</div>
                <div style={{ fontSize: 11, color: muted, marginTop: 3 }}>{r.c}</div>
              </div>
              <Chip tone={r.tone}>{r.s}</Chip>
            </div>
          );
        })}
      </Box>

      <Box x={252} y={618} w={996} h={150} r={14}>
        <Txt x={24} y={18} size={14} weight={700}>
          Today’s activity
        </Txt>
        <div
          style={{
            position: "absolute",
            left: 30,
            top: 76,
            width: 3 * 240 * lineP,
            height: 2,
            background: final ? blue : line,
          }}
        />
        {act.map(([a, b], i) => {
          const op = final ? prog(f, 772 + i * 12, 790 + i * 12) : prog(lf, 24 + i * 6, 38 + i * 6);
          return (
            <div key={i} style={{ opacity: op }}>
              <div
                style={{
                  position: "absolute",
                  left: 24 + i * 240,
                  top: 70,
                  width: 14,
                  height: 14,
                  borderRadius: 7,
                  background: final ? blue : "#d0d5dd",
                  border: `3px solid ${white}`,
                  boxShadow: `0 0 0 1px ${final ? blue : line}`,
                  boxSizing: "content-box",
                }}
              />
              <Txt x={24 + i * 240} y={98} size={13} weight={700}>
                {a}
              </Txt>
              <Txt x={24 + i * 240} y={118} size={11} color={muted}>
                {b}
              </Txt>
            </div>
          );
        })}
      </Box>
    </PageShell>
  );
};

/* ---------- Orders ---------- */
const ORDERS_BASE = [
  { id: "AK-1048", c: "Northstar Stores", n: "3 items", t: "$2,310.00", s: "Ready", tone: "green" as Tone },
  { id: "AK-1047", c: "Mason & Co.", n: "2 items", t: "$1,845.00", s: "Processing", tone: "amber" as Tone },
  { id: "AK-1046", c: "Greenline Market", n: "5 items", t: "$4,120.00", s: "Dispatched", tone: "slate" as Tone },
  { id: "AK-1045", c: "Eastgate Wholesale", n: "2 items", t: "$980.00", s: "Dispatched", tone: "slate" as Tone },
  { id: "AK-1044", c: "Riverside Foods", n: "4 items", t: "$3,275.00", s: "Dispatched", tone: "slate" as Tone },
];

const OrderRow: React.FC<{
  y: number;
  id: string;
  c: string;
  n: string;
  t: string;
  s: string;
  tone: Tone;
  flash?: number;
  opacity?: number;
}> = ({ y, id, c, n, t, s, tone, flash = 0, opacity = 1 }) => (
  <div
    style={{
      position: "absolute",
      left: 252,
      top: y,
      width: 996,
      height: 60,
      opacity,
      borderTop: `1px solid ${line}`,
      background: flash > 0 ? `rgba(21,94,239,${0.07 * flash})` : "transparent",
    }}
  >
    <Txt x={28} y={22} size={13} weight={700}>
      {id}
    </Txt>
    <Txt x={150} y={22} size={13}>
      {c}
    </Txt>
    <Txt x={400} y={22} size={13} color={muted}>
      {n}
    </Txt>
    <Txt x={540} y={22} size={13} weight={600}>
      {t}
    </Txt>
    <div style={{ position: "absolute", left: 720, top: 16 }}>
      <Chip tone={tone}>{s}</Chip>
    </div>
  </div>
);

const ITEMS = [
  { name: "Rice, 50kg bag", sub: "40 × $48.00", amt: "$1,920.00", at: 190 },
  { name: "Cooking oil, 25L", sub: "24 × $64.00", amt: "$1,536.00", at: 200 },
  { name: "Sugar, 50kg bag", sub: "30 × $52.00", amt: "$1,560.00", at: 210 },
];

const OrdersPage: React.FC<{ f: number; lf: number; cur: Cur }> = ({ f, lf, cur }) => {
  const newP = prog(f, 252, 274);
  const flash = 1 - prog(f, 262, 304);
  const open = prog(f, 127, 150) * (1 - prog(f, 238, 256));
  const hoverBtn = cur.x > 1096 && cur.x < 1248 && cur.y > 99 && cur.y < 141;
  const btnPress = press(f, T.newOrder);
  const typedName = typed("Harbour Fresh Market", f, 158, 1.3);
  const focused = f >= T.customerClick - 2 && f < 240;
  const caret = Math.floor(f / 8) % 2 === 0;
  const total = prog(f, 212, 232, EIO) * 5016;
  const createPress = press(f, T.createClick);
  const dx = (1 - open) * 460;

  return (
    <PageShell lf={lf}>
      <PageTitle title="Orders" sub="All customer orders and their status." />
      <div
        style={{
          position: "absolute",
          left: 1096,
          top: 99,
          width: 152,
          height: 42,
          borderRadius: 10,
          background: hoverBtn || btnPress ? "#0f4fd1" : blue,
          color: white,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 8,
          fontSize: 13,
          fontWeight: 700,
          transform: `scale(${1 - 0.05 * btnPress})`,
        }}
      >
        <Plus size={16} color={white} strokeWidth={3} />
        New order
      </div>

      <Box x={252} y={168} w={996} h={590} r={16} />
      <TableHead
        cols={[
          ["Order", 28],
          ["Customer", 150],
          ["Items", 400],
          ["Total", 540],
          ["Status", 720],
        ]}
      />
      <div
        style={{
          position: "absolute",
          left: 252,
          top: 212,
          width: 996,
          height: 546,
          overflow: "hidden",
        }}
      >
        <div style={{ position: "absolute", left: -252, top: -212 }}>
          {newP > 0.001 && (
            <OrderRow
              y={212}
              id="AK-1049"
              c="Harbour Fresh Market"
              n="3 items"
              t="$5,016.00"
              s="Awaiting payment"
              tone="amber"
              flash={flash}
              opacity={newP}
            />
          )}
          {ORDERS_BASE.map((r, i) => (
            <OrderRow key={r.id} y={212 + i * 60 + 60 * newP} {...r} />
          ))}
        </div>
      </div>

      {open > 0.001 && (
        <>
          <div
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              width: APP_W,
              height: APP_H,
              background: `rgba(16,24,40,${0.34 * open})`,
            }}
          />
          <div
            style={{
              position: "absolute",
              left: 820,
              top: 0,
              width: 460,
              height: APP_H,
              background: white,
              borderLeft: `1px solid ${line}`,
              boxShadow: "-30px 0 80px rgba(16,24,40,.18)",
              transform: `translateX(${dx}px)`,
            }}
          >
            <Txt x={32} y={34} size={20} weight={800}>
              New order
            </Txt>
            <Txt x={32} y={64} size={12} color={muted}>
              Create an order for a customer.
            </Txt>

            <Txt x={32} y={96} size={12} weight={600} color={muted}>
              Customer
            </Txt>
            <Box
              x={32}
              y={118}
              w={396}
              h={52}
              r={12}
              border={focused ? blue : "#d0d5dd"}
              shadow={focused ? "0 0 0 4px rgba(21,94,239,.14)" : undefined}
            >
              <Txt x={16} y={17} size={15} color={typedName ? ink : "#98a2b3"}>
                {typedName || "Select customer"}
                {focused && caret && typedName.length < 20 ? "|" : ""}
              </Txt>
            </Box>

            <Txt x={32} y={196} size={12} weight={600} color={muted}>
              Items
            </Txt>
            {ITEMS.map((it, i) => {
              const p = prog(f, it.at, it.at + 14);
              return (
                <Box
                  key={it.name}
                  x={32}
                  y={222 + i * 68}
                  w={396}
                  h={60}
                  r={12}
                  bg="#fcfcfd"
                  style={{ opacity: p, transform: `translateY(${(1 - p) * 12}px)` }}
                >
                  <Txt x={16} y={12} size={13} weight={700}>
                    {it.name}
                  </Txt>
                  <Txt x={16} y={34} size={11} color={muted}>
                    {it.sub}
                  </Txt>
                  <Txt x={0} y={22} size={13} weight={700} w={380} align="right">
                    {it.amt}
                  </Txt>
                </Box>
              );
            })}

            <Box x={32} y={440} w={396} h={84} r={14} bg={blueSoft} border="">
              <Txt x={18} y={16} size={12} color={muted}>
                Order total
              </Txt>
              <Txt x={18} y={38} size={28} weight={800} color={blue}>
                {usd(total)}
              </Txt>
            </Box>

            {[
              ["Payment terms", "Pay before dispatch"],
              ["Fulfil from", "Main warehouse"],
            ].map(([a, b], i) => (
              <div
                key={a}
                style={{
                  position: "absolute",
                  left: 32,
                  top: 548 + i * 52,
                  width: 396,
                  height: 44,
                  borderBottom: `1px solid ${line}`,
                }}
              >
                <Txt x={0} y={14} size={12} color={muted}>
                  {a}
                </Txt>
                <Txt x={0} y={14} size={13} weight={600} w={396} align="right">
                  {b}
                </Txt>
              </div>
            ))}

            <div
              style={{
                position: "absolute",
                left: 32,
                top: 720,
                width: 396,
                height: 48,
                borderRadius: 12,
                background: createPress ? "#0f4fd1" : blue,
                color: white,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 14,
                fontWeight: 700,
                transform: `scale(${1 - 0.03 * createPress})`,
              }}
            >
              Create order
            </div>
          </div>
        </>
      )}
    </PageShell>
  );
};

/* ---------- Payments ---------- */
const PAY_BASE = [
  { id: "AK-1048", c: "Northstar Stores", a: "$2,310.00", m: "Bank transfer" },
  { id: "AK-1047", c: "Mason & Co.", a: "$1,845.00", m: "Card" },
  { id: "AK-1046", c: "Greenline Market", a: "$4,120.00", m: "Bank transfer" },
  { id: "AK-1045", c: "Eastgate Wholesale", a: "$980.00", m: "Cash" },
];

const PaymentsPage: React.FC<{ f: number; lf: number; cur: Cur }> = ({ f, lf, cur }) => {
  const paid = f >= 380;
  const flash = paid ? 1 - prog(f, 380, 420) : 0;
  const open = prog(f, 325, 342) * (1 - prog(f, 376, 392));
  const btnHover = cur.x > 1090 && cur.x < 1230 && cur.y > 224 && cur.y < 260;
  const recPress = press(f, T.recordClick);
  const confPress = press(f, T.confirmClick);
  const ref = typed("TRF-20481", f, 346, 2);
  const btnOp = 1 - prog(f, 376, 388);

  return (
    <PageShell lf={lf}>
      <PageTitle title="Payments" sub="Money in, matched to the orders it belongs to." />
      <Box x={252} y={168} w={996} h={590} r={16} />
      <TableHead
        cols={[
          ["Order", 28],
          ["Customer", 140],
          ["Amount", 380],
          ["Method", 560],
          ["Status", 720],
        ]}
      />
      <div
        style={{
          position: "absolute",
          left: 252,
          top: 212,
          width: 996,
          height: 60,
          borderTop: `1px solid ${line}`,
          background: flash > 0 ? `rgba(2,122,72,${0.08 * flash})` : "transparent",
        }}
      >
        <Txt x={28} y={22} size={13} weight={700}>
          AK-1049
        </Txt>
        <Txt x={140} y={22} size={13}>
          Harbour Fresh Market
        </Txt>
        <Txt x={380} y={22} size={13} weight={600}>
          $5,016.00
        </Txt>
        <Txt x={560} y={22} size={13} color={paid ? ink : muted}>
          {paid ? "Bank transfer" : "—"}
        </Txt>
        <div style={{ position: "absolute", left: 720, top: 16 }}>
          <Chip tone={paid ? "green" : "amber"}>{paid ? "Paid" : "Awaiting payment"}</Chip>
        </div>
        {btnOp > 0.01 && (
          <div
            style={{
              position: "absolute",
              left: 838,
              top: 12,
              width: 140,
              height: 36,
              borderRadius: 9,
              background: btnHover || recPress ? "#0f4fd1" : blue,
              color: white,
              fontSize: 12,
              fontWeight: 700,
              display: "grid",
              placeItems: "center",
              opacity: btnOp,
              transform: `scale(${1 - 0.05 * recPress})`,
            }}
          >
            Record payment
          </div>
        )}
      </div>
      {PAY_BASE.map((r, i) => (
        <div
          key={r.id}
          style={{
            position: "absolute",
            left: 252,
            top: 272 + i * 60,
            width: 996,
            height: 60,
            borderTop: `1px solid ${line}`,
          }}
        >
          <Txt x={28} y={22} size={13} weight={700}>
            {r.id}
          </Txt>
          <Txt x={140} y={22} size={13}>
            {r.c}
          </Txt>
          <Txt x={380} y={22} size={13} weight={600}>
            {r.a}
          </Txt>
          <Txt x={560} y={22} size={13} color={muted}>
            {r.m}
          </Txt>
          <div style={{ position: "absolute", left: 720, top: 16 }}>
            <Chip tone="green">Paid</Chip>
          </div>
        </div>
      ))}

      {open > 0.001 && (
        <>
          <div
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              width: APP_W,
              height: APP_H,
              background: `rgba(16,24,40,${0.34 * open})`,
            }}
          />
          <Box
            x={490}
            y={200}
            w={520}
            h={450}
            r={20}
            border=""
            shadow="0 40px 100px rgba(16,24,40,.28)"
            style={{ opacity: open, transform: `scale(${0.95 + 0.05 * open})` }}
          >
            <Txt x={32} y={30} size={18} weight={800}>
              Record payment
            </Txt>
            <Txt x={32} y={58} size={12} color={muted}>
              AK-1049 · Harbour Fresh Market
            </Txt>

            <Txt x={32} y={92} size={12} weight={600} color={muted}>
              Amount
            </Txt>
            <Box x={32} y={114} w={456} h={52} r={12} border="#d0d5dd">
              <Txt x={16} y={16} size={18} weight={800}>
                $5,016.00
              </Txt>
            </Box>

            <Txt x={32} y={184} size={12} weight={600} color={muted}>
              Method
            </Txt>
            <Box x={32} y={206} w={456} h={52} r={12} border="#d0d5dd">
              <Txt x={16} y={19} size={14}>
                Bank transfer
              </Txt>
              <Txt x={424} y={19} size={12} color={muted}>
                ▾
              </Txt>
            </Box>

            <Txt x={32} y={276} size={12} weight={600} color={muted}>
              Reference
            </Txt>
            <Box
              x={32}
              y={298}
              w={456}
              h={52}
              r={12}
              border={ref ? blue : "#d0d5dd"}
              shadow={ref && ref.length < 9 ? "0 0 0 4px rgba(21,94,239,.14)" : undefined}
            >
              <Txt x={16} y={19} size={14} color={ref ? ink : "#98a2b3"}>
                {ref || "Transfer reference"}
              </Txt>
            </Box>

            <Box x={200} y={370} w={124} h={44} r={11} border="#d0d5dd">
              <Txt x={0} y={14} w={124} align="center" size={13} weight={600}>
                Cancel
              </Txt>
            </Box>
            <div
              style={{
                position: "absolute",
                left: 340,
                top: 370,
                width: 148,
                height: 44,
                borderRadius: 11,
                background: confPress ? "#0f4fd1" : blue,
                color: white,
                fontSize: 13,
                fontWeight: 700,
                display: "grid",
                placeItems: "center",
                transform: `scale(${1 - 0.05 * confPress})`,
              }}
            >
              Confirm payment
            </div>
          </Box>
        </>
      )}
    </PageShell>
  );
};

/* ---------- Inventory ---------- */
const STOCK: {
  name: string;
  sku: string;
  from: number;
  to: number;
  res: [number, number];
  at: number;
  low?: boolean;
}[] = [
  { name: "Rice, 50kg bag", sku: "RC-50", from: 640, to: 600, res: [120, 160], at: 480 },
  { name: "Cooking oil, 25L", sku: "OL-25", from: 312, to: 288, res: [60, 84], at: 494 },
  { name: "Sugar, 50kg bag", sku: "SG-50", from: 420, to: 390, res: [90, 120], at: 508 },
  { name: "Wheat flour, 50kg", sku: "WF-50", from: 275, to: 275, res: [45, 45], at: 999 },
  { name: "Salt, 25kg", sku: "ST-25", from: 530, to: 530, res: [20, 20], at: 999 },
  { name: "Dried beans, 50kg", sku: "DB-50", from: 198, to: 198, res: [30, 30], at: 999, low: true },
];

const InventoryPage: React.FC<{ f: number; lf: number }> = ({ f, lf }) => (
  <PageShell lf={lf}>
    <PageTitle title="Inventory" sub="What’s available in the main warehouse." />
    <Box x={252} y={168} w={996} h={590} r={16} />
    <TableHead
      cols={[
        ["Product", 28],
        ["SKU", 250],
        ["Available", 380],
        ["Reserved", 700],
        ["Status", 850],
      ]}
    />
    {STOCK.map((r, i) => {
      const t = prog(f, r.at, r.at + 24, EIO);
      const v = lerp(r.from, r.to, t);
      const res = lerp(r.res[0], r.res[1], t);
      const pulse = Math.sin(Math.PI * t);
      return (
        <div
          key={r.sku}
          style={{
            position: "absolute",
            left: 252,
            top: 212 + i * 64,
            width: 996,
            height: 64,
            borderTop: `1px solid ${line}`,
            background: pulse > 0.01 ? `rgba(21,94,239,${0.07 * pulse})` : "transparent",
          }}
        >
          <Txt x={28} y={24} size={13} weight={700}>
            {r.name}
          </Txt>
          <Txt x={250} y={24} size={13} color={muted}>
            {r.sku}
          </Txt>
          <Txt x={380} y={24} size={13} weight={700} w={48}>
            {fmt(v)}
          </Txt>
          <div
            style={{
              position: "absolute",
              left: 440,
              top: 28,
              width: 200,
              height: 8,
              borderRadius: 4,
              background: "#f2f4f7",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                width: `${(v / 800) * 100}%`,
                height: "100%",
                background: r.low ? "#f79009" : blue,
                borderRadius: 4,
              }}
            />
          </div>
          <Txt x={700} y={24} size={13} weight={600}>
            {fmt(res)}
          </Txt>
          {t > 0.15 && (
            <div style={{ position: "absolute", left: 748, top: 18, opacity: prog(f, r.at + 4, r.at + 16) }}>
              <Chip tone="blue">AK-1049</Chip>
            </div>
          )}
          <div style={{ position: "absolute", left: 850, top: 20 }}>
            <Chip tone={r.low ? "amber" : "green"}>{r.low ? "Low stock" : "In stock"}</Chip>
          </div>
        </div>
      );
    })}
  </PageShell>
);

/* ---------- Fulfilment ---------- */
const COLS = ["To pick", "Packing", "Ready to dispatch", "Dispatched"];
const colX = (i: number) => 252 + i * 254;
const FUL_BASE = [
  { id: "AK-1047", c: "Mason & Co.", m: "2 items · $1,845", col: 1, who: "A", idx: 0 },
  { id: "AK-1048", c: "Northstar Stores", m: "3 items · $2,310", col: 2, who: "B", idx: 0 },
  { id: "AK-1046", c: "Greenline Market", m: "5 items · $4,120", col: 3, who: "C", idx: 0 },
  { id: "AK-1045", c: "Eastgate Wholesale", m: "2 items · $980", col: 3, who: "A", idx: 1 },
];

const presence = (col: number, f: number) => {
  if (col === 0) return prog(f, 612, 628) * (1 - prog(f, 640, 660));
  if (col === 1) return prog(f, 660, 676) * (1 - prog(f, 690, 706));
  if (col === 2) return prog(f, 708, 724);
  return 0;
};

const KCard: React.FC<{
  x: number;
  y: number;
  id: string;
  c: string;
  m: string;
  who: string;
  lift?: number;
  tag?: string;
  opacity?: number;
}> = ({ x, y, id, c, m, who, lift = 0, tag, opacity = 1 }) => (
  <Box
    x={x}
    y={y - 10 * lift}
    w={214}
    h={112}
    r={12}
    shadow={lift > 0.01 ? "0 24px 50px rgba(16,24,40,.22)" : "0 1px 2px rgba(16,24,40,.05)"}
    style={{
      opacity,
      transform: `rotate(${2 * lift}deg) scale(${1 + 0.03 * lift})`,
      zIndex: lift > 0.01 ? 10 : 1,
    }}
  >
    <Txt x={14} y={14} size={13} weight={800}>
      {id}
    </Txt>
    <Txt x={14} y={36} size={12} color={muted}>
      {c}
    </Txt>
    <Txt x={14} y={60} size={11} color={muted}>
      {m}
    </Txt>
    <div
      style={{
        position: "absolute",
        left: 14,
        bottom: 12,
        height: 24,
      }}
    >
      {tag ? <Chip tone="green">{tag}</Chip> : null}
    </div>
    <div
      style={{
        position: "absolute",
        right: 12,
        bottom: 12,
        width: 24,
        height: 24,
        borderRadius: 12,
        background: blueSoft,
        color: blue,
        fontSize: 11,
        fontWeight: 800,
        display: "grid",
        placeItems: "center",
      }}
    >
      {who}
    </div>
  </Box>
);

const FulfilmentPage: React.FC<{ f: number; lf: number }> = ({ f, lf }) => {
  const appear = prog(f, 612, 628);
  const p1 = prog(f, 640, 668, EIO);
  const p2 = prog(f, 690, 716, EIO);
  const lift =
    prog(f, 634, 642) * (1 - prog(f, 668, 674)) + prog(f, 684, 692) * (1 - prog(f, 716, 722));
  const baseCount = [0, 1, 1, 2];
  return (
    <PageShell lf={lf}>
      <PageTitle title="Fulfilment" sub="From picking to dispatch." />
      {COLS.map((label, i) => (
        <Box key={label} x={colX(i)} y={168} w={234} h={590} r={16} bg="#f9fafb">
          <Txt x={16} y={16} size={13} weight={800}>
            {label}
          </Txt>
          <div style={{ position: "absolute", right: 14, top: 12 }}>
            <Chip tone="slate">{Math.round(baseCount[i] + presence(i, f))}</Chip>
          </div>
        </Box>
      ))}
      {FUL_BASE.map((c) => (
        <KCard
          key={c.id}
          x={colX(c.col) + 10}
          y={224 + c.idx * 124 + 124 * presence(c.col, f)}
          id={c.id}
          c={c.c}
          m={c.m}
          who={c.who}
          tag={c.col === 2 ? "Ready" : undefined}
        />
      ))}
      {appear > 0.001 && (
        <KCard
          x={colX(0) + 10 + (p1 + p2) * 254}
          y={224}
          id="AK-1049"
          c="Harbour Fresh Market"
          m="3 items · $5,016"
          who="T"
          lift={lift}
          tag={f >= 722 ? "Ready" : undefined}
          opacity={appear}
        />
      )}
    </PageShell>
  );
};


/* ------------------------------------------------------------------ */
/*  App shell                                                          */
/* ------------------------------------------------------------------ */
const NAV: { key: string; label: string; Icon: IconType }[] = [
  { key: "overview", label: "Overview", Icon: LayoutDashboard },
  { key: "orders", label: "Orders", Icon: ClipboardList },
  { key: "payments", label: "Payments", Icon: CreditCard },
  { key: "inventory", label: "Inventory", Icon: Boxes },
  { key: "fulfilment", label: "Fulfilment", Icon: PackageCheck },
  { key: "customers", label: "Customers", Icon: Users },
  { key: "reports", label: "Reports", Icon: BarChart3 },
];

const App: React.FC<{ f: number; cur: Cur; page: Page; lf: number }> = ({ f, cur, page, lf }) => {
  const sweep = prog(f, 14, 84, EIO);
  const curVis = prog(f, 20, 34);
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: APP_W,
        height: APP_H,
        background: bg,
        borderRadius: 20,
        overflow: "hidden",
        boxShadow: "0 50px 140px rgba(16,24,40,.24), 0 0 0 1px rgba(16,24,40,.07)",
        fontFamily: FONT,
        color: ink,
      }}
    >
      {/* sidebar */}
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: 220,
          height: APP_H,
          background: white,
          borderRight: `1px solid ${line}`,
        }}
      />
      <Txt x={24} y={30} size={18} weight={800}>
        AK <span style={{ color: blue }}>Fulfilment</span>
      </Txt>
      <Txt x={24} y={78} size={10} weight={700} color="#98a2b3" style={{ letterSpacing: ".06em" }}>
        WORKSPACE
      </Txt>
      {NAV.map(({ key, label, Icon }, i) => {
        const active = key === page;
        const y = NAV_Y(i);
        const hover =
          curVis > 0.5 && cur.x > 16 && cur.x < 204 && cur.y > y && cur.y < y + 44 && !active;
        const flash = CLICKS.some((c) => f >= c && f < c + 8 && cur.x < 204 && cur.y > y && cur.y < y + 44);
        return (
          <div
            key={key}
            style={{
              position: "absolute",
              left: 16,
              top: y,
              width: 188,
              height: 44,
              borderRadius: 10,
              background: active ? blueSoft : hover ? "#f2f4f7" : "transparent",
              color: active ? blue : muted,
              display: "flex",
              alignItems: "center",
              gap: 12,
              paddingLeft: 14,
              boxSizing: "border-box",
              fontSize: 14,
              fontWeight: active ? 700 : 500,
              transform: `scale(${flash ? 0.97 : 1})`,
            }}
          >
            <Icon size={18} color={active ? blue : "#98a2b3"} />
            {label}
          </div>
        );
      })}
      <div
        style={{
          position: "absolute",
          left: 16,
          bottom: 20,
          width: 188,
          height: 56,
          borderRadius: 12,
          border: `1px solid ${line}`,
          boxSizing: "border-box",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 12,
            top: 12,
            width: 32,
            height: 32,
            borderRadius: 16,
            background: blueSoft,
            color: blue,
            fontSize: 12,
            fontWeight: 800,
            display: "grid",
            placeItems: "center",
          }}
        >
          OM
        </div>
        <Txt x={54} y={12} size={12} weight={700}>
          Operations
        </Txt>
        <Txt x={54} y={29} size={10} color={muted}>
          Manager
        </Txt>
      </div>

      {/* top bar */}
      <div
        style={{
          position: "absolute",
          left: 220,
          top: 0,
          width: 1060,
          height: 72,
          background: white,
          borderBottom: `1px solid ${line}`,
        }}
      />
      <Box x={252} y={18} w={380} h={36} r={10} bg="#f9fafb">
        <div style={{ position: "absolute", left: 12, top: 9 }}>
          <Search size={16} color="#98a2b3" />
        </div>
        <Txt x={38} y={11} size={12} color="#98a2b3">
          Search orders, customers, products
        </Txt>
      </Box>
      <div style={{ position: "absolute", left: 1160, top: 24 }}>
        <Bell size={20} color={muted} />
      </div>
      <div
        style={{
          position: "absolute",
          left: 1204,
          top: 18,
          width: 36,
          height: 36,
          borderRadius: 18,
          background: ink,
          color: white,
          fontSize: 12,
          fontWeight: 800,
          display: "grid",
          placeItems: "center",
        }}
      >
        AB
      </div>

      {/* page */}
      {page === "overview" && <OverviewPage f={f} lf={lf} final={f >= T.navOverview} />}
      {page === "orders" && <OrdersPage f={f} lf={lf} cur={cur} />}
      {page === "payments" && <PaymentsPage f={f} lf={lf} cur={cur} />}
      {page === "inventory" && <InventoryPage f={f} lf={lf} />}
      {page === "fulfilment" && <FulfilmentPage f={f} lf={lf} />}

      <Toast f={f} a={256} b={302} title="Order AK-1049 created" sub="Harbour Fresh Market · $5,016.00" />
      <Toast f={f} a={382} b={430} title="Payment recorded" sub="AK-1049 · $5,016.00" />
      <Toast f={f} a={530} b={575} title="Stock updated" sub="94 units reserved for AK-1049" />
      <Toast f={f} a={722} b={746} title="Ready to dispatch" sub="AK-1049 · packed and ready" />

      {/* light sweep on the opening shot */}
      {sweep > 0 && sweep < 1 && (
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: APP_W,
            height: APP_H,
            pointerEvents: "none",
            background:
              "linear-gradient(105deg, rgba(255,255,255,0) 40%, rgba(255,255,255,.55) 50%, rgba(255,255,255,0) 60%)",
            transform: `translateX(${lerp(-APP_W, APP_W, sweep)}px)`,
          }}
        />
      )}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/*  Cursor                                                             */
/* ------------------------------------------------------------------ */
const Cursor: React.FC<{ f: number; pos: Cur; s: number }> = ({ f, pos, s }) => {
  const vis = prog(f, 20, 34) * (1 - prog(f, 824, 836));
  const dragging = DRAGS.some(([a, b]) => f >= a && f <= b);
  const clicks = CLICKS.filter((c) => f >= c && f < c + 18);
  return (
    <div
      style={{
        position: "absolute",
        left: pos.x,
        top: pos.y,
        opacity: vis,
        transform: `scale(${(1 / s) * (dragging ? 0.88 : 1)})`,
        transformOrigin: "0 0",
        pointerEvents: "none",
        zIndex: 50,
      }}
    >
      {clicks.map((c) => {
        const a = f - c;
        return (
          <div
            key={c}
            style={{
              position: "absolute",
              left: -20,
              top: -20,
              width: 40,
              height: 40,
              borderRadius: 20,
              border: `3px solid ${blue}`,
              opacity: 1 - a / 18,
              transform: `scale(${0.4 + a * 0.07})`,
            }}
          />
        );
      })}
      <svg
        width="26"
        height="30"
        viewBox="0 0 26 30"
        style={{
          position: "absolute",
          left: -3,
          top: -2,
          filter: "drop-shadow(0 3px 5px rgba(16,24,40,.35))",
        }}
      >
        <path
          d="M3 2 L3 22 L8.5 17 L12 25.5 L15.6 24 L12.2 15.8 L19.5 15.8 Z"
          fill={ink}
          stroke="#fff"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/*  Captions, journey strip, backdrop, outro                           */
/* ------------------------------------------------------------------ */
const CAPTIONS = [
  { a: 8, b: 88, k: "Internal operations software", t: "Follow one order through the business." },
  { a: 102, b: 280, k: "1 · Order", t: "An order comes in." },
  { a: 294, b: 440, k: "2 · Payment", t: "Payment is recorded against it." },
  { a: 454, b: 590, k: "3 · Stock", t: "Stock updates with it." },
  { a: 604, b: 738, k: "4 · Fulfilment", t: "The warehouse gets the job." },
  { a: 754, b: 820, k: "5 · Overview", t: "Management sees all of it." },
];

const Captions: React.FC<{ f: number }> = ({ f }) => (
  <>
    {CAPTIONS.map((c, i) => {
      const p = prog(f, c.a, c.a + 16) * (1 - prog(f, c.b, c.b + 10));
      if (p <= 0.001) return null;
      return (
        <div
          key={i}
          style={{
            position: "absolute",
            left: 64,
            right: 64,
            top: 72,
            opacity: p,
            transform: `translateY(${(1 - p) * 18}px)`,
            fontFamily: FONT,
          }}
        >
          <div style={{ fontSize: 20, fontWeight: 700, color: blue }}>{c.k}</div>
          <div
            style={{
              marginTop: 10,
              fontSize: 56,
              lineHeight: 1.04,
              fontWeight: 850,
              letterSpacing: "-.045em",
              color: ink,
            }}
          >
            {c.t}
          </div>
        </div>
      );
    })}
  </>
);

const STEPS = [
  { k: "Order", a: 102 },
  { k: "Payment", a: 294 },
  { k: "Stock", a: 454 },
  { k: "Fulfilment", a: 604 },
  { k: "Overview", a: 754 },
];

const Journey: React.FC<{ f: number }> = ({ f }) => {
  const vis = prog(f, 92, 112) * (1 - prog(f, 818, 832));
  if (vis <= 0.001) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: 64,
        right: 64,
        bottom: 54,
        height: 44,
        display: "flex",
        alignItems: "center",
        gap: 8,
        opacity: vis,
        fontFamily: FONT,
      }}
    >
      {STEPS.map((s, i) => {
        const next = i < STEPS.length - 1 ? STEPS[i + 1].a : 830;
        const done = f >= next;
        const active = f >= s.a && !done;
        const lineP = i < STEPS.length - 1 ? prog(f, s.a + 20, next, EIO) : 0;
        return (
          <React.Fragment key={s.k}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                padding: "9px 16px",
                borderRadius: 99,
                fontSize: 15,
                fontWeight: 700,
                background: active ? ink : done ? blueSoft : white,
                color: active ? white : done ? blue : "#98a2b3",
                border: `1px solid ${active ? ink : done ? "#c7d7fe" : line}`,
                whiteSpace: "nowrap",
              }}
            >
              {done && <Check size={15} color={blue} strokeWidth={3} />}
              {s.k}
            </div>
            {i < STEPS.length - 1 && (
              <div style={{ flex: 1, height: 3, background: line, borderRadius: 2, overflow: "hidden" }}>
                <div style={{ width: `${lineP * 100}%`, height: "100%", background: blue }} />
              </div>
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
};

const Backdrop: React.FC<{ cam: { x: number; y: number; s: number } }> = ({ cam }) => (
  <AbsoluteFill style={{ background: "linear-gradient(180deg,#f7f8fa 0%,#eaeff7 100%)" }}>
    <div
      style={{
        position: "absolute",
        inset: 0,
        backgroundImage: "radial-gradient(circle, rgba(16,24,40,.10) 1.5px, transparent 1.6px)",
        backgroundSize: "44px 44px",
        backgroundPosition: `${-cam.x * cam.s * 0.25}px ${-cam.y * cam.s * 0.25}px`,
      }}
    />
    <div
      style={{
        position: "absolute",
        left: -260,
        top: 260,
        width: 760,
        height: 760,
        borderRadius: 380,
        background: "radial-gradient(circle, rgba(21,94,239,.16), rgba(21,94,239,0) 70%)",
      }}
    />
    <div
      style={{
        position: "absolute",
        right: -300,
        bottom: -160,
        width: 800,
        height: 800,
        borderRadius: 400,
        background: "radial-gradient(circle, rgba(132,173,255,.22), rgba(132,173,255,0) 70%)",
      }}
    />
  </AbsoluteFill>
);

const Logo: React.FC<{ width?: number; color?: string }> = ({ width = 300, color = ink }) => (
  <div style={{ width, color }}>
    <svg
      viewBox="0 0 460 119"
      preserveAspectRatio="xMidYMid meet"
      style={{ width: "100%", height: "auto", display: "block" }}
    >
      <g
        transform="translate(0.000000,119.000000) scale(0.100000,-0.100000)"
        fill="currentColor"
        stroke="none"
      >
        <path d="M1847 979 c-74 -18 -135 -65 -156 -122 -7 -17 -11 -109 -11 -222 0 -106 -3 -200 -6 -209 -5 -12 -21 -16 -65 -16 l-59 0 0 210 0 210 60 0 60 0 0 70 0 70 -205 0 -206 0 3 -67 3 -68 58 -3 57 -3 0 -209 0 -210 -82 0 -83 0 -31 53 -31 53 38 36 c58 56 73 92 73 178 0 89 -14 121 -78 177 -64 56 -96 63 -310 63 l-186 0 0 -70 0 -71 -57 59 c-76 76 -98 82 -317 82 l-176 0 0 -350 0 -350 85 0 85 0 0 100 0 100 93 0 c132 0 161 11 230 82 l57 59 0 -170 0 -171 80 0 80 0 2 63 c0 34 1 69 0 77 -1 8 1 27 4 43 5 26 8 27 69 27 l64 0 37 -67 c20 -38 47 -79 58 -92 43 -49 62 -51 421 -51 l335 0 0 269 c0 232 2 272 16 285 22 23 60 20 84 -6 19 -20 20 -34 20 -219 l0 -197 33 -48 c78 -118 259 -129 354 -21 46 52 53 91 53 293 0 163 2 183 18 197 25 23 58 21 82 -3 19 -19 20 -33 20 -285 l0 -265 80 0 80 0 0 273 c0 250 -2 276 -20 316 -37 80 -107 124 -200 124 -66 0 -123 -22 -162 -64 -53 -55 -58 -81 -58 -287 0 -176 -1 -190 -20 -210 -24 -26 -47 -28 -78 -6 -21 15 -22 20 -22 198 0 219 -9 256 -76 315 -27 23 -59 42 -82 46 -20 3 -46 8 -57 10 -11 2 -37 -1 -58 -6z m-1346 -178 c25 -25 29 -37 29 -81 0 -44 -4 -56 -29 -81 -28 -27 -34 -29 -110 -29 l-81 0 0 110 0 110 81 0 c76 0 82 -2 110 -29z m564 7 c31 -27 43 -85 26 -127 -20 -46 -63 -63 -156 -59 l-80 3 -3 80 c-5 128 -7 125 98 125 78 0 92 -3 115 -22z" />
        <path d="M2693 823 c2 -82 9 -165 16 -185 20 -65 71 -120 139 -153 l61 -30 1 -92 0 -93 80 0 80 0 0 94 0 93 46 18 c81 31 132 88 159 178 l11 37 31 -43 c45 -64 98 -86 224 -94 120 -7 139 -17 139 -73 0 -64 -14 -69 -201 -72 l-164 -3 -3 -68 -3 -67 188 0 c207 0 240 8 295 66 74 79 76 224 4 295 -52 51 -81 61 -199 67 -122 6 -147 18 -147 70 0 60 11 62 288 62 l252 0 0 -189 c0 -104 3 -202 6 -219 9 -43 69 -111 118 -133 25 -11 64 -19 99 -19 l58 0 -3 68 -3 67 -40 3 c-22 2 -45 8 -52 14 -10 8 -13 61 -13 209 l0 199 90 0 90 0 0 70 0 70 -449 0 c-506 0 -491 2 -560 -76 l-41 -47 0 62 0 61 -85 0 -85 0 0 -144 c0 -132 -2 -146 -23 -177 -15 -23 -37 -38 -65 -48 -38 -12 -48 -11 -88 4 -74 28 -84 54 -84 223 l0 142 -86 0 -86 0 5 -147z" />
        <path d="M4338 421 c-67 -60 -29 -161 60 -161 102 1 127 132 35 179 -35 18 -60 13 -95 -18z" />
      </g>
    </svg>
  </div>
);

const Outro: React.FC<{ f: number }> = ({ f }) => {
  const p = prog(f, 826, 850);
  if (p <= 0.001) return null;
  const logo = prog(f, 846, 874);
  const l1 = prog(f, 864, 886);
  const l2 = prog(f, 878, 898);
  return (
    <AbsoluteFill
      style={{
        background: ink,
        opacity: p,
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
        padding: 80,
        fontFamily: FONT,
      }}
    >
      <div style={{ opacity: logo, transform: `translateY(${(1 - logo) * 24}px) scale(${0.94 + 0.06 * logo})` }}>
        <Logo width={440} color="#ffffff" />
      </div>
      <div
        style={{
          marginTop: 56,
          fontSize: 28,
          color: "#d0d5dd",
          opacity: l1,
          transform: `translateY(${(1 - l1) * 14}px)`,
        }}
      >
        Internal operations software, built by Primyst Solutions.
      </div>
      <div
        style={{
          marginTop: 22,
          fontSize: 22,
          color: "#84adff",
          opacity: l2,
          transform: `translateY(${(1 - l2) * 14}px)`,
        }}
      >
        DM “System” for a free breakdown of what could be built for your business.
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/*  The composition                                                    */
/* ------------------------------------------------------------------ */
export const AKFulfilmentCommercial: React.FC = () => {
  const f = useCurrentFrame();
  const cam = camAt(f);
  const cur = curAt(f);
  const { page, start } = pageAt(f);
  const lf = f - start;

  const tilt = prog(f, 0, 110, EIO);
  const rx = lerp(7, 0, tilt);
  const ry = lerp(-10, 0, tilt);
  const rise = prog(f, 0, 30);

  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Backdrop cam={cam} />

      <div style={{ position: "absolute", inset: 0, perspective: 2400, opacity: rise }}>
        <div
          style={{
            position: "absolute",
            inset: 0,
            transformOrigin: `${VX}px ${VY}px`,
            transform: `rotateX(${rx}deg) rotateY(${ry}deg) translateY(${(1 - rise) * 40}px)`,
          }}
        >
          <div
            style={{
              position: "absolute",
              left: VX - cam.x * cam.s,
              top: VY - cam.y * cam.s,
              width: APP_W,
              height: APP_H,
              transform: `scale(${cam.s})`,
              transformOrigin: "0 0",
            }}
          >
            <App f={f} cur={cur} page={page} lf={lf} />
            <Cursor f={f} pos={cur} s={cam.s} />
          </div>
        </div>
      </div>

      {/* soft fade under the headline */}
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: WIDTH,
          height: 300,
          background: "linear-gradient(180deg, rgba(247,248,250,1) 0%, rgba(247,248,250,.92) 55%, rgba(247,248,250,0) 100%)",
        }}
      />
      <Captions f={f} />
      <Journey f={f} />
      <Outro f={f} />
    </AbsoluteFill>
  );
};
