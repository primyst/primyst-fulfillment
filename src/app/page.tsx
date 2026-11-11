"use client";
import { useState } from "react";

const CONTACT = {
  whatsapp: "https://wa.me/2347035612652",
  whatsappLabel: "+234 703 561 2652",
  email: "primyst.solutions@gmail.com",
};

function Logo({ className = "", size = "md", color = "text-ink" }: { className?: string; size?: "sm" | "md" | "lg" | "xl" | "full"; color?: string }) {
  const w = { sm: "w-32", md: "w-48", lg: "w-64", xl: "w-80", full: "w-full" }[size];
  return (
    <div className={`${w} ${color} transition-colors duration-300 ${className}`}>
      <svg viewBox="0 0 460 119" preserveAspectRatio="xMidYMid meet" className="h-auto w-full" xmlns="http://www.w3.org/2000/svg">
        <g transform="translate(0.000000,119.000000) scale(0.100000,-0.100000)" fill="currentColor" stroke="none">
          <path d="M1847 979 c-74 -18 -135 -65 -156 -122 -7 -17 -11 -109 -11 -222 0 -106 -3 -200 -6 -209 -5 -12 -21 -16 -65 -16 l-59 0 0 210 0 210 60 0 60 0 0 70 0 70 -205 0 -206 0 3 -67 3 -68 58 -3 57 -3 0 -209 0 -210 -82 0 -83 0 -31 53 -31 53 38 36 c58 56 73 92 73 178 0 89 -14 121 -78 177 -64 56 -96 63 -310 63 l-186 0 0 -70 0 -71 -57 59 c-76 76 -98 82 -317 82 l-176 0 0 -350 0 -350 85 0 85 0 0 100 0 100 93 0 c132 0 161 11 230 82 l57 59 0 -170 0 -171 80 0 80 0 2 63 c0 34 1 69 0 77 -1 8 1 27 4 43 5 26 8 27 69 27 l64 0 37 -67 c20 -38 47 -79 58 -92 43 -49 62 -51 421 -51 l335 0 0 269 c0 232 2 272 16 285 22 23 60 20 84 -6 19 -20 20 -34 20 -219 l0 -197 33 -48 c78 -118 259 -129 354 -21 46 52 53 91 53 293 0 163 2 183 18 197 25 23 58 21 82 -3 19 -19 20 -33 20 -285 l0 -265 80 0 80 0 0 273 c0 250 -2 276 -20 316 -37 80 -107 124 -200 124 -66 0 -123 -22 -162 -64 -53 -55 -58 -81 -58 -287 0 -176 -1 -190 -20 -210 -24 -26 -47 -28 -78 -6 -21 15 -22 20 -22 198 0 219 -9 256 -76 315 -27 23 -59 42 -82 46 -20 3 -46 8 -57 10 -11 2 -37 -1 -58 -6z m-1346 -178 c25 -25 29 -37 29 -81 0 -44 -4 -56 -29 -81 -28 -27 -34 -29 -110 -29 l-81 0 0 110 0 110 81 0 c76 0 82 -2 110 -29z m564 7 c31 -27 43 -85 26 -127 -20 -46 -63 -63 -156 -59 l-80 3 -3 80 c-5 128 -7 125 98 125 78 0 92 -3 115 -22z" />
          <path d="M2693 823 c2 -82 9 -165 16 -185 20 -65 71 -120 139 -153 l61 -30 1 -92 0 -93 80 0 80 0 0 94 0 93 46 18 c81 31 132 88 159 178 l11 37 31 -43 c45 -64 98 -86 224 -94 120 -7 139 -17 139 -73 0 -64 -14 -69 -201 -72 l-164 -3 -3 -68 -3 -67 188 0 c207 0 240 8 295 66 74 79 76 224 4 295 -52 51 -81 61 -199 67 -122 6 -147 18 -147 70 0 60 11 62 288 62 l252 0 0 -189 c0 -104 3 -202 6 -219 9 -43 69 -111 118 -133 25 -11 64 -19 99 -19 l58 0 -3 68 -3 67 -40 3 c-22 2 -45 8 -52 14 -10 8 -13 61 -13 209 l0 199 90 0 90 0 0 70 0 70 -449 0 c-506 0 -491 2 -560 -76 l-41 -47 0 62 0 61 -85 0 -85 0 0 -144 c0 -132 -2 -146 -23 -177 -15 -23 -37 -38 -65 -48 -38 -12 -48 -11 -88 4 -74 28 -84 54 -84 223 l0 142 -86 0 -86 0 5 -147z" />
          <path d="M4338 421 c-67 -60 -29 -161 60 -161 102 1 127 132 35 179 -35 18 -60 13 -95 -18z" />
        </g>
      </svg>
    </div>
  );
}

type Role = [name: string, can: string, cannot: string];
type Step = { by: number; act: string; done: string };
type Org = { name: string; blurb: string; job: string; roles: Role[]; steps: Step[]; kpi: [string, string, string][] };

