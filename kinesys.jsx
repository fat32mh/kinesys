import React, { useState, useMemo } from "react";
import {
  LayoutDashboard, Users, CalendarDays, Receipt, FileText, LogOut,
  Search, Filter, Phone, MapPin, Stethoscope, ShieldCheck, ChevronRight,
  ChevronLeft, Plus, Pencil, Trash2, ClipboardList, X, Paperclip,
  Printer, Download, CheckCircle2, Clock, AlertCircle, Activity,
  UserRound, CalendarPlus, FilePlus2, ArrowLeft, Menu, Bell, TrendingUp,
  BadgeCheck, CircleDollarSign, FolderOpen, Image as ImageIcon, FileBarChart2
} from "lucide-react";

/* ============================================================
   DESIGN TOKENS — identidad "Kinesys"
   Paleta clínica cálida-fría: verde bosque/teal (recuperación,
   movimiento, calma) + tinta grafito + coral suave solo para
   alertas puntuales. Nada de crema+terracota ni dark+neón.
   ============================================================ */
const C = {
  bg: "#F5F7F6",
  surface: "#FFFFFF",
  surfaceAlt: "#EFF4F2",
  border: "#E1E8E5",
  borderStrong: "#CBD6D2",
  ink: "#132420",
  inkSoft: "#3F524D",
  slate: "#6B7C77",
  primary: "#0F6B5C",
  primaryDark: "#0A4F44",
  primaryLight: "#E2F0EC",
  primarySoft: "#CFE7E0",
  amber: "#B5750A",
  amberBg: "#FBEEDA",
  coral: "#C1483D",
  coralBg: "#FBE7E4",
  blue: "#2C6E8F",
  blueBg: "#E6F0F5",
};

function FontStyles() {
  return (
    <style>{`
      @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Lexend:wght@500;600;700&display=swap');
      .kf-body { font-family: 'Inter', system-ui, sans-serif; }
      .kf-display { font-family: 'Lexend', 'Inter', system-ui, sans-serif; }
      * { box-sizing: border-box; }
      ::-webkit-scrollbar { width: 8px; height: 8px; }
      ::-webkit-scrollbar-thumb { background: #CBD6D2; border-radius: 8px; }
      .kf-focus:focus-visible { outline: 2px solid ${C.primary}; outline-offset: 2px; }
      @keyframes kfIn { from { opacity:0; transform: translateY(6px);} to {opacity:1; transform:none;} }
      .kf-anim { animation: kfIn .28s ease both; }
    `}</style>
  );
}

/* ============================================================
   MOCK DATA
   ============================================================ */
const OBRAS_SOCIALES = ["OSDE", "Swiss Medical", "IOMA", "PAMI", "Galeno", "Particular"];

const PACIENTES_INIT = [
  {
    id: "p1", nombre: "Marina", apellido: "Ferreyra", dni: "34.221.980",
    fechaNacimiento: "1989-03-14", telefono: "291 455-1023",
    domicilio: "Av. Alem 1245, Bahía Blanca", diagnostico: "Lumbalgia crónica L4-L5",
    obraSocial: "OSDE", numeroAfiliado: "0221459873", estado: "Activo",
    contactoEmergencia: "Julián Ferreyra (esposo) · 291 455-0099",
    antecedentes: "Hernia de disco 2021, sin cirugía. Sedentarismo.",
    medicaciones: "Ibuprofeno 400mg SOS",
    observaciones: "Responde bien a terapia manual + core.",
    ultimaSesion: "2026-07-21", proximaSesion: "2026-07-25", sesionesRealizadas: 18,
    avatarColor: C.primary,
  },
  {
    id: "p2", nombre: "Ricardo", apellido: "Nuñez", dni: "22.884.312",
    fechaNacimiento: "1968-11-02", telefono: "291 402-7781",
    domicilio: "San Martín 552, Bahía Blanca", diagnostico: "Post-quirúrgico rodilla (LCA)",
    obraSocial: "IOMA", numeroAfiliado: "IOMA-77213", estado: "Activo",
    contactoEmergencia: "Laura Nuñez (hija) · 291 402-1120",
    antecedentes: "Cirugía de reconstrucción LCA 05/2026.",
    medicaciones: "Meloxicam 15mg",
    observaciones: "Fase de fortalecimiento, buena adherencia.",
    ultimaSesion: "2026-07-22", proximaSesion: "2026-07-24", sesionesRealizadas: 9,
    avatarColor: C.blue,
  },
  {
    id: "p3", nombre: "Sofía", apellido: "Alberdi", dni: "40.556.211",
    fechaNacimiento: "1997-06-28", telefono: "291 511-4432",
    domicilio: "Chiclana 890, Bahía Blanca", diagnostico: "Tendinopatía de hombro derecho",
    obraSocial: "Swiss Medical", numeroAfiliado: "SM-902341", estado: "Activo",
    contactoEmergencia: "María Alberdi (madre) · 291 511-0021",
    antecedentes: "Deportista amateur, nado.",
    medicaciones: "Ninguna",
    observaciones: "Buena evolución, dolor 3/10.",
    ultimaSesion: "2026-07-20", proximaSesion: "2026-07-24", sesionesRealizadas: 6,
    avatarColor: C.amber,
  },
  {
    id: "p4", nombre: "Horacio", apellido: "Gimenez", dni: "18.902.774",
    fechaNacimiento: "1955-01-19", telefono: "291 433-9987",
    domicilio: "Rondeau 231, Bahía Blanca", diagnostico: "Rehabilitación post-ACV (hemiparesia izq.)",
    obraSocial: "PAMI", numeroAfiliado: "PAMI-5541239", estado: "Activo",
    contactoEmergencia: "Norma Gimenez (esposa) · 291 433-0044",
    antecedentes: "ACV isquémico 03/2026, HTA, diabetes tipo 2.",
    medicaciones: "Enalapril, Metformina",
    observaciones: "Progreso lento pero sostenido en marcha.",
    ultimaSesion: "2026-07-23", proximaSesion: "2026-07-24", sesionesRealizadas: 24,
    avatarColor: C.coral,
  },
  {
    id: "p5", nombre: "Camila", apellido: "Rossi", dni: "37.114.220",
    fechaNacimiento: "1993-09-05", telefono: "291 566-2210",
    domicilio: "Zelarrayán 410, Bahía Blanca", diagnostico: "Esguince de tobillo grado II",
    obraSocial: "Galeno", numeroAfiliado: "GAL-33812", estado: "Alta",
    contactoEmergencia: "Pablo Rossi (hermano) · 291 566-0055",
    antecedentes: "Sin antecedentes relevantes.",
    medicaciones: "Ninguna",
    observaciones: "Alta médica el 15/07. Rango completo recuperado.",
    ultimaSesion: "2026-07-15", proximaSesion: "-", sesionesRealizadas: 10,
    avatarColor: C.primary,
  },
  {
    id: "p6", nombre: "Diego", apellido: "Molina", dni: "29.778.541",
    fechaNacimiento: "1980-04-22", telefono: "291 488-7712",
    domicilio: "Sarmiento 1660, Bahía Blanca", diagnostico: "Cervicobraquialgia",
    obraSocial: "Particular", numeroAfiliado: "-", estado: "Suspendido",
    contactoEmergencia: "Ana Molina (esposa) · 291 488-0033",
    antecedentes: "Trabajo administrativo, muchas horas sentado.",
    medicaciones: "Ninguna",
    observaciones: "Suspendió tratamiento por viaje laboral.",
    ultimaSesion: "2026-06-30", proximaSesion: "-", sesionesRealizadas: 4,
    avatarColor: C.slate,
  },
];

const EVOLUCIONES_INIT = {
  p1: [
    { id: "e1", fecha: "2026-07-21", profesional: "Lic. Pablo Duarte", motivo: "Control de dolor lumbar", evaluacion: "Dolor 3/10, mejoró flexión lumbar", tratamiento: "Terapia manual + electroterapia (TENS)", ejercicios: "Puente glúteo 3x15, bird-dog 3x10", observaciones: "Buena tolerancia", proximaIndicacion: "Progresar carga en puente", adjuntos: [] },
    { id: "e2", fecha: "2026-07-14", profesional: "Lic. Pablo Duarte", motivo: "Sesión de seguimiento", evaluacion: "Dolor 5/10 al despertar", tratamiento: "Movilización articular + calor local", ejercicios: "Estiramiento piriforme, cat-camel", observaciones: "Refiere mejor descanso nocturno", proximaIndicacion: "Sumar fortalecimiento de core", adjuntos: [] },
  ],
  p2: [
    { id: "e3", fecha: "2026-07-22", profesional: "Lic. Pablo Duarte", motivo: "Fortalecimiento post-LCA", evaluacion: "ROM 0-110°, sin derrame", tratamiento: "Ejercicios de cadena cerrada", ejercicios: "Prensa 3x12, sentadilla asistida", observaciones: "Muy buena adherencia", proximaIndicacion: "Iniciar propiocepción en plano inestable", adjuntos: [] },
  ],
  p3: [
    { id: "e4", fecha: "2026-07-20", profesional: "Lic. Pablo Duarte", motivo: "Dolor de hombro al nadar", evaluacion: "Arco doloroso 80-120°", tratamiento: "Terapia manual + ejercicios de manguito rotador", ejercicios: "Rotación externa con banda 3x15", observaciones: "Disminuyó dolor de 6 a 3", proximaIndicacion: "Retomar nado suave sin estilo mariposa", adjuntos: [] },
  ],
  p4: [
    { id: "e5", fecha: "2026-07-23", profesional: "Lic. Pablo Duarte", motivo: "Rehabilitación de marcha", evaluacion: "Mejoró equilibrio estático", tratamiento: "Reeducación de marcha con barras paralelas", ejercicios: "Transferencias de peso, marcha lateral", observaciones: "Familia colabora en domicilio", proximaIndicacion: "Sumar step lateral asistido", adjuntos: [] },
  ],
  p5: [], p6: [],
};

