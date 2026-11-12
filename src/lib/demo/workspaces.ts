export type Role = [name: string, person: string, can: string, cannot: string];
export type Workspace = {
  id: string;
  name: string;
  nav: string[];
  roles: Role[];
  job: [string, string];
  steps: { by: number; act: string; done: string }[];
  kpi: string[][];
  chart: string;
  bars: number[];
  table: string;
  rows: string[][];
};

export const WORKSPACES: Record<string, Workspace> = {
  clinic: {
    id: "clinic",
    name: "Private clinic",
    nav: ["Overview", "Patients", "Appointments", "Billing", "Reports"],
    roles: [
      ["Owner", "Dr. Hughes", "See patients, revenue and staff activity", "Edit clinical notes"],
      ["Admin", "Rachel", "Manage billing, insurance and records", "Write prescriptions"],
      ["Doctor", "Dr. Reynolds", "Record consultations and prescriptions", "Change prices or see revenue"],
      ["Receptionist", "Jessica", "Book and check in patients", "Open clinical notes"],
    ],
    job: ["Olivia Bennett", "Follow-up visit · 10:30"],
    steps: [
      { by: 3, act: "Check the patient in", done: "Checked in at reception, 10:24" },
      { by: 2, act: "Record the consultation", done: "Consultation recorded, prescription issued" },
      { by: 1, act: "Raise the invoice", done: "Invoice raised and paid by card" },
    ],
    kpi: [["Patients seen today", "11", "12", "+9%"], ["Revenue today", "$1,840", "$1,920", "+4%"], ["Waiting now", "3", "2", "-1"]],
    chart: "Patients per day, last 8 days",
    bars: [48, 62, 55, 71, 66, 84, 78, 90],
    table: "Today’s appointments",
    rows: [["Daniel Brooks", "Consultation · 09:00", "Completed"], ["Sarah Mitchell", "Lab review · 11:15", "Waiting"]],
  },
  property: {
    id: "property",
    name: "Property management",
    nav: ["Overview", "Requests", "Units", "Payments", "Reports"],
    roles: [
      ["Owner", "Mr. Harrison", "See costs and rent for every property", "Assign repair crews"],
      ["Manager", "Karen", "Assign repairs and follow up tenants", "Change owner payout settings"],
      ["Maintenance", "Tom", "Update repairs and log costs", "See rent or other tenants"],
      ["Tenant", "Chris", "Report faults and track own requests", "See other units"],
    ],
    job: ["Leaking kitchen pipe", "Unit 4B"],
    steps: [
      { by: 3, act: "Report the leak", done: "Reported with a photo by the tenant" },
      { by: 1, act: "Assign to maintenance", done: "Assigned to Tom, plumber" },
      { by: 2, act: "Mark fixed and log the cost", done: "Fixed, parts and labour $85" },
    ],
    kpi: [["Open requests", "3", "2", "-1"], ["Repair spend", "$410", "$495", "+$85"], ["Rent collected", "$12,400", "$12,400", "96%"]],
    chart: "Repair spend, last 8 months",
    bars: [40, 55, 35, 68, 52, 74, 60, 82],
    table: "Maintenance requests",
    rows: [["Bathroom tap dripping", "Unit 6C", "Assigned"], ["Cracked window pane", "Unit 1D", "Waiting"]],
  },
  construction: {
    id: "construction",
    name: "Construction firm",
    nav: ["Overview", "Site reports", "Approvals", "Payments", "Job costs"],
    roles: [
      ["Owner", "Mr. Walker", "See budget, spend and profit per job", "File site reports"],
      ["Project manager", "Ian", "Approve purchases against the budget", "Pay suppliers"],
      ["Site supervisor", "Mike", "File daily reports and request materials", "See budgets or profit"],
      ["Accountant", "Hannah", "Pay suppliers and record costs", "Approve site requests"],
    ],
    job: ["40 bags of cement", "Block B · Materials request"],
    steps: [
      { by: 2, act: "File the report and request cement", done: "Daily report filed, 40 bags requested" },
      { by: 1, act: "Approve against the budget", done: "Approved, within the materials budget" },
      { by: 3, act: "Pay the supplier", done: "Supplier paid $520" },
    ],
    kpi: [["Materials spent", "$18,400", "$18,920", "+$520"], ["Budget left", "$6,100", "$5,580", "-8%"], ["Open requests", "4", "3", "-1"]],
    chart: "Materials spend, last 8 weeks",
    bars: [35, 50, 62, 45, 70, 58, 76, 88],
    table: "Material requests",
    rows: [["Rebar delivery", "Block A · Supplier paid", "Completed"], ["Scaffolding hire", "Block C · Awaiting approval", "Waiting"]],
  },
  school: {
    id: "school",
    name: "School",
    nav: ["Overview", "Students", "Results", "Fees", "Reports"],
    roles: [
      ["Proprietor", "Mrs. Thompson", "See enrolment and fee collection", "Edit marks"],
      ["Admin", "Beth", "Publish results and track fees", "Enter marks"],
      ["Teacher", "Mr. Davies", "Take attendance and enter marks", "See fees"],
      ["Parent", "Grace", "See their child’s results and balance", "See other children"],
    ],
    job: ["Primary 5 results", "Term 2 · 32 pupils"],
    steps: [
      { by: 2, act: "Submit the marks", done: "Marks submitted for Primary 5" },
      { by: 1, act: "Publish the results", done: "Results published to parents" },
      { by: 3, act: "View the result and pay the balance", done: "Result viewed, balance of $120 paid" },
    ],
    kpi: [["Fees collected", "$41,200", "$41,320", "+3%"], ["Outstanding fees", "$6,800", "$6,680", "-2%"], ["Attendance today", "94%", "94%", "+1%"]],
    chart: "Fees collected, last 8 weeks",
    bars: [30, 44, 58, 52, 66, 72, 80, 86],
    table: "Class activity",
    rows: [["Primary 3 attendance", "Marked · 29 of 31 present", "Completed"], ["JSS 1 results", "Awaiting marks", "Waiting"]],
  },
  logistics: {
    id: "logistics",
    name: "Logistics company",
    nav: ["Overview", "Trips", "Drivers", "Invoices", "Reports"],
    roles: [
      ["Owner", "Mr. Dawson", "See trips, fuel cost and delays", "Assign drivers"],
      ["Dispatcher", "Sarah", "Assign deliveries and track trips", "See invoices or profit"],
      ["Driver", "Mark", "Update trip status and upload proof", "See other drivers or pricing"],
      ["Accountant", "Paul", "Invoice completed trips", "Reassign deliveries"],
    ],
    job: ["Harbour Road warehouse", "Delivery · 12 pallets"],
    steps: [
      { by: 1, act: "Assign to a driver", done: "Assigned to Mark, truck 7" },
      { by: 2, act: "Confirm delivery with proof", done: "Delivered, signed proof uploaded" },
      { by: 3, act: "Send the invoice", done: "Invoice sent for $640" },
    ],
    kpi: [["Trips today", "8", "9", "+1"], ["Fuel cost today", "$310", "$334", "+8%"], ["Delays", "2", "2", "0"]],
    chart: "Trips completed, last 8 days",
    bars: [52, 60, 48, 72, 66, 80, 70, 88],
    table: "Active trips",
    rows: [["Airport cargo pickup", "Truck 3 · On route", "In transit"], ["Market delivery", "Truck 5 · Delivered", "Completed"]],
  },
};
