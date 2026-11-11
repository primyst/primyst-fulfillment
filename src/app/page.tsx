"use client";

import { useEffect, useState } from "react";

const CONTACT = {
  whatsapp: "https://wa.me/2347035612652",
  whatsappLabel: "+234 703 561 2652",
  email: "primyst.solutions@gmail.com",
};

function Logo({ className = "", size = "md", color = "text-ink" }: { className?: string; size?: "sm" | "md" | "lg" | "xl" | "full"; color?: string }) {
  const w = { sm: "w-32", md: "w-48", lg: "w-64", xl: "w-80", full: "w-full" }[size];

  return (
    <div className={`${w} ${color} ${className}`}>
      <svg viewBox="0 0 460 119" preserveAspectRatio="xMinYMid meet" className="block h-auto w-full overflow-visible" xmlns="http://www.w3.org/2000/svg">
        <g transform="translate(0.000000,119.000000) scale(0.100000,-0.100000)" fill="currentColor" stroke="none">
          <path d="M1847 979 c-74 -18 -135 -65 -156 -122 -7 -17 -11 -109 -11 -222 0 -106 -3 -200 -6 -209 -5 -12 -21 -16 -65 -16 l-59 0 0 210 0 210 60 0 60 0 0 70 0 70 -205 0 -206 0 3 -67 3 -68 58 -3 57 -3 0 -209 0 -210 -82 0 -83 0 -31 53 -31 53 38 36 c58 56 73 92 73 178 0 89 -14 121 -78 177 -64 56 -96 63 -310 63 l-186 0 0 -70 0 -71 -57 59 c-76 76 -98 82 -317 82 l-176 0 0 -350 0 -350 85 0 85 0 0 100 0 100 93 0 c132 0 161 11 230 82 l57 59 0 -170 0 -171 80 0 80 0 2 63 c0 34 1 69 0 77 -1 8 1 27 4 43 5 26 8 27 69 27 l64 0 37 -67 c20 -38 47 -79 58 -92 43 -49 62 -51 421 -51 l335 0 0 269 c0 232 2 272 16 285 22 23 60 20 84 -6 19 -20 20 -34 20 -219 l0 -197 33 -48 c78 -118 259 -129 354 -21 46 52 53 91 53 293 0 163 2 183 18 197 25 23 58 21 82 -3 19 -19 20 -33 20 -285 l0 -265 80 0 80 0 0 273 c0 250 -2 276 -20 316 -37 80 -107 124 -200 124 -66 0 -123 -22 -162 -64 -53 -55 -58 -81 -58 -287 0 -176 -1 -190 -20 -210 -24 -26 -47 -28 -78 -6 -21 15 -22 20 -22 198 0 219 -9 256 -76 315 -27 23 -59 42 -82 46 -20 3 -46 8 -57 10 -11 2 -37 -1 -58 -6z m-1346 -178 c25 -25 29 -37 29 -81 0 -44 -4 -56 -29 -81 -28 -27 -34 -29 -110 -29 l-81 0 0 110 0 110 81 0 c76 0 82 -2 110 -29z m564 7 c31 -27 43 -85 26 -127 -20 -46 -63 -63 -156 -59 l-80 3 -3 80 c-5 128 -7 125 98 125 78 0 92 -3 115 -22z" />
          <path d="M2693 823 c2 -82 9 -165 16 -185 20 -65 71 -120 139 -153 l61 -30 1 -92 0 -93 80 0 80 0 0 94 0 93 46 18 c81 31 132 88 159 178 l11 37 31 -43 c45 -64 98 -86 224 -94 120 -7 139 -17 139 -73 0 -64 -14 -69 -201 -72 l-164 -3 -3 -68 -3 -67 188 0 c207 0 240 8 295 66 74 79 76 224 4 295 -52 51 -81 61 -199 67 -122 6 -147 18 -147 70 0 60 11 62 288 62 l252 0 0 -189 c0 -104 3 -202 6 -219 9 -43 69 -111 118 -133 25 -11 64 -19 99 -19 l58 0 -3 68 -3 67 -40 3 c-22 2 -45 8 -52 14 -10 8 -13 61 -13 209 l0 199 90 0 90 0 0 70 -449 0 c-506 0 -491 2 -560 -76 l-41 -47 0 62 0 61 -85 0 0 -144 c0 -132 -2 -146 -23 -177 -15 -23 -37 -38 -65 -48 -38 -12 -48 -11 -88 4 -74 28 -84 54 -84 223 l0 142 -86 0 5 -147z" />
          <path d="M4338 421 c-67 -60 -29 -161 60 -161 102 1 127 132 35 179 -35 18 -60 13 -95 -18z" />
        </g>
      </svg>
    </div>
  );
}