function addDays(dateStr, days) {
  const d = new Date(dateStr + "T00:00:00");
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}
const TODAY = "2026-07-24";

const TURNOS_INIT = [
  { id: "t1", pacienteId: "p4", fecha: TODAY, hora: "08:30", estado: "Confirmado", tipo: "Rehabilitación" },
  { id: "t2", pacienteId: "p3", fecha: TODAY, hora: "09:30", estado: "Confirmado", tipo: "Control" },
  { id: "t3", pacienteId: "p2", fecha: TODAY, hora: "10:30", estado: "Pendiente", tipo: "Fortalecimiento" },
  { id: "t4", pacienteId: "p1", fecha: addDays(TODAY, 1), hora: "11:00", estado: "Confirmado", tipo: "Control" },
  { id: "t5", pacienteId: "p3", fecha: addDays(TODAY, 1), hora: "12:00", estado: "Confirmado", tipo: "Seguimiento" },
  { id: "t6", pacienteId: "p2", fecha: addDays(TODAY, -1), hora: "09:00", estado: "Realizado", tipo: "Fortalecimiento" },
  { id: "t7", pacienteId: "p1", fecha: addDays(TODAY, -1), hora: "10:00", estado: "Ausente", tipo: "Control" },
  { id: "t8", pacienteId: "p6", fecha: addDays(TODAY, -3), hora: "15:00", estado: "Cancelado", tipo: "Control" },
  { id: "t9", pacienteId: "p4", fecha: addDays(TODAY, 2), hora: "08:30", estado: "Confirmado", tipo: "Rehabilitación" },
  { id: "t10", pacienteId: "p1", fecha: addDays(TODAY, 3), hora: "11:00", estado: "Pendiente", tipo: "Control" },
];

const FACTURAS_INIT = [
  { id: "f1", pacienteId: "p1", mes: "2026-07", sesiones: 8, importe: 96000, estado: "Pendiente" },
  { id: "f2", pacienteId: "p2", mes: "2026-07", sesiones: 6, importe: 78000, estado: "Pendiente" },
  { id: "f3", pacienteId: "p3", mes: "2026-07", sesiones: 6, importe: 66000, estado: "Facturado" },
  { id: "f4", pacienteId: "p4", mes: "2026-07", sesiones: 10, importe: 150000, estado: "Pendiente" },
  { id: "f5", pacienteId: "p5", mes: "2026-06", sesiones: 10, importe: 110000, estado: "Facturado" },
  { id: "f6", pacienteId: "p6", mes: "2026-06", sesiones: 4, importe: 44000, estado: "Facturado" },
];

/* ============================================================
   HELPERS
   ============================================================ */
function calcAge(fechaNacimiento) {
  const bd = new Date(fechaNacimiento + "T00:00:00");
  const now = new Date(TODAY + "T00:00:00");
  let age = now.getFullYear() - bd.getFullYear();
  const m = now.getMonth() - bd.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < bd.getDate())) age--;
  return age;
}
function fmtDate(iso) {
  if (!iso || iso === "-") return "-";
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
}
function fmtMoney(n) {
  return n.toLocaleString("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 0 });
}
function estadoStyle(estado) {
  const map = {
    Activo: { bg: C.primaryLight, fg: C.primaryDark },
    Alta: { bg: C.blueBg, fg: C.blue },
    Suspendido: { bg: C.coralBg, fg: C.coral },
    Confirmado: { bg: C.primaryLight, fg: C.primaryDark },
    Pendiente: { bg: C.amberBg, fg: C.amber },
    Realizado: { bg: C.blueBg, fg: C.blue },
    Ausente: { bg: C.coralBg, fg: C.coral },
    Cancelado: { bg: C.surfaceAlt, fg: C.slate },
    Facturado: { bg: C.primaryLight, fg: C.primaryDark },
  };
  return map[estado] || { bg: C.surfaceAlt, fg: C.slate };
}

function Badge({ children, estado }) {
  const s = estadoStyle(estado);
  return (
    <span className="kf-body" style={{
      background: s.bg, color: s.fg, fontSize: 12, fontWeight: 600,
      padding: "3px 10px", borderRadius: 999, whiteSpace: "nowrap",
    }}>{children}</span>
  );
}

function IconBtn({ icon: Icon, label, onClick, tone = "default" }) {
  const tones = {
    default: { fg: C.inkSoft, hover: C.surfaceAlt },
    danger: { fg: C.coral, hover: C.coralBg },
    primary: { fg: C.primary, hover: C.primaryLight },
  };
  const t = tones[tone];
  return (
    <button
      title={label} onClick={onClick}
      className="kf-focus"
      style={{
        display: "flex", alignItems: "center", justifyContent: "center",
        width: 32, height: 32, borderRadius: 8, border: `1px solid ${C.border}`,
        background: C.surface, color: t.fg, cursor: "pointer", transition: "background .15s",
      }}
      onMouseEnter={(e) => (e.currentTarget.style.background = t.hover)}
      onMouseLeave={(e) => (e.currentTarget.style.background = C.surface)}
    >
      <Icon size={15} strokeWidth={2} />
    </button>
  );
}

function Modal({ title, onClose, children, width = 560 }) {
  return (
    <div style={{
      position: "fixed", inset: 0, background: "rgba(19,36,32,0.45)",
      display: "flex", alignItems: "center", justifyContent: "center", zIndex: 50, padding: 20,
    }} onClick={onClose}>
      <div
        className="kf-anim"
        onClick={(e) => e.stopPropagation()}
        style={{
          background: C.surface, borderRadius: 16, width: "100%", maxWidth: width,
          maxHeight: "88vh", overflowY: "auto", boxShadow: "0 20px 60px rgba(15,40,35,0.25)",
        }}
      >
        <div style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          padding: "18px 22px", borderBottom: `1px solid ${C.border}`, position: "sticky", top: 0,
          background: C.surface, borderRadius: "16px 16px 0 0",
        }}>
          <h3 className="kf-display" style={{ margin: 0, fontSize: 17, fontWeight: 600, color: C.ink }}>{title}</h3>
          <button onClick={onClose} className="kf-focus" style={{ border: "none", background: "none", cursor: "pointer", color: C.slate, padding: 4 }}>
            <X size={20} />
          </button>
        </div>
        <div style={{ padding: 22 }}>{children}</div>
      </div>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <label className="kf-body" style={{ display: "block", marginBottom: 14 }}>
      <span style={{ display: "block", fontSize: 12.5, fontWeight: 600, color: C.inkSoft, marginBottom: 6 }}>{label}</span>
      {children}
    </label>
  );
}
const inputStyle = {
  width: "100%", padding: "9px 12px", borderRadius: 9, border: `1px solid ${C.border}`,
  fontSize: 14, color: C.ink, background: C.surface, fontFamily: "Inter, sans-serif",
};

/* ============================================================
   LOGIN
   ============================================================ */
