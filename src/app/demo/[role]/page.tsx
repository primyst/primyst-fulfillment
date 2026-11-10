import { notFound } from "next/navigation";
import { DemoShell } from "@/components/demo-shell";

type RoleConfig = {
  value: string;
  label: string;
  description: string;
  metrics: [string, string, string][];
  sections: { id: string; eyebrow: string; title: string; description: string; rows: [string, string, string][] }[];
};

const roles: Record<string, RoleConfig> = {
  owner: {
    value: "OWNER",
    label: "Owner",
    description: "A high-level view of business performance, operational activity and where attention is needed.",
    metrics: [["Confirmed revenue", "£48,620", "This month"], ["Orders", "184", "This month"], ["Paid orders", "151", "82% of orders"], ["Pending fulfilment", "18", "Warehouse queue"], ["Low stock", "7", "Items to review"], ["Active staff", "12", "Across operations"]],
    sections: [
      { id: "orders", eyebrow: "Order control", title: "Current operation", description: "A quick view of where orders are moving through the business.", rows: [["Paid", "151", "Ready or processing"], ["Awaiting payment", "21", "Needs confirmation"], ["Fulfilled", "132", "Completed warehouse flow"], ["Cancelled", "4", "Closed orders"]] },
      { id: "activity", eyebrow: "Traceability", title: "Recent activity", description: "Important actions recorded across the operation.", rows: [["Payment confirmed", "ORD-1048", "Accountant"], ["Order dispatched", "ORD-1041", "Warehouse Staff"], ["Product updated", "SKU-204", "Administrator"], ["Stock adjusted", "SKU-118", "Operations Manager"]] },
    ],
  },
  administrator: {
    value: "ADMINISTRATOR",
    label: "Administrator",
    description: "Manage the people, access and core records that keep the operation structured.",
    metrics: [["Active staff", "12", "Current team"], ["Pending access", "2", "Awaiting activation"], ["Customers", "86", "Business records"], ["Products", "342", "Catalogue records"], ["Audit events", "1,284", "Recorded actions"], ["System status", "Healthy", "All services"]],
    sections: [
      { id: "staff", eyebrow: "Access control", title: "Staff directory", description: "Different responsibilities, controlled access.", rows: [["Aisha Bello", "Operations Manager", "Active"], ["Daniel Cole", "Warehouse Staff", "Active"], ["Mariam Yusuf", "Accountant", "Active"], ["David Grant", "Warehouse Staff", "Pending"]] },
      { id: "records", eyebrow: "Core records", title: "Business records", description: "The records administrators keep organised and available to the operation.", rows: [["Customers", "86", "Active records"], ["Products", "342", "Catalogue records"], ["Categories", "18", "Product groups"], ["Audit events", "1,284", "Recorded actions"]] },
    ],
  },
  "operations-manager": {
    value: "OPERATIONS_MANAGER",
    label: "Operations Manager",
    description: "Run the connected flow from customer order through payment, inventory and fulfilment.",
    metrics: [["Open orders", "33", "Current"], ["Awaiting payment", "7", "Need confirmation"], ["Paid orders", "26", "Ready / processing"], ["Low stock", "7", "At threshold"], ["Pending fulfilment", "18", "Warehouse queue"], ["Customers", "86", "Active records"]],
    sections: [
      { id: "customers", eyebrow: "Customers", title: "Recent customers", description: "Customers currently active in the operation.", rows: [["Northstar Homeware", "Lagos", "12 orders"], ["Greenfield Retail", "Manchester", "9 orders"], ["Oak & Co.", "Birmingham", "7 orders"], ["Harbour Stores", "Leeds", "5 orders"]] },
      { id: "orders", eyebrow: "Orders", title: "Order pipeline", description: "Orders moving through the commercial workflow.", rows: [["ORD-1048", "PAID", "£2,840"], ["ORD-1047", "AWAITING_PAYMENT", "£1,260"], ["ORD-1046", "PAID", "£4,120"], ["ORD-1045", "DRAFT", "£780"]] },
      { id: "inventory", eyebrow: "Inventory", title: "Stock requiring attention", description: "Items approaching or below their configured threshold.", rows: [["SKU-118", "Packaging Tape", "8 units"], ["SKU-204", "Storage Crate", "12 units"], ["SKU-091", "Label Roll", "15 units"], ["SKU-317", "Shipping Box", "18 units"]] },
      { id: "fulfilment", eyebrow: "Fulfilment", title: "Warehouse pipeline", description: "Paid orders progressing through fulfilment.", rows: [["ORD-1048", "PICKING", "Warehouse A"], ["ORD-1046", "PACKING", "Warehouse A"], ["ORD-1042", "DISPATCHED", "Courier booked"], ["ORD-1039", "DELIVERED", "Completed"]] },
    ],
  },
  "warehouse-staff": {
    value: "WAREHOUSE_STAFF",
    label: "Warehouse Staff",
    description: "Work through the fulfilment queue from picking to packing and dispatch.",
    metrics: [["Pending", "6", "Ready to pick"], ["Picking", "4", "In progress"], ["Packing", "3", "Being packed"], ["Dispatched", "11", "Today"], ["Delivered", "28", "This week"], ["Exceptions", "2", "Need attention"]],
    sections: [
      { id: "picking", eyebrow: "Picking", title: "Orders ready to pick", description: "Paid orders waiting for warehouse picking.", rows: [["ORD-1048", "Northstar Homeware", "12 lines"], ["ORD-1046", "Greenfield Retail", "8 lines"], ["ORD-1044", "Oak & Co.", "5 lines"], ["ORD-1043", "Harbour Stores", "7 lines"]] },
      { id: "packing", eyebrow: "Packing", title: "Packing queue", description: "Picked orders ready to be packed.", rows: [["ORD-1041", "12 cartons", "Priority"], ["ORD-1040", "7 cartons", "Standard"], ["ORD-1038", "4 cartons", "Standard"]] },
      { id: "dispatch", eyebrow: "Dispatch", title: "Dispatch board", description: "Orders prepared for collection or courier handoff.", rows: [["ORD-1037", "DPD", "Ready"], ["ORD-1036", "DHL", "Collected"], ["ORD-1035", "Royal Mail", "Ready"], ["ORD-1031", "DPD", "Collected"]] },
    ],
  },
  accountant: {
    value: "ACCOUNTANT",
    label: "Accountant",
    description: "Track confirmed payments, revenue and the financial side of the order operation.",
    metrics: [["Confirmed revenue", "£48,620", "This month"], ["Payments", "151", "Confirmed"], ["Awaiting payment", "21", "Outstanding"], ["Average order", "£321", "Paid orders"], ["Refunds", "£1,240", "This month"], ["Unpaid value", "£6,840", "Outstanding"]],
    sections: [
      { id: "payments", eyebrow: "Payments", title: "Recent payments", description: "Confirmed transactions recorded against orders.", rows: [["PAY-9821", "ORD-1048", "£2,840"], ["PAY-9820", "ORD-1046", "£4,120"], ["PAY-9819", "ORD-1042", "£1,680"], ["PAY-9818", "ORD-1039", "£920"]] },
      { id: "orders", eyebrow: "Outstanding", title: "Orders awaiting payment", description: "Orders that have not yet been confirmed as paid.", rows: [["ORD-1047", "Greenfield Retail", "£1,260"], ["ORD-1045", "Oak & Co.", "£780"], ["ORD-1034", "Harbour Stores", "£2,400"], ["ORD-1030", "Northstar Homeware", "£2,400"]] },
      { id: "activity", eyebrow: "Traceability", title: "Financial activity", description: "Recent events relevant to payment and revenue tracking.", rows: [["Payment confirmed", "ORD-1048", "Bank transfer"], ["Payment confirmed", "ORD-1046", "Card POS"], ["Refund recorded", "ORD-1021", "£320"], ["Payment confirmed", "ORD-1042", "Bank transfer"]] },
    ],
  },
};

