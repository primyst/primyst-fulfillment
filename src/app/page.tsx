import Link from "next/link";
import Logo from "@/components/demo/Logo";
import DashboardPreview from "@/components/demo/DashboardPreview";
import { CONTACT, ORGS } from "@/lib/demo/data";

export const metadata = { title: "Primyst demo: see how your business runs, one role at a time" };

const STEPS = [
  ["01", "Choose an organization", "Pick the kind of business closest to yours."],
  ["02", "Take a seat in it", "View the system as the owner, the manager, or the people doing the work."],
  ["03", "Use it", "Move a real job through the team and watch every role’s view update."],
];

export default function DemoPage() {
  return (
    <main className="bg-[#e9e7e1] text-[#181818] antialiased">
      <section className="relative overflow-hidden bg-[#181818] text-[#f5f4f0]">
        <div aria-hidden className="absolute inset-x-0 top-0 h-[36rem] bg-[radial-gradient(60%_60%_at_50%_0%,rgba(233,231,225,0.24),transparent_70%)]" />
        <div aria-hidden className="absolute inset-0 opacity-[0.06] [background-image:linear-gradient(#fff_1px,transparent_1px),linear-gradient(90deg,#fff_1px,transparent_1px)] [background-size:56px_56px] [mask-image:linear-gradient(to_bottom,black,transparent_70%)]" />

        <header className="relative mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
          <Logo size="sm" color="text-[#f5f4f0]" />
          <nav className="hidden gap-8 text-sm text-[#f5f4f0]/70 md:flex">
            <a href="#organizations" className="hover:text-white">Organizations</a>
            <a href="#how" className="hover:text-white">How it works</a>
            <a href="#contact" className="hover:text-white">Contact</a>
          </nav>
          <a href="#organizations" className="rounded-full bg-[#f5f4f0] px-4 py-2 text-sm font-medium text-[#181818]">View demo</a>
        </header>

        <div className="relative mx-auto max-w-3xl px-5 pt-14 text-center sm:pt-24">
          <h1 className="text-5xl font-semibold leading-[1.04] tracking-tight sm:text-7xl">See how your business runs, one role at a time</h1>
          <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-[#f5f4f0]/65 sm:text-lg">
            Choose an organization and view its system as the owner, the manager, or the people doing the work. Primyst builds software around how each business actually operates.
          </p>
          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <a href="#organizations" className="rounded-full bg-[#f5f4f0] px-6 py-3 text-sm font-medium text-[#181818]">Choose an organization</a>
            <a href={CONTACT.whatsapp} className="rounded-full bg-white/10 px-6 py-3 text-sm ring-1 ring-white/20 transition hover:bg-white/15">Talk to Primyst</a>
          </div>
        </div>

        <div className="relative mx-auto mt-14 max-w-5xl px-4 sm:mt-20">
          <DashboardPreview />
        </div>

        <div id="organizations" className="relative -mt-28 bg-[linear-gradient(to_bottom,transparent,#181818_9rem)] px-5 pb-20 pt-44">
          <div className="mx-auto max-w-5xl">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#f5f4f0]/50">Choose an organization to enter its demo</p>
            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {ORGS.map((o) => (
                <Link key={o.id} href={`/demo/${o.id}`} className="group flex flex-col rounded-2xl border border-white/15 p-4 transition hover:border-white/40 hover:bg-white/[0.07]">
                  <span className="font-medium">{o.name}</span>
                  <span className="mt-1.5 text-xs leading-5 text-[#f5f4f0]/50">{o.roles}</span>
                  <span className="mt-4 text-sm transition-transform group-hover:translate-x-1">→</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="how" className="mx-auto max-w-6xl px-5 py-24">
        <h2 className="max-w-md text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">How the demo works</h2>
        <div className="mt-12 grid gap-8 md:grid-cols-3">
          {STEPS.map(([n, t, d]) => (
            <div key={n} className="border-t border-[#181818]/20 pt-5">
              <span className="font-mono text-[10px] text-[#181818]/50">{n}</span>
              <h3 className="mt-3 text-xl font-semibold tracking-tight">{t}</h3>
              <p className="mt-2 text-[#181818]/65">{d}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="contact" className="mx-auto max-w-6xl px-5 pb-20">
        <div className="rounded-3xl bg-[#181818] p-8 text-[#f5f4f0] sm:p-12">
          <h2 className="max-w-2xl text-3xl font-semibold leading-tight tracking-tight sm:text-5xl">Need something like this for your business?</h2>
          <p className="mt-4 max-w-md text-[#f5f4f0]/65">Tell me how your operation runs and I will build the system around it.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href={CONTACT.whatsapp} className="rounded-full bg-[#f5f4f0] px-6 py-3 text-sm font-medium text-[#181818]">WhatsApp {CONTACT.whatsappLabel}</a>
            <a href={`mailto:${CONTACT.email}`} className="rounded-full border border-white/30 px-6 py-3 text-sm">{CONTACT.email}</a>
          </div>
        </div>
        <p className="mt-8 text-center text-xs text-[#181818]/45">Primyst Solutions · Demo data only</p>
      </section>
    </main>
  );
}
