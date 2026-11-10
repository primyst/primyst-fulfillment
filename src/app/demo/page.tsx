import Link from "next/link";

const roles = [
  {
    role: "Owner",
    value: "OWNER",
    description: "Monitor the business, operational performance and activity.",
    areas: ["Business overview", "Revenue", "Operational activity"],
  },
  {
    role: "Administrator",
    value: "ADMINISTRATOR",
    description: "Manage staff, access and core business records.",
    areas: ["Staff management", "Access", "Business records"],
  },
  {
    role: "Operations Manager",
    value: "OPERATIONS_MANAGER",
    description: "Manage customers, orders, inventory and fulfilment.",
    areas: ["Customers", "Orders", "Inventory", "Fulfilment"],
  },
  {
    role: "Warehouse Staff",
    value: "WAREHOUSE_STAFF",
    description: "Process orders through picking, packing and dispatch.",
    areas: ["Fulfilment queue", "Picking", "Packing", "Dispatch"],
  },
  {
    role: "Accountant",
    value: "ACCOUNTANT",
    description: "Track payments, revenue and financial activity.",
    areas: ["Payments", "Revenue", "Orders", "Activity"],
  },
];

export default function DemoPage() {
  return (
    <main className="demo-role-page">
      <header className="demo-header">
        <Link className="landing-brand" href="/">
          <span className="landing-brand-mark">P</span>
          <span>
            <strong>Primyst Fulfilment</strong>
            <small>Operations Control Centre</small>
          </span>
        </Link>
        <span className="demo-mode-badge">DEMO MODE</span>
      </header>

      <section className="demo-role-intro">
        <span className="landing-kicker">Explore the system</span>
        <h1>Choose a role.</h1>
        <p>
          See how different teams interact with the same operation.
          Choose a role to explore its workspace and responsibilities.
        </p>
      </section>

      <section className="demo-role-grid" aria-label="Demo roles">
        {roles.map((item, index) => (
          <article className="demo-role-select-card" key={item.value}>
            <div className="demo-role-card-top">
              <span className="landing-role-number">0{index + 1}</span>
              <span className="demo-role-label">Demo workspace</span>
            </div>

            <div>
              <h2>{item.role}</h2>
              <p>{item.description}</p>
            </div>

            <div className="demo-role-areas">
              {item.areas.map((area) => <span key={area}>{area}</span>)}
            </div>

            <Link className="btn-primary demo-role-button" href={`/demo/${item.value.toLowerCase().replaceAll("_", "-")}`}>
              Explore as {item.role}
              <span aria-hidden="true">→</span>
            </Link>
          </article>
        ))}
      </section>

      <footer className="demo-footer">
        <Link href="/">← Back to overview</Link>
        <span>Simulated business environment · No account required</span>
      </footer>
    </main>
  );
}