type Role = [name: string, can: string, cannot: string];
type Step = { by: number; act: string; done: string };
type Org = {
  name: string;
  short: string;
  blurb: string;
  job: string;
  roles: Role[];
  steps: Step[];
  kpi: [string, string, string][];
};

const ORGS: Org[] = [
  {
    name: "Private clinic",
    short: "Healthcare",
    blurb: "Appointments, consultations, prescriptions and billing in one flow.",
    job: "Aisha Bello · follow-up visit · 10:30",
    roles: [
      ["Owner", "See daily patients, revenue and staff activity", "Edit clinical notes"],
      ["Admin", "Manage billing, insurance and patient records", "Write prescriptions"],
      ["Doctor", "Record consultations and prescriptions", "Change prices or see revenue"],
      ["Receptionist", "Book and check in patients", "Open clinical notes"],
    ],
    steps: [
      { by: 3, act: "Check the patient in", done: "Checked in at reception, 10:24" },
      { by: 2, act: "Record the consultation", done: "Consultation recorded, prescription issued" },
      { by: 1, act: "Raise the invoice", done: "Invoice raised and paid by transfer" },
    ],
    kpi: [["Patients seen today", "11", "12"], ["Revenue today", "₦184,000", "₦192,000"]],
  },
  {
    name: "Property management",
    short: "Property",
    blurb: "Maintenance requests, rent and running costs, tracked per unit.",
    job: "Leaking kitchen pipe · Unit 4B",
    roles: [
      ["Owner", "See costs and rent status for each property", "Assign repair crews"],
      ["Manager", "Assign repairs and follow up with tenants", "Change owner payout settings"],
      ["Maintenance", "Update repair status and log costs", "See rent or other tenants"],
      ["Tenant", "Report faults and track their own requests", "See other units"],
    ],
    steps: [
      { by: 3, act: "Report the leak", done: "Reported with a photo by the tenant" },
      { by: 1, act: "Assign to maintenance", done: "Assigned to Tunde, plumber" },
      { by: 2, act: "Mark fixed and log the cost", done: "Fixed, parts and labour ₦85,000" },
    ],
    kpi: [["Open requests", "3", "2"], ["Repair spend this month", "₦410,000", "₦495,000"]],
  },
  {
    name: "Construction firm",
    short: "Construction",
    blurb: "Site reports, material approvals and supplier payments for every job.",
    job: "Block B · 40 bags of cement",
    roles: [
      ["Owner", "See budget, spend and profit for each job", "File site reports"],
      ["Project manager", "Approve purchases against the job budget", "Pay suppliers"],
      ["Site supervisor", "File daily reports and request materials", "See budgets or profit"],
      ["Accountant", "Pay suppliers and record costs", "Approve site requests"],
    ],
    steps: [
      { by: 2, act: "File the report and request cement", done: "Daily report filed, 40 bags requested" },
      { by: 1, act: "Approve against the budget", done: "Approved, within the materials budget" },
      { by: 3, act: "Pay the supplier", done: "Supplier paid ₦520,000" },
    ],
    kpi: [["Materials spent", "₦18.4m", "₦18.92m"], ["Materials budget left", "₦6.1m", "₦5.58m"]],
  },
  {
    name: "School",
    short: "Education",
    blurb: "Attendance, results and fees, seen by staff and parents.",
    job: "Primary 5 · Term 2 results",
    roles: [
      ["Proprietor", "See enrolment and fee collection", "Edit marks"],
      ["Admin", "Publish results and track fees", "Enter marks"],
      ["Teacher", "Take attendance and enter marks", "See fees"],
      ["Parent", "See their child’s results and fee balance", "See other children"],
    ],
    steps: [
      { by: 2, act: "Submit the marks", done: "Marks submitted for Primary 5" },
      { by: 1, act: "Publish the results", done: "Results published to parents" },
      { by: 3, act: "View the result and pay the balance", done: "Result viewed, balance of ₦120,000 paid" },
    ],
    kpi: [["Fees collected this term", "₦4.12m", "₦4.132m"], ["Outstanding fees", "₦680,000", "₦668,000"]],
  },
  {
    name: "Logistics company",
    short: "Logistics",
    blurb: "Deliveries, driver updates and invoicing, from dispatch to payment.",
    job: "Delivery · Harbour Road warehouse",
    roles: [
      ["Owner", "See trips, fuel cost and delays", "Assign drivers"],
      ["Dispatcher", "Assign deliveries and track every trip", "See invoices or profit"],
      ["Driver", "Update trip status and upload proof", "See other drivers or pricing"],
      ["Accountant", "Invoice completed trips and track payments", "Reassign deliveries"],
    ],
    steps: [
      { by: 1, act: "Assign to a driver", done: "Assigned to Musa, truck 7" },
      { by: 2, act: "Confirm delivery with proof", done: "Delivered, signed proof uploaded" },
      { by: 3, act: "Send the invoice", done: "Invoice sent for ₦640,000" },
    ],
    kpi: [["Trips completed today", "8", "9"], ["Delays today", "2", "2"]],
  },
];