function LoginScreen({ onLogin }) {
  const [email, setEmail] = useState("pduarte@kinesys.app");
  const [pass, setPass] = useState("");
  const [err, setErr] = useState("");

  function submit(e) {
    e.preventDefault();
    if (!email || !pass) { setErr("Completá email y contraseña."); return; }
    onLogin();
  }

  return (
    <div className="kf-body" style={{
      minHeight: "100vh", display: "flex", background: C.bg,
    }}>
      <div style={{
        flex: 1, display: "flex", flexDirection: "column", justifyContent: "center",
        alignItems: "center", padding: 24,
      }}>
        <div className="kf-anim" style={{ width: "100%", maxWidth: 380 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 36 }}>
            <div style={{
              width: 38, height: 38, borderRadius: 10, background: C.primary,
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              <Activity size={20} color="#fff" />
            </div>
            <span className="kf-display" style={{ fontSize: 20, fontWeight: 700, color: C.ink }}>Kinesys</span>
          </div>

          <h1 className="kf-display" style={{ fontSize: 26, fontWeight: 700, color: C.ink, margin: "0 0 6px" }}>
            Bienvenido de nuevo
          </h1>
          <p style={{ color: C.slate, fontSize: 14.5, margin: "0 0 28px" }}>
            Ingresá a tu portal para ver tus pacientes, turnos y facturación de hoy.
          </p>

          <form onSubmit={submit}>
            <Field label="Email">
              <input style={inputStyle} className="kf-focus" type="email" value={email}
                onChange={(e) => setEmail(e.target.value)} placeholder="tu@consultorio.com" />
            </Field>
            <Field label="Contraseña">
              <input style={inputStyle} className="kf-focus" type="password" value={pass}
                onChange={(e) => setPass(e.target.value)} placeholder="••••••••" />
            </Field>
            {err && (
              <div style={{ color: C.coral, fontSize: 13, marginBottom: 12, display: "flex", gap: 6, alignItems: "center" }}>
                <AlertCircle size={14} /> {err}
              </div>
            )}
            <button type="submit" className="kf-focus" style={{
              width: "100%", padding: "11px 0", borderRadius: 10, border: "none",
              background: C.primary, color: "#fff", fontWeight: 600, fontSize: 14.5,
              cursor: "pointer", marginTop: 6,
            }}>
              Iniciar sesión
            </button>
          </form>
          <p style={{ fontSize: 12.5, color: C.slate, marginTop: 22, textAlign: "center" }}>
            Demo — cualquier contraseña ingresa al portal.
          </p>
        </div>
      </div>

      {/* panel lateral de marca */}
      <div style={{
        flex: 1, background: `linear-gradient(160deg, ${C.primaryDark}, ${C.primary})`,
        display: "flex", alignItems: "center", justifyContent: "center", position: "relative", overflow: "hidden",
      }} className="kf-hide-mobile">
        <svg width="100%" height="100%" viewBox="0 0 600 700" style={{ position: "absolute", opacity: 0.16 }}>
          <path d="M0 500 Q150 400 300 500 T600 500" stroke="#fff" strokeWidth="3" fill="none" />
          <path d="M0 560 Q150 460 300 560 T600 560" stroke="#fff" strokeWidth="2" fill="none" />
          <path d="M0 440 Q150 340 300 440 T600 440" stroke="#fff" strokeWidth="1.5" fill="none" />
        </svg>
        <div style={{ position: "relative", color: "#fff", maxWidth: 360, padding: 32 }}>
          <p style={{ fontSize: 13, letterSpacing: 1, textTransform: "uppercase", opacity: 0.75, marginBottom: 14 }}>
            Portal profesional
          </p>
          <h2 className="kf-display" style={{ fontSize: 28, fontWeight: 700, lineHeight: 1.3, margin: "0 0 16px" }}>
            Toda tu historia clínica, ordenada y a un clic.
          </h2>
          <p style={{ fontSize: 14.5, opacity: 0.85, lineHeight: 1.6 }}>
            Pacientes, evoluciones, turnos, facturación e informes en un solo lugar,
            pensado para el ritmo de un consultorio de kinesiología.
          </p>
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   SHELL (Sidebar + Topbar)
   ============================================================ */
const NAV = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "patients", label: "Mis pacientes", icon: Users },
  { id: "turnos", label: "Turnos", icon: CalendarDays },
  { id: "facturacion", label: "Facturación", icon: Receipt },
  { id: "informes", label: "Informes", icon: FileText },
];

function Shell({ section, setSection, onLogout, children }) {
  const [collapsed, setCollapsed] = useState(false);
  return (
    <div className="kf-body" style={{ display: "flex", minHeight: "100vh", background: C.bg }}>
      <aside style={{
        width: collapsed ? 72 : 232, background: C.surface, borderRight: `1px solid ${C.border}`,
        display: "flex", flexDirection: "column", transition: "width .18s", flexShrink: 0,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "20px 18px", borderBottom: `1px solid ${C.border}` }}>
          <div style={{ width: 32, height: 32, borderRadius: 9, background: C.primary, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
            <Activity size={17} color="#fff" />
          </div>
          {!collapsed && <span className="kf-display" style={{ fontSize: 17, fontWeight: 700, color: C.ink }}>Kinesys</span>}
        </div>

        <nav style={{ flex: 1, padding: 12 }}>
          {NAV.map((n) => {
            const active = section === n.id;
            return (
              <button key={n.id} onClick={() => setSection(n.id)} className="kf-focus" style={{
                display: "flex", alignItems: "center", gap: 11, width: "100%", padding: "10px 12px",
                borderRadius: 10, border: "none", marginBottom: 3, cursor: "pointer",
                background: active ? C.primaryLight : "transparent",
                color: active ? C.primaryDark : C.inkSoft, fontWeight: active ? 600 : 500, fontSize: 14,
                transition: "background .15s",
              }}
                onMouseEnter={(e) => { if (!active) e.currentTarget.style.background = C.surfaceAlt; }}
                onMouseLeave={(e) => { if (!active) e.currentTarget.style.background = "transparent"; }}
              >
                <n.icon size={18} strokeWidth={2} />
                {!collapsed && n.label}
              </button>
            );
          })}
        </nav>

        <div style={{ padding: 12, borderTop: `1px solid ${C.border}` }}>
          <button onClick={() => setCollapsed(!collapsed)} className="kf-focus" style={{
            display: "flex", alignItems: "center", gap: 11, width: "100%", padding: "9px 12px",
            borderRadius: 10, border: "none", background: "transparent", color: C.slate, cursor: "pointer", fontSize: 13, marginBottom: 4,
          }}>
            {collapsed ? <ChevronRight size={17} /> : <ChevronLeft size={17} />}
            {!collapsed && "Contraer"}
          </button>
          <button onClick={onLogout} className="kf-focus" style={{
            display: "flex", alignItems: "center", gap: 11, width: "100%", padding: "9px 12px",
            borderRadius: 10, border: "none", background: "transparent", color: C.coral, cursor: "pointer", fontSize: 13.5, fontWeight: 500,
          }}>
            <LogOut size={17} />
            {!collapsed && "Cerrar sesión"}
          </button>
        </div>
      </aside>

      <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
        <header style={{
          height: 62, borderBottom: `1px solid ${C.border}`, background: C.surface,
          display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 24px", flexShrink: 0,
        }}>
          <div>
            <p style={{ margin: 0, fontSize: 12.5, color: C.slate }}>Jueves, 24 de julio de 2026</p>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <button className="kf-focus" style={{ position: "relative", background: "none", border: "none", cursor: "pointer", color: C.inkSoft }}>
              <Bell size={19} />
              <span style={{ position: "absolute", top: -2, right: -2, width: 7, height: 7, borderRadius: 99, background: C.coral }} />
            </button>
            <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
              <div style={{
                width: 32, height: 32, borderRadius: 99, background: C.primary, color: "#fff",
                display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 700,
              }}>PD</div>
              <div style={{ lineHeight: 1.2 }}>
                <p style={{ margin: 0, fontSize: 13.5, fontWeight: 600, color: C.ink }}>Lic. Pablo Duarte</p>
                <p style={{ margin: 0, fontSize: 11.5, color: C.slate }}>Kinesiólogo</p>
              </div>
            </div>
          </div>
        </header>
        <main style={{ flex: 1, overflowY: "auto", padding: 28 }}>{children}</main>
      </div>
    </div>
  );
}

/* ============================================================
   DASHBOARD
   ============================================================ */
function StatCard({ icon: Icon, label, value, sub, tone }) {
  const tones = {
    primary: { bg: C.primaryLight, fg: C.primaryDark },
    amber: { bg: C.amberBg, fg: C.amber },
    blue: { bg: C.blueBg, fg: C.blue },
    coral: { bg: C.coralBg, fg: C.coral },
  };
  const t = tones[tone] || tones.primary;
  return (
    <div style={{
      background: C.surface, border: `1px solid ${C.border}`, borderRadius: 14, padding: 18,
      display: "flex", flexDirection: "column", gap: 10,
    }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span style={{ fontSize: 13, color: C.slate, fontWeight: 500 }}>{label}</span>
        <div style={{ width: 30, height: 30, borderRadius: 8, background: t.bg, color: t.fg, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Icon size={15} />
        </div>
      </div>
      <span className="kf-display" style={{ fontSize: 26, fontWeight: 700, color: C.ink }}>{value}</span>
      {sub && <span style={{ fontSize: 12.5, color: C.slate }}>{sub}</span>}
    </div>
  );
}

function MiniBars({ data }) {
  const max = Math.max(...data.map((d) => d.v), 1);
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 10, height: 120, padding: "0 4px" }}>
      {data.map((d, i) => (
        <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
          <div style={{
            width: "100%", maxWidth: 26, height: `${(d.v / max) * 88}px`, borderRadius: 6,
            background: i === data.length - 1 ? C.primary : C.primarySoft,
          }} />
          <span style={{ fontSize: 11, color: C.slate }}>{d.label}</span>
        </div>
      ))}
    </div>
  );
}

function Dashboard({ pacientes, turnos, facturas, setSection, openPatient }) {
  const activos = pacientes.filter((p) => p.estado === "Activo").length;
  const turnosHoy = turnos.filter((t) => t.fecha === TODAY);
  const proximos = turnos.filter((t) => t.fecha > TODAY).sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora)).slice(0, 4);
  const pendFactura = facturas.filter((f) => f.estado === "Pendiente");
  const montoPendiente = pendFactura.reduce((s, f) => s + f.importe, 0);
  const evolPendientes = turnos.filter((t) => t.estado === "Realizado" && t.fecha <= TODAY).length; // demo proxy

  const week = [
    { label: "L", v: 5 }, { label: "M", v: 8 }, { label: "M", v: 6 }, { label: "J", v: 9 },
    { label: "V", v: 7 }, { label: "S", v: 3 }, { label: "D", v: 0 },
  ];

  return (
    <div className="kf-anim">
      <div style={{ marginBottom: 22 }}>
        <h1 className="kf-display" style={{ fontSize: 23, fontWeight: 700, color: C.ink, margin: "0 0 4px" }}>Hola, Pablo 👋</h1>
        <p style={{ color: C.slate, fontSize: 14, margin: 0 }}>Este es el resumen de tu consultorio para hoy.</p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px,1fr))", gap: 14, marginBottom: 20 }}>
        <StatCard icon={Users} label="Pacientes totales" value={pacientes.length} sub={`${activos} activos`} tone="primary" />
        <StatCard icon={CalendarDays} label="Turnos de hoy" value={turnosHoy.length} sub="3 confirmados, 1 pendiente" tone="blue" />
        <StatCard icon={ClipboardList} label="Evoluciones cargadas" value={evolPendientes} sub="esta semana" tone="primary" />
        <StatCard icon={CircleDollarSign} label="Facturación pendiente" value={fmtMoney(montoPendiente)} sub={`${pendFactura.length} pacientes`} tone="amber" />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1.3fr 1fr", gap: 16 }} className="kf-grid-stack">
        <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 14, padding: 20 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
            <h3 className="kf-display" style={{ fontSize: 15.5, fontWeight: 600, margin: 0, color: C.ink }}>Sesiones esta semana</h3>
            <span style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 12.5, color: C.primary, fontWeight: 600 }}>
              <TrendingUp size={14} /> +12% vs. semana pasada
            </span>
          </div>
          <MiniBars data={week} />

          <h3 className="kf-display" style={{ fontSize: 15.5, fontWeight: 600, margin: "22px 0 10px", color: C.ink }}>Turnos de hoy</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {turnosHoy.length === 0 && <p style={{ color: C.slate, fontSize: 13.5 }}>No hay turnos agendados para hoy.</p>}
            {turnosHoy.map((t) => {
              const p = pacientes.find((x) => x.id === t.pacienteId);
              return (
                <div key={t.id} onClick={() => openPatient(p.id)} style={{
                  display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 12px",
                  border: `1px solid ${C.border}`, borderRadius: 10, cursor: "pointer",
                }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <span style={{ fontSize: 13, fontWeight: 700, color: C.primary, width: 48 }}>{t.hora}</span>
                    <span style={{ fontSize: 13.5, fontWeight: 600, color: C.ink }}>{p.nombre} {p.apellido}</span>
                    <span style={{ fontSize: 12.5, color: C.slate }}>· {t.tipo}</span>
                  </div>
                  <Badge estado={t.estado}>{t.estado}</Badge>
                </div>
              );
            })}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 14, padding: 20 }}>
            <h3 className="kf-display" style={{ fontSize: 15.5, fontWeight: 600, margin: "0 0 12px", color: C.ink }}>Próximas sesiones</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {proximos.map((t) => {
                const p = pacientes.find((x) => x.id === t.pacienteId);
                return (
                  <div key={t.id} onClick={() => openPatient(p.id)} style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }}>
                    <div style={{ width: 30, height: 30, borderRadius: 8, background: C.surfaceAlt, display: "flex", alignItems: "center", justifyContent: "center", color: C.slate, flexShrink: 0 }}>
                      <Clock size={14} />
                    </div>
                    <div style={{ lineHeight: 1.3 }}>
                      <p style={{ margin: 0, fontSize: 13.5, fontWeight: 600, color: C.ink }}>{p.nombre} {p.apellido}</p>
                      <p style={{ margin: 0, fontSize: 12, color: C.slate }}>{fmtDate(t.fecha)} · {t.hora}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 14, padding: 20 }}>
            <h3 className="kf-display" style={{ fontSize: 15.5, fontWeight: 600, margin: "0 0 12px", color: C.ink }}>Accesos rápidos</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {[
                { icon: Users, label: "Ver mis pacientes", action: () => setSection("patients") },
                { icon: CalendarDays, label: "Ver agenda de turnos", action: () => setSection("turnos") },
                { icon: Receipt, label: "Revisar facturación pendiente", action: () => setSection("facturacion") },
                { icon: FileText, label: "Generar un informe", action: () => setSection("informes") },
              ].map((a, i) => (
                <button key={i} onClick={a.action} className="kf-focus" style={{
                  display: "flex", alignItems: "center", gap: 10, padding: "9px 10px", borderRadius: 9,
                  border: `1px solid ${C.border}`, background: C.surface, cursor: "pointer", fontSize: 13.5,
                  color: C.inkSoft, fontWeight: 500, textAlign: "left",
                }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = C.surfaceAlt)}
                  onMouseLeave={(e) => (e.currentTarget.style.background = C.surface)}
                >
                  <a.icon size={15} color={C.primary} /> {a.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   PACIENTES — listado tipo CRM
   ============================================================ */
function PatientRow({ p, onOpen, onEdit, onDelete, onNuevaEvolucion, onNuevoTurno }) {
  return (
    <div className="kf-anim" style={{
      background: C.surface, border: `1px solid ${C.border}`, borderRadius: 13, padding: 16,
      display: "grid", gridTemplateColumns: "auto 1fr auto", gap: 16, alignItems: "center",
      borderLeft: `4px solid ${estadoStyle(p.estado).fg}`,
    }}>
      <div style={{
        width: 42, height: 42, borderRadius: 11, background: p.avatarColor, color: "#fff",
        display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 15, flexShrink: 0,
      }}>{p.nombre[0]}{p.apellido[0]}</div>

      <div style={{ minWidth: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 6 }}>
          <button onClick={() => onOpen(p.id)} className="kf-focus kf-display" style={{
            border: "none", background: "none", padding: 0, cursor: "pointer", fontSize: 15.5, fontWeight: 700, color: C.ink, textAlign: "left",
          }}>{p.nombre} {p.apellido}</button>
          <Badge estado={p.estado}>{p.estado}</Badge>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: "4px 16px", fontSize: 12.5, color: C.inkSoft, marginBottom: 8 }}>
          <span>{calcAge(p.fechaNacimiento)} años · Nac. {fmtDate(p.fechaNacimiento)}</span>
          <span>DNI {p.dni}</span>
          <span style={{ display: "flex", alignItems: "center", gap: 4 }}><Phone size={12} /> {p.telefono}</span>
          <span style={{ display: "flex", alignItems: "center", gap: 4 }}><MapPin size={12} /> {p.domicilio}</span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
          <Stethoscope size={13} color={C.slate} />
          <span style={{ fontSize: 13, color: C.ink, fontWeight: 500 }}>{p.diagnostico}</span>
        </div>

        {/* Bloque de facturación — a la vista siempre */}
        <div style={{
          display: "inline-flex", alignItems: "center", gap: 10, background: C.primaryLight,
          borderRadius: 9, padding: "6px 12px", marginBottom: 8,
        }}>
          <ShieldCheck size={14} color={C.primaryDark} />
          <span style={{ fontSize: 12.5, fontWeight: 700, color: C.primaryDark }}>{p.obraSocial}</span>
          <span style={{ width: 1, height: 12, background: C.primarySoft }} />
          <span style={{ fontSize: 12.5, color: C.primaryDark }}>N° afiliado: <b>{p.numeroAfiliado}</b></span>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: "3px 16px", fontSize: 12, color: C.slate }}>
          <span>Última sesión: {fmtDate(p.ultimaSesion)}</span>
          <span>Próxima: {fmtDate(p.proximaSesion)}</span>
          <span>{p.sesionesRealizadas} sesiones realizadas</span>
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 6, alignItems: "flex-end" }}>
        <div style={{ display: "flex", gap: 6 }}>
          <IconBtn icon={ClipboardList} label="Ver historia clínica" onClick={() => onOpen(p.id)} tone="primary" />
          <IconBtn icon={FilePlus2} label="Nueva evolución" onClick={() => onNuevaEvolucion(p)} />
          <IconBtn icon={CalendarPlus} label="Nuevo turno" onClick={() => onNuevoTurno(p)} />
          <IconBtn icon={Pencil} label="Editar paciente" onClick={() => onEdit(p)} />
          <IconBtn icon={Trash2} label="Eliminar" onClick={() => onDelete(p)} tone="danger" />
        </div>
      </div>
    </div>
  );
}

