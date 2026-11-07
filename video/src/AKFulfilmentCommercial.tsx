import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  Boxes,
  ClipboardList,
  CreditCard,
  PackageCheck,
  Users,
  BarChart3,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1350;
export const DURATION = 30 * FPS;

const bg = "#f7f8fa";
const ink = "#101828";
const muted = "#667085";
const line = "#e4e7ec";
const blue = "#155eef";

const features = [
  { label: "Orders", icon: ClipboardList, stat: "128", detail: "active orders" },
  { label: "Inventory", icon: Boxes, stat: "2,481", detail: "units in stock" },
  { label: "Payments", icon: CreditCard, stat: "₦8.4m", detail: "recorded" },
  { label: "Fulfilment", icon: PackageCheck, stat: "42", detail: "ready to dispatch" },
  { label: "Staff", icon: Users, stat: "18", detail: "team members" },
  { label: "Reports", icon: BarChart3, stat: "24.8%", detail: "order growth" },
];

const Dashboard: React.FC<{ progress: number }> = ({ progress }) => {
  const scale = interpolate(progress, [0, 1], [0.96, 1]);
  return (
    <div style={{
      width: 900,
      height: 620,
      background: "#fff",
      border: "1px solid " + line,
      borderRadius: 22,
      boxShadow: "0 24px 70px rgba(16,24,40,.14)",
      transform: `scale(${scale})`,
      overflow: "hidden",
      display: "flex",
      color: ink,
      fontFamily: "Inter, Arial, sans-serif",
    }}>
      <div style={{ width: 178, borderRight: "1px solid " + line, padding: 18 }}>
        <div style={{ fontWeight: 800, fontSize: 18, marginBottom: 30 }}>AK <span style={{ color: blue }}>Fulfilment</span></div>
        {["Overview", "Orders", "Inventory", "Fulfilment", "Customers", "Payments", "Staff", "Reports"].map((x, i) => (
          <div key={x} style={{
            padding: "10px 12px",
            marginBottom: 4,
            borderRadius: 9,
            background: i === 0 ? "#eef4ff" : "transparent",
            color: i === 0 ? blue : muted,
            fontSize: 12,
            fontWeight: i === 0 ? 700 : 500,
          }}>{x}</div>
        ))}
      </div>
      <div style={{ flex: 1, padding: 26 }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 24 }}>
          <div>
            <div style={{ fontSize: 24, fontWeight: 800 }}>Operations overview</div>
            <div style={{ color: muted, fontSize: 12, marginTop: 5 }}>Everything happening across the business.</div>
          </div>
          <div style={{ fontSize: 11, padding: "8px 12px", border: "1px solid " + line, borderRadius: 8 }}>Today</div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12 }}>
          {features.slice(0, 3).map(({ label, icon: Icon, stat, detail }) => (
            <div key={label} style={{ border: "1px solid " + line, borderRadius: 13, padding: 16 }}>
              <Icon size={17} color={blue} />
              <div style={{ fontSize: 11, color: muted, marginTop: 14 }}>{label}</div>
              <div style={{ fontSize: 22, fontWeight: 800, marginTop: 4 }}>{stat}</div>
              <div style={{ fontSize: 10, color: muted }}>{detail}</div>
            </div>
          ))}
        </div>
        <div style={{ marginTop: 14, border: "1px solid " + line, borderRadius: 13, padding: 18 }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 14 }}>
            <span style={{ fontWeight: 700, fontSize: 13 }}>Recent orders</span>
            <span style={{ color: blue, fontSize: 10 }}>View all</span>
          </div>
          {["AK-1048", "AK-1047", "AK-1046"].map((id, i) => (
            <div key={id} style={{ display: "flex", alignItems: "center", padding: "10px 0", borderTop: i ? "1px solid " + line : "none" }}>
              <span style={{ fontSize: 11, fontWeight: 700, width: 95 }}>{id}</span>
              <span style={{ fontSize: 10, color: muted, flex: 1 }}>{["Northstar Stores", "Mason & Co.", "Greenline Market"][i]}</span>
              <span style={{ fontSize: 10, padding: "5px 8px", borderRadius: 99, background: i === 0 ? "#ecfdf3" : "#fff7ed", color: i === 0 ? "#027a48" : "#c2410c" }}>{i === 0 ? "Ready" : "Processing"}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const FeatureCard: React.FC<{ feature: typeof features[number]; active: boolean }> = ({ feature, active }) => {
  const Icon = feature.icon;
  return (
    <div style={{
      display: "flex",
      alignItems: "center",
      gap: 18,
      padding: "20px 22px",
      borderRadius: 18,
      background: active ? "#fff" : "rgba(255,255,255,.55)",
      border: "1px solid " + (active ? "#d0d5dd" : "rgba(228,231,236,.7)"),
      boxShadow: active ? "0 12px 35px rgba(16,24,40,.08)" : "none",
      transform: active ? "translateX(8px)" : "none",
    }}>
      <div style={{ width: 48, height: 48, borderRadius: 14, background: "#eef4ff", display: "grid", placeItems: "center" }}>
        <Icon size={23} color={blue} />
      </div>
      <div>
        <div style={{ fontWeight: 800, fontSize: 20 }}>{feature.label}</div>
        <div style={{ color: muted, fontSize: 13, marginTop: 3 }}>{feature.detail}</div>
      </div>
      <ArrowRight size={18} color={active ? blue : "#98a2b3"} style={{ marginLeft: "auto" }} />
    </div>
  );
};

export const AKFulfilmentCommercial: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const intro = spring({ frame, fps, config: { damping: 18, stiffness: 120 } });
  const heroOpacity = interpolate(frame, [0, 18], [0, 1], { extrapolateRight: "clamp" });
  const heroY = interpolate(intro, [0, 1], [35, 0]);

  const productStart = 5 * fps;
  const productFrame = Math.max(0, frame - productStart);
  const productProgress = interpolate(productFrame, [0, 24], [0, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });

  const featureIndex = Math.min(5, Math.max(0, Math.floor((frame - 10 * fps) / (1.55 * fps))));
  const featureStart = 10 * fps;
  const featureProgress = interpolate(frame, [featureStart, featureStart + 10 * fps], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const outroStart = 24 * fps;
  const outro = interpolate(frame, [outroStart, outroStart + 18], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ background: bg, color: ink, fontFamily: "Inter, Arial, sans-serif" }}>
      <AbsoluteFill style={{ opacity: heroOpacity, transform: `translateY(${heroY}px)`, padding: "110px 76px" }}>
        <div style={{ fontSize: 18, fontWeight: 800, letterSpacing: "-.02em" }}>AK <span style={{ color: blue }}>Fulfilment</span></div>
        <div style={{ marginTop: 150, maxWidth: 820 }}>
          <div style={{ fontSize: 64, lineHeight: 1.02, fontWeight: 850, letterSpacing: "-.055em" }}>
            Internal operations software
          </div>
          <div style={{ fontSize: 64, lineHeight: 1.02, fontWeight: 850, letterSpacing: "-.055em", color: blue }}>
            for wholesale distribution.
          </div>
          <div style={{ marginTop: 28, fontSize: 22, color: muted }}>A modern way to manage business operations.</div>
        </div>
      </AbsoluteFill>

      <AbsoluteFill style={{
        opacity: interpolate(productFrame, [0, 18], [0, 1], { extrapolateRight: "clamp" }),
        transform: `translateY(${interpolate(productProgress, [0, 1], [80, 0])}px)`,
        paddingTop: 470,
        alignItems: "center",
      }}>
        <Dashboard progress={productProgress} />
      </AbsoluteFill>

      <AbsoluteFill style={{
        opacity: interpolate(frame, [9 * fps, 10 * fps], [0, 1], { extrapolateRight: "clamp" }),
        padding: "92px 70px",
      }}>
        <div style={{ fontSize: 16, color: muted, fontWeight: 700, marginBottom: 26 }}>BUILT AROUND THE WORK</div>
        <div style={{ fontSize: 46, fontWeight: 850, letterSpacing: "-.04em", marginBottom: 34 }}>Everything in one system.</div>
        <div style={{ display: "grid", gap: 12 }}>
          {features.map((feature, i) => (
            <FeatureCard key={feature.label} feature={feature} active={i === featureIndex && featureProgress > 0} />
          ))}
        </div>
      </AbsoluteFill>

      <AbsoluteFill style={{
        opacity: outro,
        background: "#101828",
        color: "#fff",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
        padding: 80,
      }}>
        <CheckCircle2 size={44} color="#84adff" />
        <div style={{ marginTop: 30, fontSize: 66, fontWeight: 850, letterSpacing: "-.055em", lineHeight: 1.02 }}>
          One system.
          <br />
          Every operation connected.
        </div>
        <div style={{ marginTop: 34, fontSize: 18, color: "#98a2b3" }}>Built by Primyst Solutions.</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