function Arrow() {
  return <span aria-hidden="true" className="text-base">↗</span>;
}

function MiniWorkspace({ org, progress }: { org: Org; progress: number }) {
  return (
    <div className="overflow-hidden rounded-[1.4rem] border border-black/10 bg-[#f8f7f3] shadow-[0_30px_80px_rgba(0,0,0,0.12)]">
      <div className="flex items-center justify-between border-b border-black/10 px-4 py-3 sm:px-5">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-[#181818]" />
          <span className="text-xs font-semibold tracking-wide">{org.name}</span>
        </div>
        <span className="rounded-full border border-black/10 px-2.5 py-1 text-[10px] text-black/55">Authorised workspace</span>
      </div>
      <div className="grid min-h-[270px] grid-cols-[110px_1fr] sm:grid-cols-[150px_1fr]">
        <aside className="border-r border-black/10 bg-[#20201f] p-3 text-white/80 sm:p-4">
          <div className="mb-7 text-[10px] font-medium uppercase tracking-[0.16em] text-white/40">Workspace</div>
          <div className="space-y-1 text-xs">
            {["Overview", "Work", "People", "Records"].map((item, i) => (
              <div key={item} className={`rounded-md px-2.5 py-2 ${i === 1 ? "bg-white/10 text-white" : ""}`}>
                {item}
              </div>
            ))}
          </div>
        </aside>
        <div className="p-4 sm:p-6">
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="text-[10px] uppercase tracking-[0.14em] text-black/40">Today</p>
              <h3 className="mt-1 text-lg font-semibold">Work in motion</h3>
            </div>
            <span className="text-xs text-black/45">{progress}/{org.steps.length} complete</span>
          </div>
          <div className="mt-5 space-y-2">
            {org.steps.map((step, i) => {
              const complete = i < progress;
              const active = i === progress;
              return (
                <div key={step.act} className="flex items-center gap-3 rounded-xl border border-black/8 bg-white px-3 py-3">
                  <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs ${complete ? "bg-[#181818] text-white" : active ? "border border-black/30" : "border border-black/10 text-black/30"}`}>
                    {complete ? "✓" : i + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className={`truncate text-xs font-medium ${!complete && !active ? "text-black/35" : ""}`}>
                      {complete ? step.done : step.act}
                    </p>
                    <p className="mt-0.5 text-[10px] text-black/40">{org.roles[step.by][0]}</p>
                  </div>
                  {active && <span className="text-[10px] font-medium text-black/50">Next</span>}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function PrimystRoleDemo() {
  const [selected, setSelected] = useState<number | null>(null);
  const [role, setRole] = useState(0);
  const [progress, setProgress] = useState<number[]>(ORGS.map(() => 0));
  const [selectorOpen, setSelectorOpen] = useState(false);

  useEffect(() => {
    const match = new URLSearchParams(window.location.search).get("org");
    const index = match ? Number(match) : NaN;
    if (Number.isInteger(index) && index >= 0 && index < ORGS.length) setSelected(index);
  }, []);

  const openOrg = (index: number) => {
    setSelected(index);
    setRole(0);
    setSelectorOpen(false);
    window.history.replaceState({}, "", `?org=${index}`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const backHome = () => {
    setSelected(null);
    setSelectorOpen(false);
    window.history.replaceState({}, "", window.location.pathname);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const bump = (index: number, value: number) =>
    setProgress((items) => items.map((item, i) => (i === index ? value : item)));

  if (selected !== null) {
    const org = ORGS[selected];
    const p = progress[selected];
    const done = p >= org.steps.length;
    const [, can, cannot] = org.roles[role];

    return (
      <main className="min-h-screen bg-[#e9e7e1] text-[#181818]">
        <header className="sticky top-0 z-30 border-b border-black/10 bg-[#e9e7e1]/90 backdrop-blur-xl">
          <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8">
            <button onClick={backHome} aria-label="Back to Primyst" className="w-28 sm:w-32">
              <Logo size="full" color="text-[#181818]" />
            </button>
            <div className="flex items-center gap-2">
              <button onClick={backHome} className="hidden rounded-full px-4 py-2 text-sm text-black/65 hover:bg-black/5 sm:block">Change organisation</button>
              <a href={CONTACT.whatsapp} className="rounded-full bg-[#181818] px-4 py-2 text-sm text-white">Talk to Primyst</a>
            </div>
          </div>
        </header>

        <div className="mx-auto max-w-7xl px-5 pb-16 pt-8 sm:px-8 sm:pt-12">
          <div className="flex flex-wrap items-center gap-2 text-xs text-black/45">
            <button onClick={backHome} className="hover:text-black">Primyst</button>
            <span>/</span>
            <span>{org.name}</span>
          </div>

          <div className="mt-8 grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-black/45">Organisation workspace</p>
              <h1 className="mt-4 font-serif text-5xl leading-[0.96] tracking-[-0.045em] sm:text-6xl">{org.name}</h1>
              <p className="mt-5 max-w-xl text-base leading-7 text-black/65">{org.blurb}</p>
            </div>
            <MiniWorkspace org={org} progress={p} />
          </div>

          <section className="mt-12 border-t border-black/10 pt-8">
            <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-black/45">Live workflow</p>
                <h2 className="mt-2 text-2xl font-semibold tracking-tight">See the same operation from every role.</h2>
              </div>
              <div className="flex flex-wrap gap-2">
                {org.roles.map((item, i) => (
                  <button
                    key={item[0]}
                    onClick={() => setRole(i)}
                    className={`rounded-full border px-4 py-2 text-xs transition ${i === role ? "border-[#181818] bg-[#181818] text-white" : "border-black/15 bg-white/40 hover:border-black/35"}`}
                  >
                    {item[0]}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-6 grid gap-5 lg:grid-cols-[0.72fr_1.28fr]">
              <div className="rounded-[1.4rem] border border-black/10 bg-[#f8f7f3] p-6">
                <p className="text-xs uppercase tracking-[0.14em] text-black/40">Current access</p>
                <p className="mt-4 text-lg font-semibold">{org.roles[role][0]}</p>
                <div className="mt-6 border-t border-black/10 pt-5">
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-black/40">Can</p>
                  <p className="mt-2 text-sm leading-6">{can}</p>
                  <p className="mt-5 text-xs font-semibold uppercase tracking-[0.12em] text-black/40">Cannot</p>
                  <p className="mt-2 text-sm leading-6 text-black/55">{cannot}</p>
                </div>
              </div>

              <div className="rounded-[1.4rem] border border-black/10 bg-[#f8f7f3] p-6">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs uppercase tracking-[0.14em] text-black/40">A job moving through the team</p>
                    <h3 className="mt-2 text-xl font-semibold">{org.job}</h3>
                  </div>
                  <span className="shrink-0 rounded-full bg-black/5 px-3 py-1 text-xs">{p}/{org.steps.length}</span>
                </div>

                <div className="mt-6">
                  {org.steps.map((step, i) => {
                    const state = i < p ? "done" : i === p ? "now" : "later";
                    const who = org.roles[step.by][0];

                    return (
                      <div key={step.act} className="relative flex gap-4 pb-6 last:pb-0">
                        {i < org.steps.length - 1 && <span className="absolute left-3.5 top-8 h-[calc(100%-12px)] w-px bg-black/10" />}
                        <span className={`relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs ${state === "done" ? "bg-[#181818] text-white" : state === "now" ? "border-2 border-[#181818] bg-[#f8f7f3]" : "border border-black/15 bg-[#f8f7f3] text-black/30"}`}>
                          {state === "done" ? "✓" : i + 1}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className={`text-sm font-medium ${state === "later" ? "text-black/35" : ""}`}>
                              {state === "done" ? step.done : step.act}
                            </p>
                            <span className="text-[11px] text-black/40">{who}</span>
                          </div>

                          {state === "now" && (
                            step.by === role ? (
                              <button onClick={() => bump(selected, p + 1)} className="mt-3 rounded-full bg-[#181818] px-4 py-2 text-xs font-medium text-white hover:bg-black/80">
                                Mark as done <Arrow />
                              </button>
                            ) : (
                              <button onClick={() => setRole(step.by)} className="mt-3 text-xs font-medium underline underline-offset-4">
                                Waiting on {who} · view their role
                              </button>
                            )
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {role === 0 && (
                  <div className="mt-7 grid grid-cols-2 gap-3 border-t border-black/10 pt-6">
                    {org.kpi.map((item) => (
                      <div key={item[0]} className="rounded-xl bg-black/[0.025] p-4">
                        <p className="text-2xl font-semibold tracking-tight">{done ? item[2] : item[1]}</p>
                        <p className="mt-1 text-xs text-black/50">{item[0]}</p>
                      </div>
                    ))}
                  </div>
                )}

                {done && (
                  <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-black/10 pt-5">
                    <p className="text-xs text-black/55">The job is complete. The owner’s view has updated.</p>
                    <button onClick={() => bump(selected, 0)} className="text-xs font-medium underline underline-offset-4">Run it again</button>
                  </div>
                )}
              </div>
            </div>
          </section>

          <section className="mt-14 rounded-[1.6rem] bg-[#181818] px-6 py-8 text-white sm:px-8 sm:py-10">
            <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs uppercase tracking-[0.18em] text-white/40">Build around the work</p>
                <h2 className="mt-3 max-w-2xl font-serif text-3xl leading-tight tracking-tight sm:text-4xl">Your real workflow should be the starting point.</h2>
              </div>
              <a href={CONTACT.whatsapp} className="inline-flex shrink-0 items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-medium text-[#181818]">
                Talk to Primyst <Arrow />
              </a>
            </div>
          </section>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#e9e7e1] text-[#181818]">
      <header className="border-b border-black/10">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8">
          <Logo size="sm" color="text-[#181818]" />
          <nav className="hidden items-center gap-8 text-sm text-black/60 md:flex">
            <a href="#overview" className="hover:text-black">Overview</a>
            <a href="#workflows" className="hover:text-black">Workflows</a>
            <a href="#solutions" className="hover:text-black">Solutions</a>
            <a href="#contact" className="hover:text-black">Contact</a>
          </nav>
          <button onClick={() => setSelectorOpen(true)} className="rounded-full bg-[#181818] px-4 py-2.5 text-sm text-white">
            View demo <span className="ml-1">↗</span>
          </button>
        </div>
      </header>

      <section id="overview" className="mx-auto max-w-7xl px-5 pb-0 pt-14 sm:px-8 sm:pt-20">
        <div className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-black/45">Primyst · Operations software</p>
            <h1 className="mt-5 max-w-4xl font-serif text-5xl leading-[0.94] tracking-[-0.05em] sm:text-6xl lg:text-[5.2rem]">
              Software built around how your organisation actually works.
            </h1>
          </div>
          <div className="max-w-md pb-2 lg:justify-self-end">
            <p className="text-base leading-7 text-black/65">
              The people, approvals, records and daily jobs in your organisation should fit together naturally. Primyst builds the workspace around that flow.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button onClick={() => setSelectorOpen(true)} className="inline-flex items-center gap-2 rounded-full bg-[#181818] px-5 py-3 text-sm font-medium text-white">
                Select an organisation <Arrow />
              </button>
              <a href="#workflows" className="inline-flex items-center rounded-full border border-black/15 px-5 py-3 text-sm font-medium hover:border-black/30">
                See how it works
              </a>
            </div>
          </div>
        </div>

        <div className="mt-14 sm:mt-20">
          <MiniWorkspace org={ORGS[0]} progress={0} />
        </div>
      </section>

      <section id="workflows" className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-28">
        <div className="grid gap-10 lg:grid-cols-[0.7fr_1.3fr]">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-black/45">01 · Workflows</p>
            <h2 className="mt-4 max-w-md font-serif text-4xl leading-tight tracking-[-0.035em] sm:text-5xl">One operation. Different responsibilities.</h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              ["People", "Each person sees the work they are responsible for."],
              ["Approvals", "Requests move to the person who can approve them."],
              ["Records", "The result stays attached to the work that produced it."],
              ["Visibility", "Owners get the picture without getting in everyone’s way."],
            ].map(([title, text]) => (
              <div key={title} className="rounded-[1.3rem] border border-black/10 bg-[#f8f7f3] p-6">
                <span className="text-xs text-black/35">0{["People", "Approvals", "Records", "Visibility"].indexOf(title) + 1}</span>
                <h3 className="mt-8 text-lg font-semibold">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-black/55">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="solutions" className="border-y border-black/10 bg-[#f3f1ec]">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-28">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-black/45">02 · Solutions</p>
              <h2 className="mt-4 font-serif text-4xl tracking-[-0.035em] sm:text-5xl">Start with the work, not a template.</h2>
            </div>
            <button onClick={() => setSelectorOpen(true)} className="inline-flex w-fit items-center gap-2 rounded-full border border-black/15 bg-white px-5 py-3 text-sm font-medium hover:border-black/30">
              Choose your organisation <Arrow />
            </button>
          </div>

          <div className="mt-10 grid overflow-hidden rounded-[1.5rem] border border-black/10 bg-[#181818] text-white lg:grid-cols-[1.15fr_0.85fr]">
            <div className="min-h-[280px] p-7 sm:p-9">
              <div className="flex h-full flex-col justify-between">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.18em] text-white/40">Choose a starting point</p>
                  <h3 className="mt-5 max-w-xl font-serif text-3xl leading-tight tracking-[-0.03em] sm:text-4xl">
                    Pick the kind of organisation closest to yours.
                  </h3>
                  <p className="mt-4 max-w-lg text-sm leading-6 text-white/55">
                    You will enter a focused demo built around its people, approvals, records and day-to-day work.
                  </p>
                </div>
                <button onClick={() => setSelectorOpen(true)} className="mt-8 inline-flex w-fit items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-medium text-[#181818]">
                  Select organisation <Arrow />
                </button>
              </div>
            </div>
            <div className="border-t border-white/10 bg-white/[0.04] p-7 sm:p-9 lg:border-l lg:border-t-0">
              <p className="text-[10px] uppercase tracking-[0.18em] text-white/40">Inside each demo</p>
              <div className="mt-7 space-y-4">
                {[
                  ["01", "People", "Who is responsible for each part of the work."],
                  ["02", "Flow", "What happens next, and who needs to act."],
                  ["03", "Visibility", "What the right person can see when it matters."],
                ].map(([number, title, description]) => (
                  <div key={number} className="flex gap-4 border-t border-white/10 pt-4 first:border-t-0 first:pt-0">
                    <span className="text-[10px] text-white/35">{number}</span>
                    <div>
                      <p className="text-sm font-medium">{title}</p>
                      <p className="mt-1 text-xs leading-5 text-white/45">{description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="contact" className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-28">
        <div className="rounded-[1.6rem] bg-[#181818] px-6 py-10 text-white sm:px-10 sm:py-12">
          <div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-white/40">03 · Start with your workflow</p>
              <h2 className="mt-4 max-w-2xl font-serif text-4xl leading-tight tracking-tight sm:text-5xl">Show us how the work moves. We will map the system around it.</h2>
            </div>
            <div className="flex flex-wrap gap-3">
              <a href={CONTACT.whatsapp} className="rounded-full bg-white px-5 py-3 text-sm font-medium text-[#181818]">WhatsApp</a>
              <a href={`mailto:${CONTACT.email}`} className="rounded-full border border-white/25 px-5 py-3 text-sm text-white">{CONTACT.email}</a>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-black/10 px-5 py-6 sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-2 text-xs text-black/45 sm:flex-row">
          <span>© {new Date().getFullYear()} Primyst Solutions</span>
          <span>Demo data only · Nothing here is saved.</span>
        </div>
      </footer>

      {selectorOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/35 p-3 backdrop-blur-sm sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-labelledby="org-selector-title">
          <button aria-label="Close organisation selector" className="absolute inset-0 cursor-default" onClick={() => setSelectorOpen(false)} />
          <div className="relative w-full max-w-3xl overflow-hidden rounded-[1.6rem] border border-black/10 bg-[#f8f7f3] shadow-2xl">
            <div className="flex items-start justify-between border-b border-black/10 p-6 sm:p-8">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-black/40">Demo workspace</p>
                <h2 id="org-selector-title" className="mt-2 font-serif text-3xl tracking-tight sm:text-4xl">Select your organisation</h2>
                <p className="mt-2 max-w-xl text-sm leading-6 text-black/55">Choose the closest fit. The next view is tailored to that organisation’s people and workflow.</p>
              </div>
              <button onClick={() => setSelectorOpen(false)} aria-label="Close" className="rounded-full border border-black/10 px-3 py-1.5 text-sm text-black/55 hover:text-black">×</button>
            </div>
            <div className="grid max-h-[62vh] overflow-y-auto sm:grid-cols-2">
              {ORGS.map((org, i) => (
                <button key={org.name} onClick={() => openOrg(i)} className="group border-b border-black/10 p-6 text-left transition hover:bg-white sm:p-7 sm:[&:nth-child(odd)]:border-r">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-black/35">{org.short}</span>
                    <span className="translate-x-0 text-black/35 transition group-hover:translate-x-1 group-hover:text-black">↗</span>
                  </div>
                  <h3 className="mt-8 text-base font-semibold">{org.name}</h3>
                  <p className="mt-2 max-w-sm text-sm leading-6 text-black/55">{org.blurb}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