function PatientsView({ pacientes, setPacientes, openPatient, pushToast }) {
  const [query, setQuery] = useState("");
  const [filtroOS, setFiltroOS] = useState("Todas");
  const [filtroEstado, setFiltroEstado] = useState("Todos");
  const [showFilters, setShowFilters] = useState(false);
  const [modal, setModal] = useState(null); // {type, patient}

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return pacientes.filter((p) => {
      const matchQ = !q || [p.nombre, p.apellido, p.dni, p.telefono, p.obraSocial, p.numeroAfiliado]
        .join(" ").toLowerCase().includes(q);
      const matchOS = filtroOS === "Todas" || p.obraSocial === filtroOS;
      const matchEstado = filtroEstado === "Todos" || p.estado === filtroEstado;
      return matchQ && matchOS && matchEstado;
    });
  }, [pacientes, query, filtroOS, filtroEstado]);

  function handleDeleteConfirm(p) {
    setPacientes((prev) => prev.filter((x) => x.id !== p.id));
    pushToast(`Paciente ${p.nombre} ${p.apellido} eliminado.`);
    setModal(null);
  }

  function handleSaveEdit(updated) {
    setPacientes((prev) => prev.map((x) => (x.id === updated.id ? updated : x)));
    pushToast("Datos del paciente actualizados.");
    setModal(null);
  }

  return (
    <div className="kf-anim">
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 4, flexWrap: "wrap", gap: 10 }}>
        <div>
          <h1 className="kf-display" style={{ fontSize: 22, fontWeight: 700, color: C.ink, margin: "0 0 3px" }}>Mis pacientes</h1>
          <p style={{ color: C.slate, fontSize: 13.5, margin: 0 }}>{filtered.length} de {pacientes.length} pacientes</p>
        </div>
        <button onClick={() => setModal({ type: "nuevo" })} className="kf-focus" style={{
          display: "flex", alignItems: "center", gap: 7, background: C.primary, color: "#fff", border: "none",
          padding: "10px 16px", borderRadius: 10, fontWeight: 600, fontSize: 13.5, cursor: "pointer",
        }}>
          <Plus size={16} /> Nuevo paciente
        </button>
      </div>

      <div style={{ display: "flex", gap: 10, margin: "18px 0 14px", flexWrap: "wrap" }}>
        <div style={{ position: "relative", flex: 1, minWidth: 240 }}>
          <Search size={16} style={{ position: "absolute", left: 12, top: 11, color: C.slate }} />
          <input
            value={query} onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar por nombre, apellido, DNI, teléfono, obra social o N° de afiliado..."
            className="kf-focus"
            style={{ ...inputStyle, paddingLeft: 36 }}
          />
        </div>
        <button onClick={() => setShowFilters(!showFilters)} className="kf-focus" style={{
          display: "flex", alignItems: "center", gap: 7, padding: "9px 14px", borderRadius: 9,
          border: `1px solid ${C.border}`, background: showFilters ? C.primaryLight : C.surface,
          color: showFilters ? C.primaryDark : C.inkSoft, cursor: "pointer", fontSize: 13.5, fontWeight: 500,
        }}>
          <Filter size={15} /> Filtros
        </button>
      </div>

      {showFilters && (
        <div className="kf-anim" style={{ display: "flex", gap: 10, marginBottom: 16, flexWrap: "wrap" }}>
          <select value={filtroOS} onChange={(e) => setFiltroOS(e.target.value)} className="kf-focus" style={{ ...inputStyle, width: 180 }}>
            <option>Todas</option>
            {OBRAS_SOCIALES.map((o) => <option key={o}>{o}</option>)}
          </select>
          <select value={filtroEstado} onChange={(e) => setFiltroEstado(e.target.value)} className="kf-focus" style={{ ...inputStyle, width: 160 }}>
            <option>Todos</option>
            <option>Activo</option>
            <option>Alta</option>
            <option>Suspendido</option>
          </select>
        </div>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {filtered.map((p) => (
          <PatientRow key={p.id} p={p}
            onOpen={openPatient}
            onEdit={(pt) => setModal({ type: "editar", patient: pt })}
            onDelete={(pt) => setModal({ type: "eliminar", patient: pt })}
            onNuevaEvolucion={(pt) => setModal({ type: "evolucion", patient: pt })}
            onNuevoTurno={(pt) => setModal({ type: "turno", patient: pt })}
          />
        ))}
        {filtered.length === 0 && (
          <div style={{ textAlign: "center", padding: 60, color: C.slate }}>
            <Users size={32} style={{ marginBottom: 10, opacity: 0.5 }} />
            <p>No encontramos pacientes con esos criterios de búsqueda.</p>
          </div>
        )}
      </div>

      {modal?.type === "eliminar" && (
        <Modal title="Eliminar paciente" onClose={() => setModal(null)} width={420}>
          <p style={{ fontSize: 14, color: C.inkSoft, marginBottom: 20 }}>
            ¿Confirmás que querés eliminar a <b>{modal.patient.nombre} {modal.patient.apellido}</b>? Esta acción no se puede deshacer.
          </p>
          <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
            <button onClick={() => setModal(null)} style={{ padding: "9px 16px", borderRadius: 9, border: `1px solid ${C.border}`, background: C.surface, cursor: "pointer", fontSize: 13.5 }}>Cancelar</button>
            <button onClick={() => handleDeleteConfirm(modal.patient)} style={{ padding: "9px 16px", borderRadius: 9, border: "none", background: C.coral, color: "#fff", cursor: "pointer", fontSize: 13.5, fontWeight: 600 }}>Eliminar</button>
          </div>
        </Modal>
      )}

      {(modal?.type === "editar" || modal?.type === "nuevo") && (
        <PatientFormModal
          initial={modal.type === "editar" ? modal.patient : null}
          onClose={() => setModal(null)}
          onSave={(data) => {
            if (modal.type === "editar") handleSaveEdit(data);
            else {
              setPacientes((prev) => [...prev, { ...data, id: "p" + (prev.length + 1 + Math.floor(Math.random() * 1000)), sesionesRealizadas: 0, ultimaSesion: "-", proximaSesion: "-", avatarColor: C.primary }]);
              pushToast("Paciente creado con éxito.");
              setModal(null);
            }
          }}
        />
      )}

      {modal?.type === "evolucion" && (
        <EvolucionFormModal patient={modal.patient} onClose={() => setModal(null)} onSave={() => { pushToast("Evolución guardada."); setModal(null); }} />
      )}
      {modal?.type === "turno" && (
        <TurnoFormModal patient={modal.patient} onClose={() => setModal(null)} onSave={() => { pushToast("Turno agendado."); setModal(null); }} />
      )}
    </div>
  );
}