export default async function DemoRolePage({ params }: { params: Promise<{ role: string }> }) {
  const { role } = await params;
  const config = roles[role];

  if (!config) notFound();

  return (
    <DemoShell role={config.value}>
      <div className="page-heading">
        <div>
          <p className="eyebrow">Viewing as {config.label}</p>
          <h1 className="page-title">{config.label} workspace</h1>
          <p className="page-description">{config.description}</p>
        </div>
        <span className="badge badge-blue">Simulated workspace</span>
      </div>

      <section className="metric-grid">
        {config.metrics.map(([label, value, hint]) => (
          <article className="card metric-card" key={label}>
            <div className="metric-label">{label}</div>
            <div className="metric-value">{value}</div>
            <div className="metric-hint">{hint}</div>
          </article>
        ))}
      </section>

      <div className="demo-section-grid">
        {config.sections.map((section) => (
          <section className="card card-pad demo-data-section" id={section.id} key={section.id}>
            <div className="section-heading">
              <div>
                <p className="eyebrow">{section.eyebrow}</p>
                <h2>{section.title}</h2>
                <p className="page-description">{section.description}</p>
              </div>
              <button type="button" disabled>Demo</button>
            </div>
            <div className="table-wrap demo-table-wrap">
              <table className="data-table">
                <tbody>
                  {section.rows.map(([a, b, c]) => (
                    <tr key={`${a}-${b}`}>
                      <td><strong>{a}</strong></td>
                      <td>{b}</td>
                      <td><span className="badge badge-neutral">{c}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ))}
      </div>

      <section className="demo-bottom-cta">
        <div>
          <p className="eyebrow">Your operation</p>
          <h2>This is what a connected business workspace can look like.</h2>
          <p>We design and build digital systems around the processes, people and information inside your business.</p>
        </div>
        <a className="btn-primary landing-primary" href="/">Talk to Primyst <span aria-hidden="true">→</span></a>
      </section>
    </DemoShell>
  );
}
