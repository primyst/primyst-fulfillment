import "./mockup.css";

const screens = [
  ["Dashboard", "/mockup/dashboard"],
  ["Orders", "/mockup/orders"],
  ["Payment & Inventory", "/mockup/payment"],
  ["Fulfilment", "/mockup/fulfilment"],
  ["Customers", "/mockup/customers"],
  ["Staff & Permissions", "/mockup/staff"],
  ["Activity & Audit", "/mockup/activity"],
  ["Mobile Dashboard", "/mockup/mobile"],
];

export default function MockupIndex() {
  return (
    <main className="mockup-page">
      <div className="mockup-frame">
        <div className="mockup-topbar">
          <div className="mockup-brand"><span className="mockup-logo">P</span><div>Primyst Solutions<small>Marketing mockup screens</small></div></div>
        </div>
        <div className="mockup-main">
          <div className="mockup-heading">
            <div><div className="mockup-eyebrow">Primyst Fulfilment</div><h1 className="mockup-title">Business operations, designed for the way businesses work.</h1><p className="mockup-subtitle">Standalone screens for product presentation. Each screen is independently accessible for screenshots and marketing assets.</p></div>
          </div>
          <div className="mockup-links">{screens.map(([label, href]) => <a key={href} href={href}>{label}</a>)}</div>
          <div className="mockup-panel">
            <h3>Screen set</h3>
            <div className="mockup-list">{screens.map(([label, href], i) => <div className="mockup-row" key={href}><div className="mockup-row-main"><div className="mockup-row-title">{String(i + 1).padStart(2, "0")} · {label}</div><div className="mockup-row-meta">{href}</div></div><span className="mockup-pill blue">Open screen</span></div>)}</div>
          </div>
        </div>
      </div>
    </main>
  );
}