function PatientFormModal({ initial, onClose, onSave }) {
  const [f, setF] = useState(initial || {
    nombre: "", apellido: "", dni: "", fechaNacimiento: "", telefono: "", domicilio: "",
    diagnostico: "", obraSocial: OBRAS_SOCIALES[0], numeroAfiliado: "", estado: "Activo",
    contactoEmergencia: "", antecedentes: "", medicaciones: "", observaciones: "",
  });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  return (
    <Modal title={initial ? "Editar paciente" : "Nuevo paciente"} onClose={onClose} width={640}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 16px" }}>
        <Field label="Nombre"><input style={inputStyle} value={f.nombre} onChange={set("nombre")} /></Field>
        <Field label="Apellido"><input style={inputStyle} value={f.apellido} onChange={set("apellido")} /></Field>
        <Field label="DNI"><input style={inputStyle} value={f.dni} onChange={set("dni")} /></Field>
        <Field label="Fecha de nacimiento"><input type="date" style={inputStyle} value={f.fechaNacimiento} onChange={set("fechaNacimiento")} /></Field>
        <Field label="Teléfono"><input style={inputStyle} value={f.telefono} onChange={set("telefono")} /></Field>
        <Field label="Domicilio"><input style={inputStyle} value={f.domicilio} onChange={set("domicilio")} /></Field>
        <Field label="Obra social">
          <select style={inputStyle} value={f.obraSocial} onChange={set("obraSocial")}>
            {OBRAS_SOCIALES.map((o) => <option key={o}>{o}</option>)}
          </select>
        </Field>
        <Field label="N° de afiliado"><input style={inputStyle} value={f.numeroAfiliado} onChange={set("numeroAfiliado")} /></Field>
        <Field label="Diagnóstico"><input style={inputStyle} value={f.diagnostico} onChange={set("diagnostico")} /></Field>
        <Field label="Estado">
          <select style={inputStyle} value={f.estado} onChange={set("estado")}>
            <option>Activo</option><option>Alta</option><option>Suspendido</option>
          </select>
        </Field>
        <div style={{ gridColumn: "1 / -1" }}>
          <Field label="Contacto de emergencia"><input style={inputStyle} value={f.contactoEmergencia} onChange={set("contactoEmergencia")} /></Field>
          <Field label="Antecedentes"><textarea style={{ ...inputStyle, minHeight: 60 }} value={f.antecedentes} onChange={set("antecedentes")} /></Field>
          <Field label="Medicaciones"><input style={inputStyle} value={f.medicaciones} onChange={set("medicaciones")} /></Field>
          <Field label="Observaciones"><textarea style={{ ...inputStyle, minHeight: 60 }} value={f.observaciones} onChange={set("observaciones")} /></Field>
        </div>
      </div>
      <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 8 }}>
        <button onClick={onClose} style={{ padding: "9px 16px", borderRadius: 9, border: `1px solid ${C.border}`, background: C.surface, cursor: "pointer", fontSize: 13.5 }}>Cancelar</button>
        <button onClick={() => onSave(f)} style={{ padding: "9px 16px", borderRadius: 9, border: "none", background: C.primary, color: "#fff", cursor: "pointer", fontSize: 13.5, fontWeight: 600 }}>Guardar</button>
      </div>
    </Modal>
  );
}

