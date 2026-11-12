"use client";
import { useState, type ReactNode } from "react";
import Link from "next/link";
import Logo from "./Logo";
import { CONTACT } from "@/lib/demo/data";
import type { Workspace as WS } from "@/lib/demo/workspaces";

const card = "rounded-2xl border border-black/[0.07] bg-[#fbfaf7] p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_12px_32px_-12px_rgba(0,0,0,0.08)]";
const tone = (s: string) => (/complete|deliver/i.test(s) ? "border border-black/25" : /progress|transit|assign/i.test(s) ? "bg-[#181818] text-[#f5f4f0]" : "bg-black/[0.07]");

export default function Workspace({ ws }: { ws: WS }) {
  const [r, setR] = useState(0);
  const [p, setP] = useState(0);
  const [name, person, can, cannot] = ws.roles[r];
  const n = ws.steps.length;
  const done = p >= n;
  const live = p === 0 ? "New" : done ? "Completed" : "In progress";
  const mgmt = r <= 1;
  const feed = [...ws.steps.slice(0, p).map((s) => `${ws.roles[s.by][0]}: ${s.done}`).reverse(), "Weekly summary sent to the owner"];
  const lock = (on: boolean, body: ReactNode) => (
    <div className="relative">
      <div className={on ? "pointer-events-none select-none blur-[5px]" : ""}>{body}</div>
      {on && <div className="absolute inset-0 flex items-center justify-center"><span className="rounded-full bg-[#181818] px-3.5 py-1.5 text-xs text-[#f5f4f0]">Not available to {name}</span></div>}
    </div>
  );

  return (
    <div className="min-h-screen bg-[#e9e7e1] text-[#181818] antialiased md:flex">
      <aside className="hidden w-60 shrink-0 flex-col bg-[#181818] p-5 text-[#f5f4f0] md:sticky md:top-0 md:flex md:h-screen">
        <Link href="/demo"><Logo size="sm" color="text-[#f5f4f0]" /></Link>
        <div className="mt-8 rounded-xl bg-white/[0.07] px-3 py-2.5">
          <p className="text-[10px] uppercase tracking-[0.15em] text-white/40">Workspace</p>
          <p className="mt-0.5 text-sm font-medium">{ws.name}</p>
        </div>
        <nav className="mt-6 space-y-0.5 text-sm">
          {ws.nav.map((x, i) => {
            const locked = i === 4 && r !== 0;
            return (
              <div key={x} className={`flex items-center justify-between rounded-lg px-3 py-2 ${i === 0 ? "bg-white/10" : locked ? "text-white/30" : "text-white/65"}`}>
                {x}{locked && <span className="text-[10px]">Owner</span>}
              </div>
            );
          })}
        </nav>
        <div className="mt-auto flex items-center gap-3 rounded-xl bg-white/[0.07] p-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#f5f4f0] text-sm font-medium text-[#181818]">{person.replace(/^(Dr\.|Mr\.|Mrs\.) /, "")[0]}</span>
          <span><span className="block text-sm">{person}</span><span className="block text-xs text-white/45">{name}</span></span>
        </div>
      </aside>

      <main className="min-w-0 flex-1">
        <div className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-3 border-b border-black/10 bg-[#e9e7e1]/85 px-5 py-3 backdrop-blur md:px-8">
          <Link href="/demo" className="text-sm text-black/60 hover:text-black">← All organizations</Link>
          <div className="flex items-center gap-3">
            <div className="flex max-w-[70vw] gap-1 overflow-x-auto rounded-full bg-black/[0.07] p-1 text-xs">
              {ws.roles.map((x, i) => (
                <button key={x[0]} onClick={() => setR(i)} aria-pressed={i === r} className={`shrink-0 rounded-full px-3 py-1.5 transition ${i === r ? "bg-[#181818] text-[#f5f4f0]" : "text-black/60 hover:text-black"}`}>{x[0]}</button>
              ))}
            </div>
            <a href={CONTACT.whatsapp} className="hidden rounded-full bg-[#181818] px-4 py-2 text-xs text-[#f5f4f0] sm:block">Talk to Primyst</a>
          </div>
        </div>

        <div className="px-5 py-8 md:px-8">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-sm text-black/50">{ws.name}</p>
              <h1 className="mt-1 text-3xl font-semibold tracking-tight">Good morning, {person}</h1>
            </div>
            <span className="rounded-full border border-black/15 px-3 py-1 text-xs text-black/55">Demo data</span>
          </div>
          <div className="mt-4 flex flex-wrap gap-2 text-xs">
            <span className="rounded-full bg-black/[0.06] px-3 py-1.5"><b>Can</b> {can}</span>
            <span className="rounded-full bg-black/[0.06] px-3 py-1.5 text-black/55"><b className="text-black">Cannot</b> {cannot}</span>
          </div>

          <div className="mt-6">
            {lock(!mgmt, (
              <div className="grid gap-4 sm:grid-cols-3">
                {ws.kpi.map(([l, a, b, t]) => (
                  <div key={l} className={card}>
                    <p className="text-xs text-black/50">{l}</p>
                    <p className="mt-2 text-3xl font-semibold tabular-nums tracking-tight">{done ? b : a}</p>
                    <span className="mt-2 inline-block rounded-full bg-black/[0.06] px-2 py-0.5 text-[11px]">{t}</span>
                  </div>
                ))}
              </div>
            ))}
          </div>

          <div className="mt-4 grid gap-4 lg:grid-cols-[1.35fr_1fr]">
            {lock(!mgmt, (
              <div className={`${card} h-full`}>
                <p className="font-semibold">{ws.chart}</p>
                <div className="mt-5 flex h-44 items-end gap-2 [background-image:linear-gradient(to_top,rgba(0,0,0,0.06)_1px,transparent_1px)] [background-size:100%_25%]">
                  {ws.bars.map((h, i) => (
                    <div key={i} className="flex h-full flex-1 items-end"><span style={{ height: `${h}%` }} className={`w-full rounded-t-md ${i === ws.bars.length - 1 ? "bg-[#181818]" : "bg-[#181818]/15"}`} /></div>
                  ))}
                </div>
              </div>
            ))}

            <div className={card}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs text-black/50">Live workflow</p>
                  <h2 className="mt-1 font-semibold">{ws.job[0]}</h2>
                  <p className="text-sm text-black/50">{ws.job[1]}</p>
                </div>
                <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs ${tone(live)}`}>{live}</span>
              </div>
              <ol className="mt-5">
                {ws.steps.map((s, i) => {
                  const st = i < p ? "done" : i === p ? "now" : "later";
                  const who = ws.roles[s.by][0];
                  return (
                    <li key={i} className="relative flex gap-3 pb-5 last:pb-0">
                      {i < n - 1 && <span className="absolute left-[11px] top-7 h-[calc(100%-18px)] w-px bg-black/10" />}
                      <span className={`relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] ${st === "done" ? "bg-[#181818] text-[#f5f4f0]" : st === "now" ? "border-2 border-[#181818] bg-[#fbfaf7]" : "border border-black/20 bg-[#fbfaf7] text-black/35"}`}>{st === "done" ? "✓" : i + 1}</span>
                      <div className="min-w-0 flex-1">
                        <p className={`text-sm ${st === "later" ? "text-black/35" : "font-medium"}`}>{st === "done" ? s.done : s.act}</p>
                        <p className="text-xs text-black/45">{who}</p>
                        {st === "now" && (s.by === r
                          ? <button onClick={() => setP(p + 1)} className="mt-2 rounded-full bg-[#181818] px-4 py-2 text-xs font-medium text-[#f5f4f0] transition hover:bg-[#181818]/85 active:scale-95">Mark as done</button>
                          : <button onClick={() => setR(s.by)} className="mt-2 text-xs underline underline-offset-4">Waiting on {who}. View as {who}</button>)}
                      </div>
                    </li>
                  );
                })}
              </ol>
              {done && (
                <div className="mt-5 flex items-center justify-between gap-3 border-t border-black/10 pt-4">
                  <p className="text-xs text-black/55">Complete. The owner’s figures have updated.</p>
                  <button onClick={() => setP(0)} className="shrink-0 text-xs underline underline-offset-4">Run again</button>
                </div>
              )}
            </div>
          </div>

          <div className="mt-4 grid gap-4 lg:grid-cols-[1.35fr_1fr]">
            <div className={card}>
              <h2 className="font-semibold">{ws.table}</h2>
              <div className="mt-2 divide-y divide-black/[0.07]">
                {[[ws.job[0], ws.job[1], live], ...ws.rows].map(([a, b, s]) => (
                  <div key={a} className="flex items-center justify-between gap-3 py-3">
                    <div className="min-w-0"><p className="truncate text-sm font-medium">{a}</p><p className="truncate text-xs text-black/50">{b}</p></div>
                    <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs ${tone(s)}`}>{s}</span>
                  </div>
                ))}
              </div>
            </div>
            {lock(!mgmt, (
              <div className={`${card} h-full`}>
                <h2 className="font-semibold">Activity</h2>
                <ul className="mt-3 space-y-3 text-sm">
                  {feed.slice(0, 5).map((f, i) => (
                    <li key={f} className="flex gap-3"><span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${i === 0 && p > 0 ? "bg-[#181818]" : "bg-black/20"}`} /><span className={i === 0 && p > 0 ? "" : "text-black/55"}>{f}</span></li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <section className="mt-10 rounded-3xl bg-[#181818] p-7 text-[#f5f4f0] sm:p-9">
            <h2 className="max-w-xl text-2xl font-semibold tracking-tight sm:text-3xl">Need something like this for your business?</h2>
            <div className="mt-5 flex flex-wrap gap-3">
              <a href={CONTACT.whatsapp} className="rounded-full bg-[#f5f4f0] px-5 py-2.5 text-sm font-medium text-[#181818]">WhatsApp {CONTACT.whatsappLabel}</a>
              <a href={`mailto:${CONTACT.email}`} className="rounded-full border border-white/30 px-5 py-2.5 text-sm">{CONTACT.email}</a>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
