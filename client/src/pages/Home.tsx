import {
  ArrowLeft,
  ArrowUpRight,
  BarChart3,
  Bell,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronRight,
  CircleDollarSign,
  CreditCard,
  FileText,
  ImagePlus,
  LayoutDashboard,
  Menu,
  MoreHorizontal,
  Package,
  Pencil,
  Plus,
  Search,
  Settings2,
  ShieldCheck,
  Smartphone,
  TrendingUp,
  UserPlus,
  Users,
  WalletCards,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useLocation } from "wouter";

type Owner = {
  id: string;
  name: string;
  whatsapp: string;
  investment: number;
  photo?: string;
  profitEarned: number;
};

type Payment = {
  key: string;
  paidAt: string;
  amount: number;
  profit: number;
};

type Customer = {
  id: string;
  name: string;
  whatsapp: string;
  trackingId: string;
  photo?: string;
  model: string;
  actualAmount: number;
  markupPercent: number;
  totalPrice: number;
  advance: number;
  monthlyInstallment: number;
  pendingAmount: number;
  durationMonths: number;
  createdAt: string;
  payments: Payment[];
  years: number[];
};

type Page = "dashboard" | "customers" | "new-customer" | "owners" | "settings";

const ownerKey = "bizdata:owners";
const customerKey = "bizdata:customers";
const currentYear = new Date().getFullYear();
const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function money(value: number) {
  return `Rs ${Math.max(0, Math.round(value)).toLocaleString("en-PK")}`;
}

function readStorage<T>(key: string, fallback: T): T {
  try {
    const value = window.localStorage.getItem(key);
    return value ? (JSON.parse(value) as T) : fallback;
  } catch {
    return fallback;
  }
}

function saveStorage<T>(key: string, value: T) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Browser storage is optional; the app remains usable in-memory.
  }
}

function calculateDuration(total: number, monthly: number) {
  if (!monthly || monthly <= 0) return 0;
  return Math.ceil(total / monthly);
}

function durationLabel(months: number) {
  if (!months) return "—";
  const years = Math.floor(months / 12);
  const remaining = months % 12;
  if (years && remaining) return `${years} Year${years > 1 ? "s" : ""} ${remaining} Month${remaining > 1 ? "s" : ""}`;
  if (years) return `${years} Year${years > 1 ? "s" : ""}`;
  return `${months} Month${months > 1 ? "s" : ""}`;
}

function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part[0])
    .join("")
    .toUpperCase() || "?";
}

function AppMark({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`brand-lockup ${compact ? "brand-lockup--compact" : ""}`}>
      <span className="brand-mark"><span /><span /></span>
      {!compact && <span className="brand-word">BizData</span>}
    </div>
  );
}

function EmptyState({ icon: Icon, title, description, action }: { icon: typeof FileText; title: string; description: string; action?: React.ReactNode }) {
  return (
    <div className="empty-state">
      <div className="empty-icon"><Icon size={24} /></div>
      <h3>{title}</h3>
      <p>{description}</p>
      {action}
    </div>
  );
}

function MetricCard({ icon: Icon, label, value, detail, tone = "blue" }: { icon: typeof Users; label: string; value: string; detail: string; tone?: "blue" | "green" | "amber" | "navy" }) {
  return (
    <div className={`metric-card metric-card--${tone}`}>
      <div className="metric-top"><span className="metric-icon"><Icon size={18} /></span><ArrowUpRight size={16} className="metric-arrow" /></div>
      <span className="eyebrow">{label}</span>
      <strong>{value}</strong>
      <span className="metric-detail">{detail}</span>
    </div>
  );
}

function PhotoPicker({ value, onChange, label }: { value?: string; onChange: (value: string) => void; label: string }) {
  const fileId = `photo-${label.replace(/\s/g, "-").toLowerCase()}`;
  return (
    <label className="photo-picker" htmlFor={fileId}>
      {value ? <img src={value} alt="Selected profile" /> : <span className="photo-placeholder"><ImagePlus size={20} /><small>{label}</small></span>}
      <input id={fileId} type="file" accept="image/*" onChange={event => {
        const file = event.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => onChange(String(reader.result));
        reader.readAsDataURL(file);
      }} />
    </label>
  );
}