function EvolucionFormModal({ patient, onClose, onSave }) {
  const [f, setF] = useState({ motivo: "", evaluacion: "", tratamiento: "", ejercicios: "", observaciones: "", proximaIndicacion: "" });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  return (
    <Modal title={`Nueva evolución — ${patient.nombre} ${patient.apellido}`} onClose={onClose} width={600}>
      <Field label="Motivo de consulta"><input style={inputStyle} value={f.motivo} onChange={set("motivo")} /></Field>
      <Field label="Evaluación"><textarea style={{ ...inputStyle, minHeight: 60 }} value={f.evaluacion} onChange={set("evaluacion")} /></Field>
      <Field label="Tratamiento realizado"><textarea style={{ ...inputStyle, minHeight: 60 }} value={f.tratamiento} onChange={set("tratamiento")} /></Field>
      <Field label="Ejercicios indicados"><textarea style={{ ...inputStyle, minHeight: 60 }} value={f.ejercicios} onChange={set("ejercicios")} /></Field>
      <Field label="Observaciones"><textarea style={{ ...inputStyle, minHeight: 50 }} value={f.observaciones} onChange={set("observaciones")} /></Field>
      <Field label="Próxima indicación"><input style={inputStyle} value={f.proximaIndicacion} onChange={set("proximaIndicacion")} /></Field>
      <button style={{
        display: "flex", alignItems: "center", gap: 7, padding: "8px 12px", borderRadius: 9, border: `1px dashed ${C.border}`,
        background: C.surfaceAlt, color: C.slate, cursor: "pointer", fontSize: 13, marginBottom: 16,
      }}><Paperclip size={14} /> Adjuntar imágenes o PDF</button>
      <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
        <button onClick={onClose} style={{ padding: "9px 16px", borderRadius: 9, border: `1px solid ${C.border}`, background: C.surface, cursor: "pointer", fontSize: 13.5 }}>Cancelar</button>
        <button onClick={onSave} style={{ padding: "9px 16px", borderRadius: 9, border: "none", background: C.primary, color: "#fff", cursor: "pointer", fontSize: 13.5, fontWeight: 600 }}>Guardar evolución</button>
      </div>
    </Modal>
  );
}

function TurnoFormModal({ patient, onClose, onSave }) {
  const [f, setF] = useState({ fecha: TODAY, hora: "09:00", tipo: "Control" });
  return (
    <Modal title={`Nuevo turno — ${patient.nombre} ${patient.apellido}`} onClose={onClose} width={420}>
      <Field label="Fecha"><input type="date" style={inputStyle} value={f.fecha} onChange={(e) => setF({ ...f, fecha: e.target.value })} /></Field>
      <Field label="Hora"><input type="time" style={inputStyle} value={f.hora} onChange={(e) => setF({ ...f, hora: e.target.value })} /></Field>
      <Field label="Tipo de sesión">
        <select style={inputStyle} value={f.tipo} onChange={(e) => setF({ ...f, tipo: e.target.value })}>
          <option>Control</option><option>Rehabilitación</option><option>Fortalecimiento</option><option>Seguimiento</option>
        </select>
      </Field>
      <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 10 }}>
        <button onClick={onClose} style={{ padding: "9px 16px", borderRadius: 9, border: `1px solid ${C.border}`, background: C.surface, cursor: "pointer", fontSize: 13.5 }}>Cancelar</button>
        <button onClick={onSave} style={{ padding: "9px 16px", borderRadius: 9, border: "none", background: C.primary, color: "#fff", cursor: "pointer", fontSize: 13.5, fontWeight: 600 }}>Agendar turno</button>
      </div>
    </Modal>
  );
}

/* ============================================================
   FICHA DE PACIENTE — con pestañas
   ============================================================ */
const TABS = ["Información General", "Evoluciones", "Turnos", "Facturación", "Archivos", "Estudios", "Informes"];

function InfoGeneral({ p }) {
  const Row = ({ label, value }) => (
    <div style={{ display: "flex", justifyContent: "space-between", padding: "9px 0", borderBottom: `1px solid ${C.border}` }}>
      <span style={{ fontSize: 13, color: C.slate }}>{label}</span>
      <span style={{ fontSize: 13.5, color: C.ink, fontWeight: 500, textAlign: "right" }}>{value}</span>
    </div>
  );
  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }} className="kf-grid-stack">
      <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 14, padding: 20 }}>
        <h4 className="kf-display" style={{ margin: "0 0 6px", fontSize: 14.5, color: C.ink }}>Datos personales y contacto</h4>
        <Row label="Nombre completo" value={`${p.nombre} ${p.apellido}`} />
        <Row label="Edad" value={`${calcAge(p.fechaNacimiento)} años`} />
        <Row label="Fecha de nacimiento" value={fmtDate(p.fechaNacimiento)} />
        <Row label="DNI" value={p.dni} />
        <Row label="Teléfono" value={p.telefono} />
        <Row label="Domicilio" value={p.domicilio} />
        <Row label="Contacto de emergencia" value={p.contactoEmergencia} />
      </div>
      <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 14, padding: 20 }}>
        <h4 className="kf-display" style={{ margin: "0 0 6px", fontSize: 14.5, color: C.ink }}>Clínico y facturación</h4>
        <Row label="Obra social" value={p.obraSocial} />
        <Row label="N° de afiliado" value={p.numeroAfiliado} />
        <Row label="Diagnóstico" value={p.diagnostico} />
        <Row label="Antecedentes" value={p.antecedentes} />
        <Row label="Medicaciones" value={p.medicaciones} />
        <Row label="Observaciones" value={p.observaciones} />
        <Row label="Estado" value={<Badge estado={p.estado}>{p.estado}</Badge>} />
      </div>
    </div>
  );
}

function EvolucionesTab({ patient, evoluciones, onNueva }) {
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <h4 className="kf-display" style={{ margin: 0, fontSize: 15, color: C.ink }}>Historial de evoluciones ({evoluciones.length})</h4>
        <button onClick={onNueva} className="kf-focus" style={{
          display: "flex", alignItems: "center", gap: 6, background: C.primary, color: "#fff", border: "none",
          padding: "8px 14px", borderRadius: 9, fontSize: 13, fontWeight: 600, cursor: "pointer",
        }}><Plus size={14} /> Nueva evolución</button>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {evoluciones.map((e) => (
          <div key={e.id} style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 13, padding: 18, position: "relative" }}>
            <div style={{ position: "absolute", left: 0, top: 18, bottom: 18, width: 3, background: C.primarySoft, borderRadius: 4 }} />
            <div style={{ paddingLeft: 14, display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
              <div>
                <p style={{ margin: 0, fontWeight: 700, fontSize: 14, color: C.ink }}>{fmtDate(e.fecha)}</p>
                <p style={{ margin: 0, fontSize: 12.5, color: C.slate }}>{e.profesional}</p>
              </div>
              <div style={{ display: "flex", gap: 6 }}>
                <IconBtn icon={Printer} label="Imprimir" onClick={() => {}} />
                <IconBtn icon={Paperclip} label="Adjuntos" onClick={() => {}} />
              </div>
            </div>
            <div style={{ paddingLeft: 14, display: "grid", gridTemplateColumns: "1fr 1fr", gap: "6px 20px", fontSize: 13 }}>
              <p style={{ margin: 0 }}><b>Motivo:</b> {e.motivo}</p>
              <p style={{ margin: 0 }}><b>Evaluación:</b> {e.evaluacion}</p>
              <p style={{ margin: 0 }}><b>Tratamiento:</b> {e.tratamiento}</p>
              <p style={{ margin: 0 }}><b>Ejercicios:</b> {e.ejercicios}</p>
              <p style={{ margin: 0 }}><b>Observaciones:</b> {e.observaciones}</p>
              <p style={{ margin: 0, color: C.primaryDark }}><b>Próxima indicación:</b> {e.proximaIndicacion}</p>
            </div>
          </div>
        ))}
        {evoluciones.length === 0 && <p style={{ color: C.slate, fontSize: 13.5 }}>Todavía no hay evoluciones cargadas para este paciente.</p>}
      </div>
    </div>
  );
}

function TurnosTabPaciente({ turnos }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      {turnos.map((t) => (
        <div key={t.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 16px", background: C.surface, border: `1px solid ${C.border}`, borderRadius: 12 }}>
          <div>
            <p style={{ margin: 0, fontWeight: 600, fontSize: 13.5, color: C.ink }}>{fmtDate(t.fecha)} · {t.hora}</p>
            <p style={{ margin: 0, fontSize: 12.5, color: C.slate }}>{t.tipo}</p>
          </div>
          <Badge estado={t.estado}>{t.estado}</Badge>
        </div>
      ))}
      {turnos.length === 0 && <p style={{ color: C.slate, fontSize: 13.5 }}>Sin turnos registrados.</p>}
    </div>
  );
}

function FacturacionTabPaciente({ facturas }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      {facturas.map((f) => (
        <div key={f.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 16px", background: C.surface, border: `1px solid ${C.border}`, borderRadius: 12 }}>
          <div>
            <p style={{ margin: 0, fontWeight: 600, fontSize: 13.5, color: C.ink }}>{f.mes} · {f.sesiones} sesiones</p>
            <p style={{ margin: 0, fontSize: 12.5, color: C.slate }}>{fmtMoney(f.importe)}</p>
          </div>
          <Badge estado={f.estado}>{f.estado}</Badge>
        </div>
      ))}
      {facturas.length === 0 && <p style={{ color: C.slate, fontSize: 13.5 }}>Sin registros de facturación.</p>}
    </div>
  );
}

