import { CheckCircle2, X } from "lucide-react";
import { C } from "../theme/tokens";
import { estadoStyle } from "../utils/formatters";

export function Badge({ children, estado }) {
  const s = estadoStyle(estado);
  return (
    <span
      className="kf-body"
      style={{
        background: s.bg,
        color: s.fg,
        fontSize: 12,
        fontWeight: 600,
        padding: "3px 10px",
        borderRadius: 999,
        whiteSpace: "nowrap",
      }}
    >
      {children}
    </span>
  );
}

export function IconBtn({ icon: Icon, label, onClick, tone = "default" }) {
  const tones = {
    default: { fg: C.inkSoft, hover: C.surfaceAlt },
    danger: { fg: C.coral, hover: C.coralBg },
    primary: { fg: C.primary, hover: C.primaryLight },
  };
  const t = tones[tone] || tones.default;
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      onClick={onClick}
      className="kf-focus"
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        width: 32,
        height: 32,
        borderRadius: 8,
        border: `1px solid ${C.border}`,
        background: C.surface,
        color: t.fg,
        cursor: "pointer",
        transition: "background .15s",
      }}
      onMouseEnter={(e) => (e.currentTarget.style.background = t.hover)}
      onMouseLeave={(e) => (e.currentTarget.style.background = C.surface)}
    >
      <Icon size={15} strokeWidth={2} />
    </button>
  );
}

export function Modal({ title, onClose, children, width = 560 }) {
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(19,36,32,0.45)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 50,
        padding: 12,
      }}
      onClick={onClose}
    >
      <div
        className="kf-anim"
        onClick={(e) => e.stopPropagation()}
        style={{
          background: C.surface,
          borderRadius: 16,
          width: "100%",
          maxWidth: width,
          maxHeight: "90vh",
          overflowY: "auto",
          boxShadow: "0 20px 60px rgba(15,40,35,0.25)",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "16px 20px",
            borderBottom: `1px solid ${C.border}`,
            position: "sticky",
            top: 0,
            background: C.surface,
            borderRadius: "16px 16px 0 0",
            zIndex: 10,
          }}
        >
          <h3 className="kf-display" style={{ margin: 0, fontSize: 16, fontWeight: 600, color: C.ink }}>
            {title}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="kf-focus"
            style={{ border: "none", background: "none", cursor: "pointer", color: C.slate, padding: 4 }}
          >
            <X size={20} />
          </button>
        </div>
        <div style={{ padding: 18 }}>{children}</div>
      </div>
    </div>
  );
}

export function Field({ label, children }) {
  return (
    <label className="kf-body" style={{ display: "block", marginBottom: 14 }}>
      <span style={{ display: "block", fontSize: 12.5, fontWeight: 600, color: C.inkSoft, marginBottom: 6 }}>
        {label}
      </span>
      {children}
    </label>
  );
}

export function StatCard({ icon: Icon, label, value, sub, tone = "primary" }) {
  const tones = {
    primary: { bg: C.primaryLight, fg: C.primaryDark },
    amber: { bg: C.amberBg, fg: C.amber },
    blue: { bg: C.blueBg, fg: C.blue },
    coral: { bg: C.coralBg, fg: C.coral },
  };
  const t = tones[tone] || tones.primary;
  return (
    <div
      style={{
        background: C.surface,
        border: `1px solid ${C.border}`,
        borderRadius: 14,
        padding: 18,
        display: "flex",
        flexDirection: "column",
        gap: 10,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span style={{ fontSize: 13, color: C.slate, fontWeight: 500 }}>{label}</span>
        <div
          style={{
            width: 30,
            height: 30,
            borderRadius: 8,
            background: t.bg,
            color: t.fg,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Icon size={15} />
        </div>
      </div>
      <span className="kf-display" style={{ fontSize: 26, fontWeight: 700, color: C.ink }}>
        {value}
      </span>
      {sub && <span style={{ fontSize: 12.5, color: C.slate }}>{sub}</span>}
    </div>
  );
}

export function MiniBars({ data }) {
  const max = Math.max(...data.map((d) => d.v), 1);
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 10, height: 120, padding: "0 4px" }}>
      {data.map((d, i) => (
        <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
          <div
            title={`${d.label}: ${d.v}`}
            style={{
              width: "100%",
              maxWidth: 26,
              height: `${Math.max(4, (d.v / max) * 88)}px`,
              borderRadius: 6,
              background: i === data.length - 1 ? C.primary : C.primarySoft,
            }}
          />
          <span style={{ fontSize: 11, color: C.slate }}>{d.label}</span>
        </div>
      ))}
    </div>
  );
}

export function EmptyPanel({ icon: Icon, text }) {
  return (
    <div
      style={{
        background: C.surface,
        border: `1px dashed ${C.borderStrong}`,
        borderRadius: 14,
        padding: 36,
        textAlign: "center",
        color: C.slate,
      }}
    >
      {Icon && <Icon size={26} style={{ marginBottom: 8, opacity: 0.7 }} />}
      <p style={{ margin: 0, fontSize: 13.5 }}>{text}</p>
    </div>
  );
}

export function Toast({ message }) {
  if (!message) return null;
  return (
    <div
      className="kf-anim"
      style={{
        position: "fixed",
        bottom: 24,
        right: 24,
        background: C.ink,
        color: "#fff",
        padding: "12px 18px",
        borderRadius: 11,
        fontSize: 13.5,
        display: "flex",
        alignItems: "center",
        gap: 8,
        boxShadow: "0 12px 30px rgba(0,0,0,0.2)",
        zIndex: 80,
      }}
    >
      <CheckCircle2 size={16} color={C.primarySoft} /> {message}
    </div>
  );
}
