"use client";
import { useState } from "react";

const ROWS = [
  ["Leaking kitchen pipe", "Unit 4B", "Fixed"],
  ["Bathroom tap dripping", "Unit 6C", "Assigned"],
  ["Cracked window pane", "Unit 1D", "Reported"],
];
const VIEWS: Record<string, { title: string; kpis: string[][]; chart: string; ring: [number, string]; rows: string[][] }> = {
  Owner: { title: "Portfolio overview", kpis: [["Open requests", "2"], ["Repair spend", "$495"], ["Rent collected", "$12,400"]], chart: "Repair spend", ring: [62, "Budget used"], rows: ROWS },
  Manager: { title: "Maintenance queue", kpis: [["Needs assignment", "1"], ["In progress", "1"], ["Fixed this month", "6"]], chart: "Requests per week", ring: [80, "Resolved on time"], rows: ROWS },
  Maintenance: { title: "Your jobs", kpis: [["Assigned to you", "1"], ["Done today", "2"], ["Average cost", "$78"]], chart: "Jobs completed", ring: [75, "Jobs done today"], rows: ROWS.slice(1, 2) },
  Tenant: { title: "Unit 4B", kpis: [["Open requests", "0"], ["Rent status", "Paid"], ["Next due", "1 Dec"]], chart: "Your requests", ring: [100, "Rent paid"], rows: ROWS.slice(0, 1) },
};
const BARS = [38, 62, 34, 70, 52, 84, 58, 74, 44, 80, 64, 90];
const NAV = ["Overview", "Requests", "Units", "Tenants", "Payments"];
const pill: Record<string, string> = { Fixed: "border border-black/25", Assigned: "bg-[#181818] text-[#f5f4f0]", Reported: "bg-black/10" };

export default function DashboardPreview() {
  const [role, setRole] = useState("Owner");
  const v = VIEWS[role];
  return (
    <div className="rounded-[1.75rem] bg-white/10 p-2 ring-1 ring-white/20 backdrop-blur sm:p-3">
      <div className="overflow-hidden rounded-[1.25rem] bg-[#f5f4f0] text-[#181818] shadow-2xl shadow-black/40">
        <div className="grid sm:grid-cols-[180px_1fr]">
          <aside className="hidden border-r border-black/10 bg-[#efede7] p-4 sm:block">
            <div className="rounded-lg bg-white px-3 py-2 text-xs font-medium shadow-sm">Property management</div>
            <ul className="mt-5 space-y-0.5 text-xs">
              {NAV.map((n, i) => <li key={n} className={`rounded-md px-3 py-2 ${i === 0 ? "bg-black/[0.07] font-medium" : "text-black/55"}`}>{n}</li>)}
            </ul>
            <p className="mt-16 rounded-lg border border-dashed border-black/20 p-3 text-[11px] leading-relaxed text-black/55">Viewing as <b className="text-black">{role}</b>. Each role sees only what it needs.</p>
          </aside>

          <div className="min-w-0 p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-sm font-semibold">{v.title}</h3>
              <div className="flex gap-1 overflow-x-auto rounded-full bg-black/[0.06] p-1 text-[11px]">
                {Object.keys(VIEWS).map((r) => (
                  <button key={r} onClick={() => setRole(r)} aria-pressed={r === role} className={`rounded-full px-3 py-1.5 transition ${r === role ? "bg-[#181818] text-[#f5f4f0]" : "text-black/60 hover:text-black"}`}>{r}</button>
                ))}
              </div>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2 sm:gap-3">
              {v.kpis.map(([l, n]) => (
                <div key={l} className="rounded-xl border border-black/10 bg-white p-3">
                  <p className="text-lg font-semibold tabular-nums tracking-tight sm:text-2xl">{n}</p>
                  <p className="mt-0.5 text-[10px] text-black/50 sm:text-xs">{l}</p>
                </div>
              ))}
            </div>

            <div className="mt-3 grid gap-3 lg:grid-cols-[1.6fr_1fr]">
              <div className="rounded-xl border border-black/10 bg-white p-4">
                <p className="text-xs font-medium">{v.chart}</p>
                <div className="mt-4 flex h-28 items-end gap-1.5 sm:h-32">
                  {BARS.map((h, i) => <span key={i} style={{ height: `${h}%` }} className={`flex-1 rounded-sm ${i > 7 ? "bg-[repeating-linear-gradient(135deg,#181818_0_2px,transparent_2px_5px)] opacity-30" : "bg-[#181818]/20"}`} />)}
                </div>
              </div>
              <div className="flex items-center gap-4 rounded-xl border border-black/10 bg-white p-4 lg:flex-col lg:justify-center">
                <svg viewBox="0 0 120 120" className="h-24 w-24 -rotate-90" fill="none" strokeWidth="12">
                  <circle cx="60" cy="60" r="48" stroke="#181818" strokeOpacity="0.1" />
                  <circle cx="60" cy="60" r="48" stroke="#181818" strokeLinecap="round" strokeDasharray={`${v.ring[0] * 3.016} 302`} className="transition-all duration-700" />
                </svg>
                <div className="lg:text-center">
                  <p className="text-xl font-semibold">{v.ring[0]}%</p>
                  <p className="text-xs text-black/50">{v.ring[1]}</p>
                </div>
              </div>
            </div>

            <div className="mt-3 divide-y divide-black/10 rounded-xl border border-black/10 bg-white">
              {v.rows.map(([a, b, s]) => (
                <div key={a} className="flex items-center justify-between gap-3 px-4 py-3">
                  <div>
                    <p className="text-xs font-medium sm:text-sm">{a}</p>
                    <p className="text-[11px] text-black/45">{b}</p>
                  </div>
                  <span className={`rounded-full px-2.5 py-1 text-[11px] ${pill[s]}`}>{s}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