function EmptyPanel({ icon: Icon, text }) {
  return (
    <div style={{ textAlign: "center", padding: 50, color: C.slate, border: `1px dashed ${C.border}`, borderRadius: 14 }}>
      <Icon size={30} style={{ marginBottom: 10, opacity: 0.5 }} />
      <p style={{ fontSize: 13.5 }}>{text}</p>
    </div>
  );
}

function PatientDetail({ patient, onBack, evoluciones, turnos, facturas, onNuevaEvolucion }) {
  const [tab, setTab] = useState(TABS[0]);
  return (
    <div className="kf-anim">
      <button onClick={onBack} className="kf-focus" style={{
        display: "flex", alignItems: "center", gap: 6, background: "none", border: "none",
        color: C.slate, cursor: "pointer", fontSize: 13.5, marginBottom: 12,
      }}><ArrowLeft size={15} /> Volver a mis pacientes</button>

      <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 20, flexWrap: "wrap" }}>
        <div style={{ width: 56, height: 56, borderRadius: 14, background: patient.avatarColor, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 19 }}>
          {patient.nombre[0]}{patient.apellido[0]}
        </div>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <h1 className="kf-display" style={{ fontSize: 21, fontWeight: 700, margin: 0, color: C.ink }}>{patient.nombre} {patient.apellido}</h1>
            <Badge estado={patient.estado}>{patient.estado}</Badge>
          </div>
          <p style={{ margin: "3px 0 0", fontSize: 13, color: C.slate }}>{patient.diagnostico} · {calcAge(patient.fechaNacimiento)} años · {patient.obraSocial} (N° {patient.numeroAfiliado})</p>
        </div>
      </div>

      <div style={{ display: "flex", gap: 4, borderBottom: `1px solid ${C.border}`, marginBottom: 22, overflowX: "auto" }}>
        {TABS.map((t) => (
          <button key={t} onClick={() => setTab(t)} className="kf-focus" style={{
            padding: "10px 14px", background: "none", border: "none", cursor: "pointer", whiteSpace: "nowrap",
            fontSize: 13.5, fontWeight: 600, color: tab === t ? C.primary : C.slate,
            borderBottom: tab === t ? `2px solid ${C.primary}` : "2px solid transparent",
          }}>{t}</button>
        ))}
      </div>

      {tab === "Información General" && <InfoGeneral p={patient} />}
      {tab === "Evoluciones" && <EvolucionesTab patient={patient} evoluciones={evoluciones} onNueva={onNuevaEvolucion} />}
      {tab === "Turnos" && <TurnosTabPaciente turnos={turnos} />}
      {tab === "Facturación" && <FacturacionTabPaciente facturas={facturas} />}
      {tab === "Archivos" && <EmptyPanel icon={FolderOpen} text="Todavía no se subieron archivos generales para este paciente." />}
      {tab === "Estudios" && <EmptyPanel icon={ImageIcon} text="No hay estudios (radiografías, resonancias, etc.) cargados." />}
      {tab === "Informes" && <EmptyPanel icon={FileBarChart2} text="Generá un informe desde la sección Informes del menú principal." />}
    </div>
  );
}

/* ============================================================
   TURNOS — calendario
   ============================================================ */