function SectionHeader({ eyebrow, title, description, action }: { eyebrow: string; title: string; description: string; action?: React.ReactNode }) {
  return (
    <div className="section-header">
      <div><span className="eyebrow">{eyebrow}</span><h1>{title}</h1><p>{description}</p></div>
      {action}
    </div>
  );
}

function FormField({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return <label className="form-field"><span>{label}</span>{children}{hint && <small>{hint}</small>}</label>;
}

function Dashboard({ owners, customers, onNavigate, onOpenCustomer }: { owners: Owner[]; customers: Customer[]; onNavigate: (page: Page) => void; onOpenCustomer: (id: string) => void }) {
  const activeDeals = customers.filter(customer => customer.pendingAmount > 0).length;
  const pending = customers.reduce((total, customer) => total + customer.pendingAmount, 0);
  const distributed = customers.reduce((total, customer) => total + customer.payments.reduce((sum, payment) => sum + payment.profit, 0), 0);
  return (
    <>
      <SectionHeader eyebrow="Operations overview" title="Good morning, admin" description="Keep every payment accounted for across your installment book." action={<button className="button button--primary" onClick={() => onNavigate("new-customer")}><Plus size={17} /> Add customer</button>} />
      <div className="metric-grid">
        <MetricCard icon={Users} label="Total users" value={customers.length.toString().padStart(2, "0")} detail={customers.length ? `${customers.length} customer${customers.length > 1 ? "s" : ""} on file` : "No records yet"} />
        <MetricCard icon={CreditCard} label="Active deals" value={activeDeals.toString().padStart(2, "0")} detail={activeDeals ? "Currently collecting" : "No active deals"} tone="navy" />
        <MetricCard icon={WalletCards} label="Pending collection" value={money(pending)} detail={pending ? "Across active deals" : "Will appear after deal creation"} tone="amber" />
        <MetricCard icon={TrendingUp} label="Profit distributed" value={money(distributed)} detail={distributed ? "From approved payments" : "No approved payments"} tone="green" />
      </div>
      <div className="dashboard-grid">
        <section className="panel panel--wide">
          <div className="panel-heading"><div><span className="eyebrow">Owner performance</span><h2>Investment partners</h2></div><button className="text-button" onClick={() => onNavigate("owners")}>Manage owners <ChevronRight size={15} /></button></div>
          {owners.length === 0 ? <EmptyState icon={Users} title="No owners added yet" description="Add up to four owners from settings to start tracking investment and profit shares." action={<button className="button button--secondary" onClick={() => onNavigate("owners")}><Plus size={16} /> Add owners</button>} /> : <div className="owner-list">{owners.map(owner => <div className="owner-row" key={owner.id}><div className="avatar">{owner.photo ? <img src={owner.photo} alt={owner.name} /> : initials(owner.name)}</div><div className="owner-main"><strong>{owner.name}</strong><span>{owner.whatsapp}</span></div><div className="owner-stat"><span>Investment</span><strong>{money(owner.investment)}</strong></div><div className="owner-stat"><span>Profit earned</span><strong className="positive">{money(owner.profitEarned)}</strong></div><ChevronRight size={17} className="muted-icon" /></div>)}</div>}
        </section>
        <section className="panel panel--side">
          <div className="panel-heading"><div><span className="eyebrow">Collection pulse</span><h2>Recent activity</h2></div><BarChart3 size={19} className="muted-icon" /></div>
          {customers.length === 0 ? <EmptyState icon={CircleDollarSign} title="Nothing to report" description="Approved monthly payments will appear here." /> : <div className="activity-list">{customers.slice(0, 4).map(customer => <button className="activity-row" key={customer.id} onClick={() => onOpenCustomer(customer.id)}><span className="activity-icon"><Smartphone size={16} /></span><span><strong>{customer.name}</strong><small>{customer.payments.length ? `${customer.payments.length} payment${customer.payments.length > 1 ? "s" : ""} approved` : "No payment approved"}</small></span><ChevronRight size={16} /></button>)}</div>}
        </section>
      </div>
      <section className="panel table-panel">
        <div className="panel-heading"><div><span className="eyebrow">Portfolio</span><h2>Latest customers</h2></div><button className="text-button" onClick={() => onNavigate("customers")}>View all <ChevronRight size={15} /></button></div>
        {customers.length === 0 ? <EmptyState icon={FileText} title="No data available" description="Please add a customer from the button above to start your ledger." action={<button className="button button--secondary" onClick={() => onNavigate("new-customer")}><UserPlus size={16} /> Create first customer</button>} /> : <CustomerTable customers={customers.slice(0, 5)} onOpenCustomer={onOpenCustomer} />}
      </section>
    </>
  );
}

function CustomerTable({ customers, onOpenCustomer }: { customers: Customer[]; onOpenCustomer: (id: string) => void }) {
  return <div className="table-wrap"><table><thead><tr><th>Customer</th><th>Tracking ID</th><th>Product</th><th>Pending</th><th>Status</th><th /></tr></thead><tbody>{customers.map(customer => <tr key={customer.id} onClick={() => onOpenCustomer(customer.id)}><td><div className="table-person"><span className="avatar avatar--small">{customer.photo ? <img src={customer.photo} alt={customer.name} /> : initials(customer.name)}</span><span><strong>{customer.name}</strong><small>{customer.whatsapp}</small></span></div></td><td><span className="mono">{customer.trackingId}</span></td><td>{customer.model}</td><td><strong>{money(customer.pendingAmount)}</strong></td><td><span className={`status-pill ${customer.pendingAmount === 0 ? "status-pill--green" : "status-pill--blue"}`}>{customer.pendingAmount === 0 ? "Completed" : "Collecting"}</span></td><td><ChevronRight size={17} className="muted-icon" /></td></tr>)}</tbody></table></div>;
}

function Customers({ customers, onNavigate, onOpenCustomer }: { customers: Customer[]; onNavigate: (page: Page) => void; onOpenCustomer: (id: string) => void }) {
  const [search, setSearch] = useState("");
  const filtered = customers.filter(customer => `${customer.name} ${customer.trackingId} ${customer.model}`.toLowerCase().includes(search.toLowerCase()));
  return <>
    <SectionHeader eyebrow="Customer book" title="Customers & deals" description="Search every customer, product, and outstanding balance from one place." action={<button className="button button--primary" onClick={() => onNavigate("new-customer")}><Plus size={17} /> New customer</button>} />
    <div className="toolbar"><div className="search-box"><Search size={17} /><input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search name, tracking ID or product" /></div><button className="button button--ghost"><Menu size={17} /> Filters</button></div>
    <section className="panel table-panel">{customers.length === 0 ? <EmptyState icon={Users} title="No customers yet" description="When you create a customer and deal, it will be listed here with its live pending balance." action={<button className="button button--secondary" onClick={() => onNavigate("new-customer")}><UserPlus size={16} /> Add the first customer</button>} /> : filtered.length === 0 ? <EmptyState icon={Search} title="No matching customers" description="Try a different name, tracking ID, or product model." /> : <CustomerTable customers={filtered} onOpenCustomer={onOpenCustomer} />}</section>
  </>;
}

function OwnerManagement({ owners, onSave, onNavigate }: { owners: Owner[]; onSave: (owner: Owner) => void; onNavigate: (page: Page) => void }) {
  const [editing, setEditing] = useState<Owner | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", whatsapp: "", investment: "", photo: "" });
  const isFull = owners.length >= 4 && !editing;
  const openForm = (owner?: Owner) => { setEditing(owner ?? null); setShowForm(true); setForm(owner ? { name: owner.name, whatsapp: owner.whatsapp, investment: String(owner.investment), photo: owner.photo ?? "" } : { name: "", whatsapp: "", investment: "", photo: "" }); };
  const closeForm = () => { setEditing(null); setShowForm(false); setForm({ name: "", whatsapp: "", investment: "", photo: "" }); };
  const submit = (event: React.FormEvent) => { event.preventDefault(); if (!form.name.trim() || !form.whatsapp.trim()) return; onSave({ id: editing?.id ?? crypto.randomUUID(), name: form.name.trim(), whatsapp: form.whatsapp.trim(), investment: Number(form.investment) || 0, photo: form.photo, profitEarned: editing?.profitEarned ?? 0 }); closeForm(); };
  return <>
    <SectionHeader eyebrow="Settings / ownership" title="Owners" description="Keep the four investment partners, their capital, and equal profit allocation up to date." action={<button className="button button--primary" onClick={() => openForm()} disabled={isFull}><Plus size={17} /> Add owner</button>} />
    <div className="callout"><ShieldCheck size={18} /><div><strong>Owner rule</strong><p>BizData supports exactly four owners. Approved deal profit is divided equally across the four ownership slots.</p></div><span className="count-badge">{owners.length} / 4</span></div>
    {owners.length === 0 ? <section className="panel"><EmptyState icon={Users} title="No owners added yet" description="Add your four owners to start recording investment and profit performance." action={<button className="button button--secondary" onClick={() => openForm()}><Plus size={16} /> Add first owner</button>} /></section> : <div className="owner-card-grid">{owners.map(owner => <section className="owner-card" key={owner.id}><div className="owner-card-top"><div className="avatar avatar--large">{owner.photo ? <img src={owner.photo} alt={owner.name} /> : initials(owner.name)}</div><button className="icon-button" onClick={() => openForm(owner)} aria-label={`Edit ${owner.name}`}><Pencil size={16} /></button></div><span className="eyebrow">Owner {owners.indexOf(owner) + 1}</span><h3>{owner.name}</h3><p>{owner.whatsapp}</p><div className="owner-card-stats"><span><small>Investment</small><strong>{money(owner.investment)}</strong></span><span><small>Profit earned</small><strong className="positive">{money(owner.profitEarned)}</strong></span></div></section>)}</div>}
    <div className="panel panel--soft"><div className="panel-heading"><div><span className="eyebrow">Admin workspace</span><h2>Quick settings</h2></div><Settings2 size={19} className="muted-icon" /></div><div className="settings-link" onClick={() => onNavigate("settings")}><span className="settings-link-icon"><ShieldCheck size={17} /></span><span><strong>Access & data preferences</strong><small>Review the private admin workspace configuration.</small></span><ChevronRight size={17} /></div></div>
    {editing !== null || (form.name !== "" || form.whatsapp !== "" || form.investment !== "") ? null : null}
    <OwnerFormDialog open={showForm} form={form} setForm={setForm} onClose={closeForm} onSubmit={submit} editing={editing} />
  </>;
}

function OwnerFormDialog({ open, form, setForm, onClose, onSubmit, editing }: { open: boolean; form: { name: string; whatsapp: string; investment: string; photo: string }; setForm: React.Dispatch<React.SetStateAction<{ name: string; whatsapp: string; investment: string; photo: string }>>; onClose: () => void; onSubmit: (event: React.FormEvent) => void; editing: Owner | null }) {
  if (!open) return null;
  return <div className="modal-backdrop" onMouseDown={onClose}><div className="modal" onMouseDown={event => event.stopPropagation()}><div className="modal-heading"><div><span className="eyebrow">Owner profile</span><h2>{editing ? "Edit owner" : "Add owner"}</h2></div><button className="icon-button" onClick={onClose}><X size={18} /></button></div><form onSubmit={onSubmit}><div className="form-layout"><PhotoPicker label="Upload photo" value={form.photo} onChange={photo => setForm(current => ({ ...current, photo }))} /><div className="form-stack"><FormField label="Owner name"><input required value={form.name} onChange={event => setForm(current => ({ ...current, name: event.target.value }))} placeholder="e.g. Sara Taj" /></FormField><FormField label="WhatsApp number"><input required value={form.whatsapp} onChange={event => setForm(current => ({ ...current, whatsapp: event.target.value }))} placeholder="+92 300 1234567" /></FormField><FormField label="Total investment"><input type="number" min="0" value={form.investment} onChange={event => setForm(current => ({ ...current, investment: event.target.value }))} placeholder="0" /></FormField></div></div><div className="modal-actions"><button type="button" className="button button--ghost" onClick={onClose}>Cancel</button><button className="button button--primary" type="submit">{editing ? "Save changes" : "Add owner"}</button></div></form></div></div>;
}

function NewCustomer({ onSave, onNavigate }: { onSave: (customer: Customer) => boolean; onNavigate: (page: Page) => void }) {
  const [form, setForm] = useState({ name: "", whatsapp: "", trackingId: "", photo: "", model: "", actualAmount: "", markupPercent: "", advance: "", monthlyInstallment: "" });
  const [formError, setFormError] = useState("");
  const actual = Number(form.actualAmount) || 0;
  const markup = Number(form.markupPercent) || 0;
  const advance = Number(form.advance) || 0;
  const monthly = Number(form.monthlyInstallment) || 0;
  const totalPrice = actual + actual * markup / 100;
  const pendingAmount = Math.max(0, totalPrice - advance);
  const durationMonths = calculateDuration(pendingAmount, monthly);
  const update = (field: keyof typeof form, value: string) => setForm(current => ({ ...current, [field]: value }));
  const submit = (event: React.FormEvent) => { event.preventDefault(); setFormError(""); if (!form.name || !form.whatsapp || !form.trackingId || !form.model || actual <= 0 || monthly <= 0) { setFormError("Add the required customer and repayment details, including a monthly installment greater than zero."); return; } const saved = onSave({ id: crypto.randomUUID(), name: form.name, whatsapp: form.whatsapp, trackingId: form.trackingId, photo: form.photo, model: form.model, actualAmount: actual, markupPercent: markup, totalPrice, advance, monthlyInstallment: monthly, pendingAmount, durationMonths, createdAt: new Date().toISOString(), payments: [], years: [currentYear] }); if (!saved) { setFormError("That tracking ID already exists. Please choose a unique ID."); return; } onNavigate("customers"); };
  return <>
    <SectionHeader eyebrow="Customer book / new deal" title="Add customer" description="Create the customer profile and let BizData calculate the full repayment plan as you type." action={<button className="button button--ghost" onClick={() => onNavigate("customers")}><ArrowLeft size={17} /> Back to customers</button>} />
    <form onSubmit={submit} className="creation-layout"><div className="form-column"><section className="panel form-panel"><div className="panel-heading"><div><span className="eyebrow">01 / Customer profile</span><h2>Who is taking the deal?</h2></div><Users size={19} className="muted-icon" /></div><div className="form-layout"><PhotoPicker label="Upload photo" value={form.photo} onChange={photo => update("photo", photo)} /><div className="form-stack"><FormField label="Full name"><input required value={form.name} onChange={event => update("name", event.target.value)} placeholder="Customer name" /></FormField><FormField label="WhatsApp number"><input required value={form.whatsapp} onChange={event => update("whatsapp", event.target.value)} placeholder="+92 300 1234567" /></FormField><FormField label="Tracking ID" hint="Use a unique code you can find quickly."><input required value={form.trackingId} onChange={event => update("trackingId", event.target.value)} placeholder="e.g. BD-2026-001" /></FormField></div></div></section><section className="panel form-panel"><div className="panel-heading"><div><span className="eyebrow">02 / Deal details</span><h2>Set the repayment plan</h2></div><Package size={19} className="muted-icon" /></div><div className="form-grid"><FormField label="Product / mobile model"><input required value={form.model} onChange={event => update("model", event.target.value)} placeholder="e.g. iPhone 14 Pro" /></FormField><FormField label="Actual amount"><input required type="number" min="0" value={form.actualAmount} onChange={event => update("actualAmount", event.target.value)} placeholder="20,000" /></FormField><FormField label="Markup percentage"><div className="input-suffix"><input type="number" min="0" value={form.markupPercent} onChange={event => update("markupPercent", event.target.value)} placeholder="40" /><span>%</span></div></FormField><FormField label="Advance payment"><input type="number" min="0" value={form.advance} onChange={event => update("advance", event.target.value)} placeholder="10,000" /></FormField><FormField label="Monthly installment"><input required type="number" min="0.01" value={form.monthlyInstallment} onChange={event => update("monthlyInstallment", event.target.value)} placeholder="5,000" /></FormField></div></section>{formError && <div className="form-error" role="alert">{formError}</div>}<div className="form-actions"><button type="button" className="button button--ghost" onClick={() => onNavigate("customers")}>Cancel</button><button type="submit" className="button button--primary"><Check size={17} /> Save customer & deal</button></div></div><aside className="calculation-card"><div className="calc-head"><span className="eyebrow">Live calculation</span><span className="calc-dot" /></div><h2>Repayment snapshot</h2><p>These values update instantly from the deal details.</p><div className="calc-list"><div><span>Actual amount</span><strong>{money(actual)}</strong></div><div><span>Markup ({markup}%)</span><strong>{money(actual * markup / 100)}</strong></div><div className="calc-total"><span>Total price</span><strong>{money(totalPrice)}</strong></div><div><span>Advance paid</span><strong>{money(advance)}</strong></div><div className="calc-pending"><span>Pending amount</span><strong>{money(pendingAmount)}</strong></div><div><span>Estimated duration</span><strong>{durationLabel(durationMonths)}</strong></div></div><div className="calc-note"><CircleDollarSign size={16} /><span>Profit on each approved installment is calculated from the saved markup percentage.</span></div></aside></form>
  </>;
}

function CustomerDetail({ customer, owners, onBack, onUpdate }: { customer: Customer; owners: Owner[]; onBack: () => void; onUpdate: (customer: Customer, profit: number) => void }) {
  const [selectedYear, setSelectedYear] = useState(customer.years[0] ?? currentYear);
  const [showMore, setShowMore] = useState(false);
  const paymentsByKey = new Map(customer.payments.map(payment => [payment.key, payment]));
  const approvedProfit = customer.payments.reduce((total, payment) => total + payment.profit, 0);
  const ownerShare = owners.length === 4 ? approvedProfit / 4 : 0;
  const approvePayment = (monthIndex: number) => {
    const key = `${selectedYear}-${monthIndex}`;
    const existing = paymentsByKey.get(key);
    if (existing) {
      const nextPayments = customer.payments.filter(payment => payment.key !== key);
      onUpdate({ ...customer, payments: nextPayments, pendingAmount: Math.min(customer.totalPrice - customer.advance, customer.pendingAmount + existing.amount) }, -existing.profit);
      return;
    }
    if (customer.pendingAmount <= 0) return;
    const amount = Math.min(customer.monthlyInstallment, customer.pendingAmount);
    const profit = amount * customer.markupPercent / 100;
    const payment = { key, paidAt: new Date().toISOString(), amount, profit };
    onUpdate({ ...customer, payments: [...customer.payments, payment], pendingAmount: Math.max(0, customer.pendingAmount - amount) }, profit);
  };
  const addNextYear = () => { const next = Math.max(...customer.years, currentYear) + 1; onUpdate({ ...customer, years: [...customer.years, next] }, 0); setSelectedYear(next); };
  return <>
    <div className="detail-back"><button className="text-button" onClick={onBack}><ArrowLeft size={16} /> Back to customers</button><span className="detail-id">{customer.trackingId}</span></div>
    <div className="detail-hero"><div className="detail-person"><div className="avatar avatar--hero">{customer.photo ? <img src={customer.photo} alt={customer.name} /> : initials(customer.name)}</div><div><span className="eyebrow">Customer profile</span><h1>{customer.name}</h1><p>{customer.whatsapp || "WhatsApp number not added"} <span className="dot-separator">•</span> {customer.model}</p></div></div><span className={`status-pill ${customer.pendingAmount === 0 ? "status-pill--green" : "status-pill--blue"}`}>{customer.pendingAmount === 0 ? "Completed" : "Active deal"}</span></div>
    <div className="detail-metrics"><div><span>Original amount</span><strong>{money(customer.actualAmount)}</strong></div><div><span>Total price</span><strong>{money(customer.totalPrice)}</strong></div><div><span>Pending amount</span><strong className="blue-text">{money(customer.pendingAmount)}</strong></div><div><span>Installment</span><strong>{money(customer.monthlyInstallment)}<small> / month</small></strong></div></div>
    <div className="detail-grid"><section className="panel"><div className="panel-heading"><div><span className="eyebrow">Payment tracker</span><h2>Installments</h2></div><button className="button button--secondary" onClick={addNextYear}><Plus size={16} /> Add next year</button></div><div className="year-tabs">{customer.years.map(year => <button key={year} className={selectedYear === year ? "active" : ""} onClick={() => setSelectedYear(year)}>{year}</button>)}</div><div className="month-grid">{monthNames.map((month, index) => { const payment = paymentsByKey.get(`${selectedYear}-${index}`); return <button key={month} className={`month-card ${payment ? "month-card--paid" : ""}`} onClick={() => approvePayment(index)} disabled={!payment && customer.pendingAmount <= 0}><span>{month}</span><strong>{payment ? <CheckCircle2 size={22} /> : <span className="month-empty">{money(customer.monthlyInstallment)}</span>}</strong><small>{payment ? "Paid" : "Mark paid"}</small></button>; })}</div><p className="helper-text"><CheckCircle2 size={14} /> Click a month to approve the payment from the customer's WhatsApp proof. Click again to undo.</p></section><aside className="panel profit-panel"><div className="panel-heading"><div><span className="eyebrow">Automatic profit</span><h2>Distribution</h2></div><TrendingUp size={19} className="positive" /></div><div className="profit-highlight"><span>Approved profit</span><strong>{money(approvedProfit)}</strong><small>{customer.payments.length} approved payment{customer.payments.length !== 1 ? "s" : ""}</small></div><div className="profit-rule"><span>Markup rate</span><strong>{customer.markupPercent}%</strong></div><div className="profit-rule"><span>Profit per installment</span><strong>{money(customer.monthlyInstallment * customer.markupPercent / 100)}</strong></div><div className="owner-share-box"><div><span>Equal share / owner</span><strong>{owners.length === 4 ? money(ownerShare) : "Pending 4 owners"}</strong></div><Users size={18} /></div>{owners.length < 4 && <p className="warning-text"><ShieldCheck size={15} /> Add all four owners to activate equal profit split tracking.</p>}</aside></div>
    <section className="panel table-panel"><div className="panel-heading"><div><span className="eyebrow">Audit trail</span><h2>Payment history</h2></div><button className="icon-button" onClick={() => setShowMore(value => !value)}><MoreHorizontal size={18} /></button></div>{customer.payments.length === 0 ? <EmptyState icon={CalendarDays} title="No payments approved" description="Use the month grid above to mark the first payment when it arrives." /> : <div className="table-wrap"><table><thead><tr><th>Period</th><th>Approved date</th><th>Amount</th><th>Profit</th><th>Status</th></tr></thead><tbody>{(showMore ? customer.payments : customer.payments.slice(-5).reverse()).map(payment => <tr key={payment.key}><td className="mono">{payment.key}</td><td>{new Date(payment.paidAt).toLocaleDateString("en-PK", { day: "numeric", month: "short", year: "numeric" })}</td><td><strong>{money(payment.amount)}</strong></td><td className="positive"><strong>{money(payment.profit)}</strong></td><td><span className="status-pill status-pill--green"><Check size={13} /> Paid</span></td></tr>)}</tbody></table></div>}</section>
  </>;
}

function Settings({ owners, customers }: { owners: Owner[]; customers: Customer[] }) {
  return <><SectionHeader eyebrow="Workspace settings" title="Settings" description="A private operating space for the BizData admin team." /><div className="settings-grid"><section className="panel"><div className="panel-heading"><div><span className="eyebrow">Workspace</span><h2>Access & privacy</h2></div><ShieldCheck size={20} className="positive" /></div><div className="settings-list"><div><span className="settings-symbol"><ShieldCheck size={17} /></span><span><strong>Admin-only workspace</strong><small>Only the configured admin should access this financial data.</small></span><span className="status-pill status-pill--green">Protected</span></div><div><span className="settings-symbol"><FileText size={17} /></span><span><strong>Records stored locally for preview</strong><small>Connect Supabase to make owners, customers, and payments persistent across devices.</small></span><span className="status-pill status-pill--blue">Ready to connect</span></div></div></section><section className="panel"><div className="panel-heading"><div><span className="eyebrow">Current totals</span><h2>Data footprint</h2></div><BarChart3 size={20} className="muted-icon" /></div><div className="data-footprint"><div><strong>{owners.length}</strong><span>Owners added</span></div><div><strong>{customers.length}</strong><span>Customers added</span></div><div><strong>{customers.reduce((total, customer) => total + customer.payments.length, 0)}</strong><span>Payments approved</span></div></div></section></div></>;
}

export default function Home() {
  const [location, setLocation] = useLocation();
  const [owners, setOwners] = useState<Owner[]>(() => readStorage(ownerKey, []));
  const [customers, setCustomers] = useState<Customer[]>(() => readStorage(customerKey, []));
  const customerId = location.match(/^\/customers\/([^/]+)/)?.[1];
  const page: Page = customerId ? "customers" : location === "/owners" ? "owners" : location === "/settings" ? "settings" : location === "/customers/new" ? "new-customer" : location === "/customers" ? "customers" : "dashboard";
  const selectedCustomer = customerId ? customers.find(customer => customer.id === customerId) : undefined;
  useEffect(() => saveStorage(ownerKey, owners), [owners]);
  useEffect(() => saveStorage(customerKey, customers), [customers]);
  const navigate = (next: Page) => setLocation(next === "dashboard" ? "/" : next === "new-customer" ? "/customers/new" : `/${next}`);
  const saveOwner = (owner: Owner) => setOwners(current => { const existing = current.some(item => item.id === owner.id); return existing ? current.map(item => item.id === owner.id ? owner : item) : [...current, owner]; });
  const saveCustomer = (customer: Customer) => { if (customers.some(existing => existing.trackingId.trim().toLowerCase() === customer.trackingId.trim().toLowerCase())) return false; setCustomers(current => [...current, customer]); return true; };
  const updateCustomer = (next: Customer, profit: number) => { setCustomers(current => current.map(customer => customer.id === next.id ? next : customer)); if (profit !== 0) setOwners(current => current.map(owner => ({ ...owner, profitEarned: Math.max(0, owner.profitEarned + (current.length === 4 ? profit / 4 : 0)) }))); };
  const navItems = [{ label: "Overview", page: "dashboard" as Page, icon: LayoutDashboard }, { label: "Customers", page: "customers" as Page, icon: Users }, { label: "Owners", page: "owners" as Page, icon: WalletCards }, { label: "Settings", page: "settings" as Page, icon: Settings2 }];
  return <div className="app-shell"><header className="topbar"><div className="topbar-inner"><AppMark /><nav className="desktop-nav">{navItems.map(item => <button key={item.page} className={page === item.page ? "active" : ""} onClick={() => navigate(item.page)}><item.icon size={16} />{item.label}</button>)}</nav><div className="topbar-actions"><button className="icon-button notification-button" aria-label="Notifications"><Bell size={18} /><span /></button><div className="admin-chip"><span className="admin-avatar">ST</span><span><strong>Admin</strong><small>Private workspace</small></span></div></div></div></header><main className="main-content">{selectedCustomer ? <CustomerDetail customer={selectedCustomer} owners={owners} onBack={() => navigate("customers")} onUpdate={updateCustomer} /> : page === "dashboard" ? <Dashboard owners={owners} customers={customers} onNavigate={navigate} onOpenCustomer={id => setLocation(`/customers/${id}`)} /> : page === "customers" ? <Customers customers={customers} onNavigate={navigate} onOpenCustomer={id => setLocation(`/customers/${id}`)} /> : page === "new-customer" ? <NewCustomer onSave={saveCustomer} onNavigate={navigate} /> : page === "owners" ? <OwnerManagement owners={owners} onSave={saveOwner} onNavigate={navigate} /> : <Settings owners={owners} customers={customers} />}</main><nav className="mobile-nav">{navItems.map(item => <button key={item.page} className={page === item.page ? "active" : ""} onClick={() => navigate(item.page)}><item.icon size={19} /><span>{item.label}</span></button>)}</nav></div>;
}