const ORGS: Org[] = [
  {
    name: "Private clinic",
    blurb: "Appointments, consultations, prescriptions and billing in one flow.",
    job: "Amara Obi, follow-up visit, 10:30",
    roles: [
      ["Owner", "See daily patients, revenue and staff activity", "Edit clinical notes"],
      ["Admin", "Manage billing, insurance and patient records", "Write prescriptions"],
      ["Doctor", "Record consultations and prescriptions", "Change prices or see revenue"],
      ["Receptionist", "Book and check in patients", "Open clinical notes"],
    ],
    steps: [
      { by: 3, act: "Check the patient in", done: "Checked in at reception, 10:24" },
      { by: 2, act: "Record the consultation", done: "Consultation recorded, prescription issued" },
      { by: 1, act: "Raise the invoice", done: "Invoice raised and paid by card" },
    ],
    kpi: [["Patients seen today", "11", "12"], ["Revenue today", "$1,840", "$1,920"]],
  },
  {
    name: "Property management",
    blurb: "Maintenance requests, rent and running costs, tracked per unit.",
    job: "Leaking kitchen pipe, Unit 4B",
    roles: [
      ["Owner", "See costs and rent status for each property", "Assign repair crews"],
      ["Manager", "Assign repairs and follow up with tenants", "Change owner payout settings"],
      ["Maintenance", "Update repair status and log costs", "See rent or other tenants"],
      ["Tenant", "Report faults and track their own requests", "See other units"],
    ],
    steps: [
      { by: 3, act: "Report the leak", done: "Reported with a photo by the tenant" },
      { by: 1, act: "Assign to maintenance", done: "Assigned to Tunde, plumber" },
      { by: 2, act: "Mark fixed and log the cost", done: "Fixed, parts and labour $85" },
    ],
    kpi: [["Open requests", "3", "2"], ["Repair spend this month", "$410", "$495"]],
  },
  {
    name: "Construction firm",
    blurb: "Site reports, material approvals and supplier payments for every job.",
    job: "Block B, 40 bags of cement",
    roles: [
      ["Owner", "See budget, spend and profit for each job", "File site reports"],
      ["Project manager", "Approve purchases against the job budget", "Pay suppliers"],
      ["Site supervisor", "File daily reports and request materials", "See budgets or profit"],
      ["Accountant", "Pay suppliers and record costs", "Approve site requests"],
    ],
    steps: [
      { by: 2, act: "File the report and request cement", done: "Daily report filed, 40 bags requested" },
      { by: 1, act: "Approve against the budget", done: "Approved, within the materials budget" },
      { by: 3, act: "Pay the supplier", done: "Supplier paid $520" },
    ],
    kpi: [["Materials spent", "$18,400", "$18,920"], ["Materials budget left", "$6,100", "$5,580"]],
  },
  {
    name: "School",
    blurb: "Attendance, results and fees, seen by staff and parents.",
    job: "Primary 5, Term 2 results",
    roles: [
      ["Proprietor", "See enrolment and fee collection", "Edit marks"],
      ["Admin", "Publish results and track fees", "Enter marks"],
      ["Teacher", "Take attendance and enter marks", "See fees"],
      ["Parent", "See their child’s results and fee balance", "See other children"],
    ],
    steps: [
      { by: 2, act: "Submit the marks", done: "Marks submitted for Primary 5" },
      { by: 1, act: "Publish the results", done: "Results published to parents" },
      { by: 3, act: "View the result and pay the balance", done: "Result viewed, balance of $120 paid" },
    ],
    kpi: [["Fees collected this term", "$41,200", "$41,320"], ["Outstanding fees", "$6,800", "$6,680"]],
  },
  {
    name: "Logistics company",
    blurb: "Deliveries, driver updates and invoicing, from dispatch to payment.",
    job: "Delivery to the Harbour Road warehouse",
    roles: [
      ["Owner", "See trips, fuel cost and delays", "Assign drivers"],
      ["Dispatcher", "Assign deliveries and track every trip", "See invoices or profit"],
      ["Driver", "Update trip status and upload proof", "See other drivers or pricing"],
      ["Accountant", "Invoice completed trips and track payments", "Reassign deliveries"],
    ],
    steps: [
      { by: 1, act: "Assign to a driver", done: "Assigned to Musa, truck 7" },
      { by: 2, act: "Confirm delivery with proof", done: "Delivered, signed proof uploaded" },
      { by: 3, act: "Send the invoice", done: "Invoice sent for $640" },
    ],
    kpi: [["Trips completed today", "8", "9"], ["Delays today", "2", "2"]],
  },
];