function TurnosView({ pacientes, turnos }) {
  const [vista, setVista] = useState("Semana");
  const [refDate, setRefDate] = useState(TODAY);

  const days = useMemo(() => {
    const n = vista === "Día" ? 1 : vista === "Semana" ? 7 : 30;
    return Array.from({ length: n }, (_, i) => addDays(refDate, i - (vista === "Semana" ? 3 : 0)));
  }, [vista, refDate]);

  function patientName(id) {
    const p = pacientes.find((x) => x.id === id);
    return p ? `${p.nombre} ${p.apellido}` : id;
  }

  return (
    <div className="kf-anim">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18, flexWrap: "wrap", gap: 10 }}>
        <div>
          <h1 className="kf-display" style={{ fontSize: 22, fontWeight: 700, color: C.ink, margin: "0 0 3px" }}>Turnos</h1>
          <p style={{ color: C.slate, fontSize: 13.5, margin: 0 }}>Agenda de sesiones del consultorio</p>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          {["Día", "Semana", "Mes"].map((v) => (
            <button key={v} onClick={() => setVista(v)} className="kf-focus" style={{
              padding: "8px 14px", borderRadius: 9, border: `1px solid ${C.border}`, cursor: "pointer", fontSize: 13, fontWeight: 600,
              background: vista === v ? C.primary : C.surface, color: vista === v ? "#fff" : C.inkSoft,
            }}>{v}</button>
          ))}
          <button className="kf-focus" style={{
            display: "flex", alignItems: "center", gap: 6, padding: "8px 14px", borderRadius: 9, border: "none",
            background: C.primaryDark, color: "#fff", cursor: "pointer", fontSize: 13, fontWeight: 600,
          }}><Plus size={14} /> Nuevo turno</button>
        </div>
      </div>

      <div style={{
        display: "grid", gridTemplateColumns: `repeat(${vista === "Día" ? 1 : vista === "Semana" ? 7 : 10}, 1fr)`,
        gap: 10, overflowX: "auto",
      }}>
        {days.map((d) => {
          const dayTurnos = turnos.filter((t) => t.fecha === d).sort((a, b) => a.hora.localeCompare(b.hora));
          const isToday = d === TODAY;
          return (
            <div key={d} style={{
              background: C.surface, border: `1px solid ${isToday ? C.primary : C.border}`, borderRadius: 12,
              padding: 12, minHeight: 160, minWidth: 130,
            }}>
              <p style={{ margin: "0 0 8px", fontSize: 12, fontWeight: 700, color: isToday ? C.primary : C.slate }}>
                {new Date(d + "T00:00:00").toLocaleDateString("es-AR", { weekday: "short", day: "2-digit", month: "2-digit" })}
              </p>
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                {dayTurnos.map((t) => (
                  <div key={t.id} style={{ background: estadoStyle(t.estado).bg, borderRadius: 8, padding: "6px 8px" }}>
                    <p style={{ margin: 0, fontSize: 11.5, fontWeight: 700, color: estadoStyle(t.estado).fg }}>{t.hora}</p>
                    <p style={{ margin: 0, fontSize: 11.5, color: C.ink, fontWeight: 500 }}>{patientName(t.pacienteId)}</p>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <div style={{ marginTop: 24, display: "flex", gap: 16, flexWrap: "wrap", fontSize: 12.5, color: C.slate }}>
        {["Confirmado", "Pendiente", "Realizado", "Ausente", "Cancelado"].map((e) => (
          <span key={e} style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <span style={{ width: 10, height: 10, borderRadius: 3, background: estadoStyle(e).fg }} /> {e}
          </span>
        ))}
      </div>
    </div>
  );
}

/* ============================================================
   FACTURACIÓN
   ============================================================ */
function FacturacionView({ pacientes, facturas, setFacturas, pushToast }) {
  const [mes, setMes] = useState("Todos");
  const [os, setOs] = useState("Todas");

  const filtered = facturas.filter((f) => (mes === "Todos" || f.mes === mes) && (os === "Todas" || pacientes.find((p) => p.id === f.pacienteId)?.obraSocial === os));
  const totalPendiente = filtered.filter((f) => f.estado === "Pendiente").reduce((s, f) => s + f.importe, 0);
  const meses = [...new Set(facturas.map((f) => f.mes))];

  function marcarFacturado(id) {
    setFacturas((prev) => prev.map((f) => (f.id === id ? { ...f, estado: "Facturado" } : f)));
    pushToast("Factura marcada como facturada.");
  }

  return (
    <div className="kf-anim">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18, flexWrap: "wrap", gap: 10 }}>
        <div>
          <h1 className="kf-display" style={{ fontSize: 22, fontWeight: 700, color: C.ink, margin: "0 0 3px" }}>Facturación</h1>
          <p style={{ color: C.slate, fontSize: 13.5, margin: 0 }}>Total pendiente en este filtro: <b style={{ color: C.amber }}>{fmtMoney(totalPendiente)}</b></p>
        </div>
        <button onClick={() => pushToast("Exportando resumen a PDF...")} className="kf-focus" style={{
          display: "flex", alignItems: "center", gap: 7, padding: "9px 16px", borderRadius: 9,
          border: `1px solid ${C.border}`, background: C.surface, cursor: "pointer", fontSize: 13.5, fontWeight: 600, color: C.inkSoft,
        }}><Download size={15} /> Exportar PDF</button>
      </div>

      <div style={{ display: "flex", gap: 10, marginBottom: 16, flexWrap: "wrap" }}>
        <select value={mes} onChange={(e) => setMes(e.target.value)} style={{ ...inputStyle, width: 160 }}>
          <option>Todos</option>
          {meses.map((m) => <option key={m}>{m}</option>)}
        </select>
        <select value={os} onChange={(e) => setOs(e.target.value)} style={{ ...inputStyle, width: 180 }}>
          <option>Todas</option>
          {OBRAS_SOCIALES.map((o) => <option key={o}>{o}</option>)}
        </select>
      </div>

      <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 14, overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13.5 }}>
          <thead>
            <tr style={{ background: C.surfaceAlt, textAlign: "left" }}>
              {["Paciente", "Obra social", "N° afiliado", "Mes", "Sesiones", "Importe", "Estado", ""].map((h) => (
                <th key={h} style={{ padding: "11px 16px", fontWeight: 600, color: C.inkSoft, fontSize: 12.5 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((f) => {
              const p = pacientes.find((x) => x.id === f.pacienteId);
              return (
                <tr key={f.id} style={{ borderTop: `1px solid ${C.border}` }}>
                  <td style={{ padding: "11px 16px", fontWeight: 600, color: C.ink }}>{p?.nombre} {p?.apellido}</td>
                  <td style={{ padding: "11px 16px", color: C.inkSoft }}>{p?.obraSocial}</td>
                  <td style={{ padding: "11px 16px", color: C.inkSoft }}>{p?.numeroAfiliado}</td>
                  <td style={{ padding: "11px 16px", color: C.inkSoft }}>{f.mes}</td>
                  <td style={{ padding: "11px 16px", color: C.inkSoft }}>{f.sesiones}</td>
                  <td style={{ padding: "11px 16px", color: C.ink, fontWeight: 600 }}>{fmtMoney(f.importe)}</td>
                  <td style={{ padding: "11px 16px" }}><Badge estado={f.estado}>{f.estado}</Badge></td>
                  <td style={{ padding: "11px 16px" }}>
                    {f.estado === "Pendiente" && (
                      <button onClick={() => marcarFacturado(f.id)} className="kf-focus" style={{
                        display: "flex", alignItems: "center", gap: 5, border: "none", background: C.primaryLight,
                        color: C.primaryDark, padding: "6px 10px", borderRadius: 8, cursor: "pointer", fontSize: 12, fontWeight: 600,
                      }}><CheckCircle2 size={13} /> Marcar facturado</button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {filtered.length === 0 && <p style={{ padding: 30, textAlign: "center", color: C.slate }}>No hay registros para este filtro.</p>}
      </div>
    </div>
  );
}

/* ============================================================
   INFORMES
   ============================================================ */
const TIPOS_INFORME = [
  { id: "evolucion", label: "Informe de evolución", desc: "Resumen del progreso clínico en un rango de fechas.", icon: TrendingUp },
  { id: "alta", label: "Alta médica", desc: "Documento formal de finalización de tratamiento.", icon: BadgeCheck },
  { id: "obrasocial", label: "Informe para obra social", desc: "Detalle de sesiones y diagnóstico para reintegro.", icon: ShieldCheck },
  { id: "resumen", label: "Resumen de sesiones", desc: "Listado de sesiones realizadas y su contenido.", icon: ClipboardList },
  { id: "historial", label: "Historial completo", desc: "Ficha íntegra del paciente, lista para imprimir.", icon: FileText },
];

function InformesView({ pacientes, pushToast }) {
  const [pacienteId, setPacienteId] = useState(pacientes[0]?.id);
  const [preview, setPreview] = useState(null);
  const patient = pacientes.find((p) => p.id === pacienteId);

  return (
    <div className="kf-anim">
      <h1 className="kf-display" style={{ fontSize: 22, fontWeight: 700, color: C.ink, margin: "0 0 3px" }}>Informes</h1>
      <p style={{ color: C.slate, fontSize: 13.5, margin: "0 0 20px" }}>Generá documentos listos para entregar o exportar a PDF.</p>

      <div style={{ marginBottom: 20, maxWidth: 340 }}>
        <Field label="Paciente">
          <select style={inputStyle} value={pacienteId} onChange={(e) => setPacienteId(e.target.value)}>
            {pacientes.map((p) => <option key={p.id} value={p.id}>{p.nombre} {p.apellido}</option>)}
          </select>
        </Field>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px,1fr))", gap: 14 }}>
        {TIPOS_INFORME.map((t) => (
          <div key={t.id} style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 14, padding: 18 }}>
            <div style={{ width: 34, height: 34, borderRadius: 9, background: C.primaryLight, color: C.primaryDark, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 12 }}>
              <t.icon size={17} />
            </div>
            <h4 className="kf-display" style={{ margin: "0 0 4px", fontSize: 14.5, color: C.ink }}>{t.label}</h4>
            <p style={{ margin: "0 0 14px", fontSize: 12.5, color: C.slate, lineHeight: 1.5 }}>{t.desc}</p>
            <button onClick={() => setPreview(t)} className="kf-focus" style={{
              width: "100%", padding: "8px 0", borderRadius: 9, border: "none", background: C.primary,
              color: "#fff", fontWeight: 600, fontSize: 13, cursor: "pointer",
            }}>Generar</button>
          </div>
        ))}
      </div>

      {preview && patient && (
        <Modal title={preview.label} onClose={() => setPreview(null)} width={560}>
          <div style={{ border: `1px solid ${C.border}`, borderRadius: 10, padding: 20, background: C.surfaceAlt, fontSize: 13.5, lineHeight: 1.7 }}>
            <p style={{ margin: 0, fontWeight: 700 }}>{preview.label}</p>
            <p style={{ margin: "2px 0 14px", color: C.slate, fontSize: 12.5 }}>Emitido el {fmtDate(TODAY)} por Lic. Pablo Duarte</p>
            <p><b>Paciente:</b> {patient.nombre} {patient.apellido} — DNI {patient.dni}</p>
            <p><b>Obra social:</b> {patient.obraSocial} (N° {patient.numeroAfiliado})</p>
            <p><b>Diagnóstico:</b> {patient.diagnostico}</p>
            <p><b>Sesiones realizadas:</b> {patient.sesionesRealizadas}</p>
            <p style={{ color: C.slate, fontStyle: "italic" }}>Este es un documento de vista previa generado automáticamente a partir de la historia clínica del paciente.</p>
          </div>
          <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 16 }}>
            <button onClick={() => setPreview(null)} style={{ padding: "9px 16px", borderRadius: 9, border: `1px solid ${C.border}`, background: C.surface, cursor: "pointer", fontSize: 13.5 }}>Cerrar</button>
            <button onClick={() => { pushToast("Informe exportado a PDF."); setPreview(null); }} className="kf-focus" style={{
              display: "flex", alignItems: "center", gap: 7, padding: "9px 16px", borderRadius: 9, border: "none",
              background: C.primary, color: "#fff", cursor: "pointer", fontSize: 13.5, fontWeight: 600,
            }}><Download size={15} /> Exportar a PDF</button>
          </div>
        </Modal>
      )}
    </div>
  );
}

/* ============================================================
   TOAST
   ============================================================ */
function Toast({ message }) {
  if (!message) return null;
  return (
    <div className="kf-anim" style={{
      position: "fixed", bottom: 24, right: 24, background: C.ink, color: "#fff",
      padding: "12px 18px", borderRadius: 11, fontSize: 13.5, display: "flex", alignItems: "center", gap: 8,
      boxShadow: "0 12px 30px rgba(0,0,0,0.2)", zIndex: 60,
    }}>
      <CheckCircle2 size={16} color={C.primarySoft} /> {message}
    </div>
  );
}

/* ============================================================
   APP ROOT
   ============================================================ */
export default function App() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [section, setSection] = useState("dashboard");
  const [selectedPatientId, setSelectedPatientId] = useState(null);
  const [pacientes, setPacientes] = useState(PACIENTES_INIT);
  const [evoluciones] = useState(EVOLUCIONES_INIT);
  const [turnos] = useState(TURNOS_INIT);
  const [facturas, setFacturas] = useState(FACTURAS_INIT);
  const [toast, setToast] = useState("");

  function pushToast(msg) {
    setToast(msg);
    setTimeout(() => setToast(""), 2600);
  }

  function openPatient(id) {
    setSelectedPatientId(id);
    setSection("patientDetail");
  }

  if (!loggedIn) return (<><FontStyles /><LoginScreen onLogin={() => setLoggedIn(true)} /></>);

  const patient = pacientes.find((p) => p.id === selectedPatientId);

  return (
    <>
      <FontStyles />
      <Shell section={section === "patientDetail" ? "patients" : section} setSection={setSection} onLogout={() => setLoggedIn(false)}>
        {section === "dashboard" && (
          <Dashboard pacientes={pacientes} turnos={turnos} facturas={facturas} setSection={setSection} openPatient={openPatient} />
        )}
        {section === "patients" && (
          <PatientsView pacientes={pacientes} setPacientes={setPacientes} openPatient={openPatient} pushToast={pushToast} />
        )}
        {section === "patientDetail" && patient && (
          <PatientDetail
            patient={patient}
            onBack={() => setSection("patients")}
            evoluciones={evoluciones[patient.id] || []}
            turnos={turnos.filter((t) => t.pacienteId === patient.id)}
            facturas={facturas.filter((f) => f.pacienteId === patient.id)}
            onNuevaEvolucion={() => pushToast("Abrí 'Nueva evolución' desde el listado de pacientes.")}
          />
        )}
        {section === "turnos" && <TurnosView pacientes={pacientes} turnos={turnos} />}
        {section === "facturacion" && <FacturacionView pacientes={pacientes} facturas={facturas} setFacturas={setFacturas} pushToast={pushToast} />}
        {section === "informes" && <InformesView pacientes={pacientes} pushToast={pushToast} />}
      </Shell>
      <Toast message={toast} />
    </>
  );
}