export default function PrimystRoleDemo() {
  const [o, setO] = useState(0);
  const [r, setR] = useState(0);
  const [prog, setProg] = useState<number[]>(ORGS.map(() => 0));
  const org = ORGS[o];
  const p = prog[o];
  const done = p >= org.steps.length;
  const [, can, cannot] = org.roles[r];
  const bump = (v: number) => setProg((a) => a.map((x, i) => (i === o ? v : x)));
  const btn = (on: boolean) =>
    `rounded-full border px-4 py-2 text-sm transition-colors ${on ? "border-[#181818] bg-[#181818] text-[#f5f4f0]" : "border-[#181818]/25 hover:border-[#181818]"}`;

  return (
    <main className="min-h-screen bg-[#e9e7e1] text-[#181818]">
      <div className="mx-auto max-w-3xl px-5 py-10">
        <Logo size="sm" color="text-[#181818]" />
        <h1 className="mt-10 text-3xl font-semibold leading-tight sm:text-4xl">Software built around how your business actually runs.</h1>
        <p className="mt-4 max-w-xl text-base leading-relaxed text-[#181818]/75">
          Every business has people who do different jobs, someone who approves, and someone who needs to see the result. Primyst builds the system that matches that. Pick a kind of organization below, then switch between its roles to watch one job move through.
        </p>

        <h2 className="mt-12 text-sm font-medium">Choose an organization</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {ORGS.map((g, i) => (
            <button key={g.name} onClick={() => { setO(i); setR(0); }} className={btn(i === o)}>{g.name}</button>
          ))}
        </div>
        <p className="mt-3 text-sm text-[#181818]/65">{org.blurb}</p>

        <h2 className="mt-10 text-sm font-medium">View it as</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {org.roles.map((x, i) => (
            <button key={x[0]} onClick={() => setR(i)} className={btn(i === r)}>{x[0]}</button>
          ))}
        </div>

        <section className="mt-5 rounded-2xl border border-[#181818]/15 bg-[#f5f4f0] p-5 sm:p-6">
          <p className="text-sm"><span className="font-medium">Can:</span> {can}</p>
          <p className="mt-1 text-sm text-[#181818]/65"><span className="font-medium text-[#181818]">Cannot:</span> {cannot}</p>

          <h3 className="mt-6 text-lg font-semibold">{org.job}</h3>
          <ol className="mt-2">
            {org.steps.map((s, i) => {
              const st = i < p ? "done" : i === p ? "now" : "later";
              const who = org.roles[s.by][0];
              return (
                <li key={i} className="flex gap-3 border-t border-[#181818]/10 py-3">
                  <span className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs ${st === "done" ? "bg-[#181818] text-[#f5f4f0]" : st === "now" ? "border-2 border-[#181818]" : "border border-[#181818]/25 text-[#181818]/40"}`}>
                    {st === "done" ? "✓" : i + 1}
                  </span>
                  <div className="flex-1">
                    <p className={st === "later" ? "text-[#181818]/40" : ""}>{st === "done" ? s.done : s.act}</p>
                    <p className="text-xs text-[#181818]/50">{who}</p>
                    {st === "now" && (s.by === r ? (
                      <button onClick={() => bump(p + 1)} className="mt-2 rounded-full bg-[#181818] px-4 py-2 text-sm text-[#f5f4f0]">Mark as done</button>
                    ) : (
                      <button onClick={() => setR(s.by)} className="mt-2 text-sm underline underline-offset-4">Waiting on {who}. View as {who}</button>
                    ))}
                  </div>
                </li>
              );
            })}
          </ol>

          {r === 0 && (
            <div className="mt-4 grid grid-cols-2 gap-3 border-t border-[#181818]/10 pt-5">
              {org.kpi.map((k) => (
                <div key={k[0]}>
                  <p className="text-2xl font-semibold">{done ? k[2] : k[1]}</p>
                  <p className="text-xs text-[#181818]/60">{k[0]}</p>
                </div>
              ))}
              <p className="col-span-2 text-xs text-[#181818]/55">These figures update when the team finishes the job. Switch roles to move it along.</p>
            </div>
          )}

          {done && (
            <div className="mt-4 flex items-center justify-between gap-3 border-t border-[#181818]/10 pt-4">
              <p className="text-sm">The job is complete. The owner’s figures are updated.</p>
              <button onClick={() => bump(0)} className="shrink-0 text-sm underline underline-offset-4">Run it again</button>
            </div>
          )}
        </section>
        <p className="mt-3 text-xs text-[#181818]/50">Demo data only. Nothing here is saved.</p>

        <section className="mt-14 rounded-2xl bg-[#181818] p-6 text-[#f5f4f0] sm:p-8">
          <h2 className="text-2xl font-semibold">Need something like this for your business?</h2>
          <p className="mt-2 max-w-md text-[#f5f4f0]/70">Tell me how your operation runs and I will build the system around it.</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <a href={CONTACT.whatsapp} className="rounded-full bg-[#f5f4f0] px-5 py-2.5 text-sm font-medium text-[#181818]">WhatsApp {CONTACT.whatsappLabel}</a>
            <a href={`mailto:${CONTACT.email}`} className="rounded-full border border-[#f5f4f0]/40 px-5 py-2.5 text-sm">{CONTACT.email}</a>
          </div>
        </section>
      </div>
    </main>
  );
}
