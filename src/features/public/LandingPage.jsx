import { useState } from "react";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Building2,
  CalendarCheck2,
  CheckCircle2,
  ClipboardCheck,
  Cloud,
  FileSpreadsheet,
  Lock,
  Mail,
  MapPin,
  Play,
  Plus,
  Receipt,
  ShieldCheck,
} from "lucide-react";
import { C } from "../../theme/tokens";

const SUPPORT_EMAIL =
  (import.meta.env.VITE_SUPPORT_EMAIL || "").trim() || "hernandez0mariana0@gmail.com";

const CONTACT_MAILTO = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(
  "Consulta sobre Kinesys - Planes y valor"
)}`;

const VENTAJAS = [
  {
    icon: Cloud,
    title: "En línea y sincronizado",
    desc: "Accedé desde tu computadora, tablet o celular en cualquier momento, con historias clínicas aisladas y seguras en la nube con Supabase.",
  },
  {
    icon: FileSpreadsheet,
    title: "Empezá sin perder tu historial",
    desc: "Importación guiada paso a paso desde Excel o CSV: revisás cada ficha prellenada, completás faltantes y confirmás antes de guardar.",
  },
  {
    icon: MapPin,
    title: "Seguimiento profesional de tus pacientes",
    desc: "Mapa de dolor corporal interactivo frente y espalda (escala EVA 1–10), antecedentes por categoría y evolución histórica sesión a sesión.",
  },
];

const FUNCIONALIDADES = [
  {
    icon: Building2,
    badge: "NUEVO",
    title: "Facturación Colegio y Círculo",
    desc: "Separá tus presentaciones por entidad (Colegio / Círculo / Particular), con checklist de orden y firma y exportación lista para presentar.",
  },
  {
    icon: CalendarCheck2,
    badge: null,
    title: "Turnos que ya cuentan como sesiones",
    desc: "No te obliga a marcar asistencia en cada consulta: todo turno agendado ya cuenta y deja las fechas con día de semana listas para facturar.",
  },
  {
    icon: ClipboardCheck,
    badge: null,
    title: "Control de órdenes y vencimientos",
    desc: "Contador visual de sesiones autorizadas (ej: 8/10) con alerta automática cuando faltan 2 sesiones o la orden médica está por vencer.",
  },
];

const FICHAS_ITEMS = [
  "Creá la ficha de cada paciente con sus datos, antecedentes, diagnóstico y derivación médica.",
  "Registrá la evolución sesión por sesión: dolor, rango de movimiento, fuerza y ejercicios indicados.",
  "Organizá los turnos en la agenda y programá los que se repiten cada semana o cada mes.",
  "Enviá recordatorios de turnos y pagos por WhatsApp o email.",
  "Adjuntá estudios, fotos y documentos PDF a cada historia clínica.",
  "Controlá las sesiones autorizadas, realizadas y pendientes de cada tratamiento.",
  "Descargá la historia clínica en PDF para compartirla con el médico o la obra social.",
];

/*function KinesiologistIllustrationSvg() {
  return (
    <svg
      viewBox="0 0 520 400"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Kinesióloga trabajando en su notebook con lámina de columna, pelota de rehabilitación y modelo de rodilla"
      style={{ width: "100%", maxWidth: 480, height: "auto", display: "block", margin: "0 auto" }}
    >
      
      <ellipse cx="265" cy="210" rx="220" ry="165" fill="#EFF4F2" />

     
      <g>
        <rect x="52" y="42" width="112" height="148" rx="10" fill="#FFFFFF" stroke="#CBD6D2" strokeWidth="2.5" />
        <rect x="64" y="54" width="88" height="10" rx="4" fill="#E2F0EC" />
        
        <path
          d="M108 76 C100 98, 116 122, 108 146 C104 158, 110 168, 108 176"
          stroke={C.primary}
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        {[82, 94, 106, 118, 130, 142, 154, 166].map((y, i) => (
          <rect
            key={y}
            x={i % 2 === 0 ? 97 : 99}
            y={y}
            width={i % 2 === 0 ? 22 : 18}
            height="6"
            rx="3"
            fill={i === 4 ? "#F97316" : "#0F6B5C"}
            opacity={i === 4 ? 0.9 : 0.72}
          />
        ))}
       
        <line x1="70" y1="98" x2="88" y2="98" stroke="#CBD6D2" strokeWidth="2" strokeDasharray="3 3" strokeLinecap="round" />
        <line x1="128" y1="132" x2="148" y2="132" stroke="#CBD6D2" strokeWidth="2" strokeDasharray="3 3" strokeLinecap="round" />
      </g>

      <g>
        <ellipse cx="96" cy="348" rx="48" ry="10" fill="#D5E3DE" />
        <circle cx="96" cy="294" r="52" fill="#CFE7E0" stroke={C.primary} strokeWidth="2.5" />
        <path d="M58 274 Q96 292 134 274" stroke={C.primary} strokeWidth="2" strokeDasharray="5 4" strokeLinecap="round" opacity="0.65" />
        <path d="M52 302 Q96 320 140 302" stroke={C.primary} strokeWidth="2" strokeLinecap="round" opacity="0.45" />
        <ellipse cx="78" cy="272" rx="12" ry="7" transform="rotate(-24 78 272)" fill="#FFFFFF" opacity="0.55" />
      </g>

      
      <g>
        <path d="M432 230 C428 206, 444 190, 456 196 C452 212, 446 224, 436 232 Z" fill="#0F6B5C" opacity="0.78" />
        <path d="M428 230 C414 208, 404 198, 412 186 C424 194, 430 212, 430 230 Z" fill="#2C6E8F" opacity="0.65" />
        <path d="M414 230 H448 L442 260 H420 Z" fill="#E2F0EC" stroke="#CBD6D2" strokeWidth="2" strokeLinejoin="round" />
      </g>

      
      <rect x="214" y="170" width="96" height="96" rx="22" fill="#DDE7E3" />

      
      <g>
        <circle cx="286" cy="116" r="16" fill="#3F2E28" />
        <rect x="252" y="138" width="18" height="22" rx="8" fill="#F2C6A0" />
        <circle cx="261" cy="114" r="30" fill="#F4CBA8" />
        <path
          d="M231 112 C231 88, 250 78, 272 82 C286 85, 294 98, 290 112 C281 102, 268 96, 252 99 C242 101, 236 107, 231 112 Z"
          fill="#4A352E"
        />
      
        <circle cx="252" cy="114" r="2.2" fill="#24304A" />
        <circle cx="269" cy="114" r="2.2" fill="#24304A" />
        <path d="M254 126 Q261 132 268 126" stroke="#9C5B46" strokeWidth="2.2" strokeLinecap="round" />

        
        <path
          d="M204 260 L214 184 C216 168, 230 156, 246 156 H276 C292 156, 306 168, 308 184 L318 260 Z"
          fill={C.primary}
        />
        
        <path d="M248 156 L261 178 L274 156" fill="#F4CBA8" />
        <path d="M248 156 L261 178 L274 156" stroke="#0A4F44" strokeWidth="2" strokeLinejoin="round" />

      
        <g>
          <line x1="286" y1="184" x2="286" y2="196" stroke="#CFE7E0" strokeWidth="2" strokeLinecap="round" />
          <rect x="274" y="195" width="24" height="30" rx="4" fill="#FFFFFF" stroke="#0A4F44" strokeWidth="1.5" />
          <circle cx="286" cy="205" r="4" fill="#CFE7E0" />
          <line x1="279" y1="214" x2="293" y2="214" stroke={C.primary} strokeWidth="2" strokeLinecap="round" />
          <line x1="281" y1="219" x2="291" y2="219" stroke="#CBD6D2" strokeWidth="1.8" strokeLinecap="round" />
        </g>

      
        <path d="M214 192 C196 218, 206 244, 234 252" stroke={C.primary} strokeWidth="22" strokeLinecap="round" />
        <path d="M308 192 C324 218, 314 244, 286 252" stroke={C.primary} strokeWidth="22" strokeLinecap="round" />
      
        <ellipse cx="238" cy="252" rx="10" ry="7" fill="#F4CBA8" />
        <ellipse cx="284" cy="252" rx="10" ry="7" fill="#F4CBA8" />
      </g>

  
      <rect x="136" y="260" width="336" height="16" rx="8" fill="#24304A" />
      <rect x="160" y="276" width="14" height="74" rx="5" fill="#CBD6D2" />
      <rect x="434" y="276" width="14" height="74" rx="5" fill="#CBD6D2" />
      <line x1="120" y1="350" x2="480" y2="350" stroke="#CBD6D2" strokeWidth="2.5" strokeLinecap="round" />

      <g>
        <path d="M206 184 H316 C320 184, 323 187, 323 191 V256 H199 V191 C199 187, 202 184, 206 184 Z" fill="#FFFFFF" stroke="#24304A" strokeWidth="3" />
        <circle cx="261" cy="220" r="13" fill="#E2F0EC" />
        <path d="M254 220 H258 L260 214 L263 226 L265 220 H268" stroke={C.primary} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="184" y="254" width="154" height="7" rx="3.5" fill="#3F524D" />
      </g>

      <g>
        <rect x="360" y="250" width="44" height="10" rx="4" fill="#CBD6D2" stroke="#3F524D" strokeWidth="1.8" />
        <line x1="382" y1="240" x2="382" y2="250" stroke="#3F524D" strokeWidth="3" strokeLinecap="round" />
        <path
          d="M375 186 C375 182, 389 182, 389 186 L390 206 C394 210, 392 216, 382 216 C372 216, 370 210, 374 206 Z"
          fill="#FFFFFF"
          stroke="#24304A"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <ellipse cx="382" cy="217" rx="6.5" ry="5" fill="#FBEEDA" stroke="#B5750A" strokeWidth="1.8" />
        <path
          d="M372 222 C376 220, 388 220, 392 222 L388 242 H376 Z"
          fill="#FFFFFF"
          stroke="#24304A"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <line x1="371" y1="209" x2="372" y2="225" stroke={C.primary} strokeWidth="2.2" strokeLinecap="round" />
        <line x1="393" y1="209" x2="392" y2="225" stroke={C.primary} strokeWidth="2.2" strokeLinecap="round" />
      </g>
    </svg>
  );
}*/
function KinesiologistIllustrationSvg() {
  return (
    <svg
      viewBox="20 15 365 300"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Kinesióloga trabajando en su notebook"
      style={{ width: "100%", maxWidth: 480, height: "auto", display: "block", margin: "0 auto" }}
    >
      <circle cx="200" cy="165" r="145" fill="#E8F4F9" />

      {/* Lámina de columna */}
      <rect x="30" y="55" width="70" height="120" rx="6" fill="#FFFFFF" stroke="#24304A" strokeWidth="2" />
      <path d="M65 70q-14 28 0 48t0 46" stroke="#C9D3E0" strokeWidth="16" strokeDasharray="8 4" />

      {/* Pelota */}
      <circle cx="343" cy="245" r="37" fill="#1BBC9B" />
      <path d="M314 232q29 14 58 0" stroke="#FFFFFF" strokeWidth="3" />

      {/* Kinesióloga */}
      <circle cx="200" cy="90" r="49" fill="#2F2E41" />
      <circle cx="248" cy="122" r="22" fill="#2F2E41" />
      <path d="M187 115h26v36h-26z" fill="#F7A9A8" />
      <circle cx="200" cy="98" r="33" fill="#FFB8B8" />
      <path d="M165 94q2-42 40-40t31 38q-35-2-48-22-6 18-23 24z" fill="#2F2E41" />
      <path d="M135 282l8-105q4-30 44-36l13 22 13-22q40 6 44 36l8 105z" fill="#1B8FBF" />
      <rect x="225" y="166" width="20" height="14" rx="2" fill="#FFFFFF" />
      <path d="M235 169v8M231 173h8" stroke="#1BBC9B" strokeWidth="2.5" />

      {/* Notebook */}
      <rect x="128" y="187" width="144" height="93" rx="7" fill="#3F3D56" />
      <circle cx="200" cy="233" r="12" fill="#D0CDE1" />
      <rect x="118" y="276" width="164" height="12" rx="6" fill="#24304A" />
      <path d="M25 289h355" stroke="#24304A" strokeWidth="2" />

      {/* Modelo de rodilla */}
      <path d="M62 222l10 30M72 259l-6 24" stroke="#D0CDE1" strokeWidth="13" strokeLinecap="round" />
      <circle cx="73" cy="255" r="7" fill="#1BBC9B" />
      <path d="M45 288h50" stroke="#24304A" strokeWidth="7" />
    </svg>
  );
}


const FAQS = [
  {
    q: "¿Se puede probar gratis?",
    a: "Sí. Podés ingresar ahora mismo haciendo clic en \"Probar Demo\" sin registrarte ni cargar tarjeta. Vas a poder recorrer pacientes, mapa de dolor, agenda, control de sesiones y facturación con datos de ejemplo.",
  },
  {
    q: "¿Cuánto cuesta el abono mensual?",
    a: "Contamos con un abono mensual accesible pensado para profesionales independientes y consultorios. Escribinos por email desde la sección Contacto para recibir el valor actualizado y la activación de tu cuenta.",
  },
  {
    q: "¿Puedo importar mis pacientes desde Excel?",
    a: "Sí. Kinesys incluye un asistente de importación para archivos .xlsx, .xls y .csv que detecta automáticamente los campos de tu planilla y te deja revisar o editar paciente por paciente antes de guardarlos.",
  },
  {
    q: "¿Sirve para facturar por Colegio y Círculo de Kinesiólogos?",
    a: "Sí. Está pensado específicamente para el trabajo real en Argentina: te permite organizar obras sociales (globales y propias), traer automáticamente los turnos del mes con sus fechas y calcular cantidad de sesiones por valor unitario en tiempo real.",
  },
];

function BrowserPortalMockup() {
  const samplePatients = [
    {
      initials: "MF",
      color: C.primary,
      name: "Marina Ferreyra",
      os: "OSDE",
      dx: "Lumbalgia crónica L4-L5",
      sessions: "8 / 10",
      tone: { bg: C.amberBg, fg: C.amber },
    },
    {
      initials: "RN",
      color: C.blue,
      name: "Ricardo Nuñez",
      os: "IOMA",
      dx: "Post-quirúrgico rodilla (LCA)",
      sessions: "4 / 10",
      tone: { bg: C.primaryLight, fg: C.primaryDark },
    },
    {
      initials: "SA",
      color: C.purple,
      name: "Sofía Alberdi",
      os: "Swiss Medical",
      dx: "Tendinopatía hombro der.",
      sessions: "3 / 10",
      tone: { bg: C.primaryLight, fg: C.primaryDark },
    },
  ];

  return (
    <div style={{ position: "relative", paddingBottom: 22 }}>
      {/* Ventana estilo navegador */}
      <div
        style={{
          background: C.surface,
          border: `1px solid ${C.border}`,
          borderRadius: 18,
          overflow: "hidden",
          boxShadow: "0 24px 60px rgba(15, 79, 68, 0.12)",
        }}
      >
        {/* Barra superior de navegador con 3 puntitos */}
        <div
          style={{
            background: C.surfaceAlt,
            borderBottom: `1px solid ${C.border}`,
            padding: "10px 14px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 10,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <span style={{ width: 10, height: 10, borderRadius: 99, background: "#F87171" }} />
            <span style={{ width: 10, height: 10, borderRadius: 99, background: "#FBBF24" }} />
            <span style={{ width: 10, height: 10, borderRadius: 99, background: "#34D399" }} />
          </div>
          <div
            style={{
              flex: 1,
              maxWidth: 230,
              background: C.surface,
              border: `1px solid ${C.border}`,
              borderRadius: 7,
              padding: "3px 10px",
              fontSize: 11,
              color: C.slate,
              textAlign: "center",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            app.kinesys.ar/pacientes
          </div>
          <span style={{ width: 32 }} />
        </div>

        {/* Contenido interno simulado */}
        <div style={{ padding: 18 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <div>
              <p className="kf-display" style={{ margin: 0, fontSize: 14.5, fontWeight: 700, color: C.ink }}>
                Mis pacientes
              </p>
              <p style={{ margin: "2px 0 0", fontSize: 11.5, color: C.slate }}>
                Control de sesiones y obras sociales al día
              </p>
            </div>
            <span
              style={{
                background: C.primary,
                color: "#fff",
                fontSize: 11,
                fontWeight: 600,
                padding: "5px 10px",
                borderRadius: 8,
              }}
            >
              + Nuevo paciente
            </span>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {samplePatients.map((p) => (
              <div
                key={p.name}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 10,
                  padding: "10px 12px",
                  borderRadius: 11,
                  border: `1px solid ${C.border}`,
                  background: C.bg,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
                  <div
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: 9,
                      background: p.color,
                      color: "#fff",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 12,
                      fontWeight: 700,
                      flexShrink: 0,
                    }}
                  >
                    {p.initials}
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: C.ink }}>{p.name}</p>
                    <p
                      style={{
                        margin: "1px 0 0",
                        fontSize: 11.5,
                        color: C.slate,
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      {p.os} · {p.dx}
                    </p>
                  </div>
                </div>
                <span
                  style={{
                    background: p.tone.bg,
                    color: p.tone.fg,
                    fontSize: 11,
                    fontWeight: 700,
                    padding: "4px 9px",
                    borderRadius: 99,
                    whiteSpace: "nowrap",
                  }}
                >
                  Sesión {p.sessions}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tarjetas flotantes con sombra suave */}
      <div
        className="kf-landing-grid-2"
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 12,
          marginTop: -14,
          padding: "0 12px",
          position: "relative",
          zIndex: 2,
        }}
      >
        <div
          style={{
            background: C.surface,
            border: `1px solid ${C.amberBg}`,
            borderRadius: 12,
            padding: "10px 12px",
            boxShadow: "0 12px 28px rgba(19, 36, 32, 0.10)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 6, color: C.amber, fontSize: 11.5, fontWeight: 700, marginBottom: 4 }}>
            <AlertTriangle size={13} /> Sesión 8 / 10 — ¡Últimas 2!
          </div>
          <div style={{ width: "100%", height: 6, borderRadius: 99, background: C.surfaceAlt, overflow: "hidden" }}>
            <div style={{ width: "80%", height: "100%", background: C.amber, borderRadius: 99 }} />
          </div>
        </div>

        <div
          style={{
            background: C.surface,
            border: `1px solid ${C.primarySoft}`,
            borderRadius: 12,
            padding: "10px 12px",
            boxShadow: "0 12px 28px rgba(19, 36, 32, 0.10)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 6, color: C.primaryDark, fontSize: 11.5, fontWeight: 700, marginBottom: 2 }}>
            <Receipt size={13} /> Facturación automática
          </div>
          <p style={{ margin: 0, fontSize: 11, color: C.slate }}>
            Lun 01/12, Mié 03/12 · <b style={{ color: C.ink }}>$48.000</b>
          </p>
        </div>
      </div>
    </div>
  );
}

export function LandingPage({ onGoToLogin, onGoToRegister, onEnterDemoProfesional }) {
  const [openFaq, setOpenFaq] = useState(0);

  return (
    <div className="kf-body" style={{ minHeight: "100vh", background: C.bg, color: C.ink }}>
      {/* 1. Navbar fija superior */}
      <header
        style={{
          position: "sticky",
          top: 0,
          zIndex: 40,
          background: "rgba(255, 255, 255, 0.94)",
          backdropFilter: "blur(10px)",
          borderBottom: `1px solid ${C.border}`,
        }}
      >
        <div
          style={{
            maxWidth: 1140,
            margin: "0 auto",
            padding: "12px 20px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
          }}
        >
          <a href="#inicio" style={{ display: "flex", alignItems: "center", gap: 9, textDecoration: "none" }}>
            <div
              style={{
                width: 34,
                height: 34,
                borderRadius: 9,
                background: C.primary,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Activity size={18} color="#fff" />
            </div>
            <span className="kf-display" style={{ fontSize: 18, fontWeight: 700, color: C.ink }}>
              Kinesys
            </span>
          </a>

          <nav className="kf-landing-nav-links" style={{ display: "flex", alignItems: "center", gap: 24 }}>
            {[
              { href: "#ventajas", label: "Ventajas" },
              { href: "#funcionalidades", label: "Funcionalidades" },
              { href: "#faq", label: "Preguntas frecuentes" },
              { href: "#contacto", label: "Contacto" },
            ].map((link) => (
              <a
                key={link.href}
                href={link.href}
                style={{
                  fontSize: 13.5,
                  fontWeight: 500,
                  color: C.inkSoft,
                  textDecoration: "none",
                }}
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <button
              type="button"
              onClick={onGoToLogin}
              className="kf-focus"
              style={{
                padding: "8px 13px",
                borderRadius: 9,
                border: "none",
                background: "transparent",
                color: C.inkSoft,
                fontSize: 13,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Iniciar Sesión
            </button>
            <button
              type="button"
              onClick={onGoToRegister}
              className="kf-focus"
              style={{
                padding: "8px 14px",
                borderRadius: 9,
                border: `1px solid ${C.primary}`,
                background: C.surface,
                color: C.primaryDark,
                fontSize: 13,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Crear cuenta
            </button>
            <button
              type="button"
              onClick={onEnterDemoProfesional}
              className="kf-focus"
              style={{
                padding: "8px 15px",
                borderRadius: 9,
                border: "none",
                background: C.primary,
                color: "#fff",
                fontSize: 13,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Probar Demo
            </button>
          </div>
        </div>
      </header>

      {/* 2. Hero en 2 columnas */}
      <section id="inicio" style={{ maxWidth: 1140, margin: "0 auto", padding: "56px 20px 44px" }}>
        <div
          className="kf-landing-hero"
          style={{
            display: "grid",
            gridTemplateColumns: "1.05fr 0.95fr",
            gap: 40,
            alignItems: "center",
          }}
        >
          <div className="kf-anim">
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                background: C.primaryLight,
                color: C.primaryDark,
                padding: "6px 12px",
                borderRadius: 99,
                fontSize: 11,
                fontWeight: 700,
                letterSpacing: 0.8,
                textTransform: "uppercase",
                marginBottom: 18,
              }}
            >
              <ShieldCheck size={13} /> SOFTWARE PARA KINESIÓLOGOS Y CONSULTORIOS
            </span>

            <h1
              className="kf-display"
              style={{
                fontSize: "clamp(30px, 4.2vw, 44px)",
                fontWeight: 700,
                lineHeight: 1.15,
                color: C.ink,
                margin: "0 0 16px",
              }}
            >
              Tu consultorio en orden, sin papeles ni planillas.
            </h1>

            <p style={{ fontSize: 16, color: C.inkSoft, lineHeight: 1.6, margin: "0 0 28px", maxWidth: 520 }}>
              Pacientes, turnos sincronizados, mapa de dolor y facturación por Colegio y Círculo en un mismo lugar, para que te ocupes de tus pacientes.
            </p>

            <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginBottom: 24 }}>
              <button
                type="button"
                onClick={onEnterDemoProfesional}
                className="kf-focus"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                  padding: "13px 22px",
                  borderRadius: 10,
                  border: "none",
                  background: C.primary,
                  color: "#fff",
                  fontWeight: 600,
                  fontSize: 14.5,
                  cursor: "pointer",
                  boxShadow: "0 8px 20px rgba(15, 107, 92, 0.22)",
                }}
              >
                <Play size={15} /> Probar Demo
              </button>

              <button
                type="button"
                onClick={onGoToRegister}
                className="kf-focus"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                  padding: "13px 20px",
                  borderRadius: 10,
                  border: `1px solid ${C.primary}`,
                  background: C.primaryLight,
                  color: C.primaryDark,
                  fontWeight: 700,
                  fontSize: 14.5,
                  cursor: "pointer",
                }}
              >
                Crear cuenta
              </button>

              <a
                href="#contacto"
                className="kf-focus"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                  padding: "13px 18px",
                  borderRadius: 10,
                  border: `1px solid ${C.borderStrong}`,
                  background: C.surface,
                  color: C.ink,
                  fontWeight: 600,
                  fontSize: 14.5,
                  textDecoration: "none",
                }}
              >
                Consultar valor <ArrowRight size={15} color={C.primary} />
              </a>
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px 18px", fontSize: 12.5, color: C.slate }}>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                <CheckCircle2 size={14} color={C.primary} /> 100% web y adaptable a celular
              </span>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                <Lock size={14} color={C.primary} /> Historias clínicas privadas por profesional
              </span>
            </div>
          </div>

          <div className="kf-anim">
            <BrowserPortalMockup />
          </div>
        </div>
      </section>

      {/* 3. Sección "Ventajas" */}
      <section id="ventajas" style={{ maxWidth: 1140, margin: "0 auto", padding: "36px 20px" }}>
        <div style={{ textAlign: "center", maxWidth: 620, margin: "0 auto 30px" }}>
          <span style={{ fontSize: 12, fontWeight: 700, letterSpacing: 0.9, color: C.primary, textTransform: "uppercase" }}>
            Ventajas
          </span>
          <h2 className="kf-display" style={{ fontSize: 28, fontWeight: 700, margin: "6px 0 8px", color: C.ink }}>
            Pensado para el ritmo real de tu consultorio
          </h2>
          <p style={{ margin: 0, fontSize: 14.5, color: C.slate }}>
            Simple de adoptar desde el primer día, sin curva de aprendizaje compleja.
          </p>
        </div>

        <div
          className="kf-landing-grid-3"
          style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 18 }}
        >
          {VENTAJAS.map((v) => (
            <div
              key={v.title}
              style={{
                background: C.surface,
                border: `1px solid ${C.border}`,
                borderRadius: 16,
                padding: 24,
                boxShadow: "0 10px 28px rgba(19, 36, 32, 0.04)",
              }}
            >
              <div
                style={{
                  width: 46,
                  height: 46,
                  borderRadius: 99,
                  background: C.primaryLight,
                  color: C.primaryDark,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  marginBottom: 16,
                }}
              >
                <v.icon size={21} />
              </div>
              <h3 className="kf-display" style={{ margin: "0 0 8px", fontSize: 16.5, fontWeight: 700, color: C.ink }}>
                {v.title}
              </h3>
              <p style={{ margin: 0, fontSize: 13.5, color: C.inkSoft, lineHeight: 1.6 }}>{v.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Sección "Funcionalidades" */}
      <section id="funcionalidades" style={{ maxWidth: 1140, margin: "0 auto", padding: "36px 20px" }}>
        <div style={{ textAlign: "center", maxWidth: 640, margin: "0 auto 30px" }}>
          <span style={{ fontSize: 12, fontWeight: 700, letterSpacing: 0.9, color: C.primary, textTransform: "uppercase" }}>
            Funcionalidades
          </span>
          <h2 className="kf-display" style={{ fontSize: 28, fontWeight: 700, margin: "6px 0 8px", color: C.ink }}>
            Herramientas concretas para ahorrar horas cada semana
          </h2>
          <p style={{ margin: 0, fontSize: 14.5, color: C.slate }}>
            Diseñadas junto a kinesiólogos para resolver lo que más tiempo consume en el día a día.
          </p>
        </div>

        <div
          className="kf-landing-grid-3"
          style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 18 }}
        >
          {FUNCIONALIDADES.map((f) => (
            <div
              key={f.title}
              style={{
                background: C.surface,
                border: `1px solid ${f.badge ? C.primarySoft : C.border}`,
                borderRadius: 16,
                padding: 24,
                boxShadow: "0 10px 28px rgba(19, 36, 32, 0.04)",
                display: "flex",
                flexDirection: "column",
                gap: 12,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                <div
                  style={{
                    width: 42,
                    height: 42,
                    borderRadius: 11,
                    background: C.primaryLight,
                    color: C.primaryDark,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <f.icon size={20} />
                </div>
                {f.badge && (
                  <span
                    style={{
                      background: C.primary,
                      color: "#fff",
                      fontSize: 10.5,
                      fontWeight: 700,
                      letterSpacing: 0.7,
                      padding: "3px 9px",
                      borderRadius: 99,
                    }}
                  >
                    {f.badge}
                  </span>
                )}
              </div>
              <h3 className="kf-display" style={{ margin: 0, fontSize: 16.5, fontWeight: 700, color: C.ink }}>
                {f.title}
              </h3>
              <p style={{ margin: 0, fontSize: 13.5, color: C.inkSoft, lineHeight: 1.6 }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Sección: Fichas e historias clínicas en un solo lugar */}
      <section style={{ background: "#FFFFFF", borderTop: `1px solid ${C.border}`, borderBottom: `1px solid ${C.border}` }}>
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            maxWidth: 1140,
            margin: "0 auto",
            gap: 40,
            padding: "56px 20px",
          }}
        >
          <div style={{ flex: "1 1 360px", minWidth: 280 }}>
            <h2
              style={{
                fontFamily: "'Plus Jakarta Sans', 'Lexend', sans-serif",
                fontSize: "clamp(1.75rem, 3.4vw, 2.35rem)",
                fontWeight: 800,
                color: "#24304A",
                lineHeight: 1.2,
                letterSpacing: "-0.02em",
                margin: "0 0 24px",
              }}
            >
              Tus fichas e historias clínicas, en un solo lugar
            </h2>

            <ul
              style={{
                listStyle: "none",
                padding: 0,
                margin: 0,
                display: "flex",
                flexDirection: "column",
                gap: 14,
              }}
            >
              {FICHAS_ITEMS.map((texto) => (
                <li
                  key={texto}
                  style={{
                    display: "flex",
                    alignItems: "flex-start",
                    gap: 12,
                    fontSize: "17px",
                    color: "#4F5B6B",
                    lineHeight: 1.55,
                  }}
                >
                  <span
                    style={{
                      width: 9,
                      height: 9,
                      borderRadius: 99,
                      background: C.primary,
                      flexShrink: 0,
                      marginTop: 9,
                    }}
                  />
                  <span>{texto}</span>
                </li>
              ))}
            </ul>
          </div>

          <div style={{ flex: "1 1 320px", minWidth: 280 }}>
            <KinesiologistIllustrationSvg />
          </div>
        </div>
      </section>

      {/* 5. Sección "Preguntas frecuentes" (Lista minimalista con líneas divisorias) */}
      <section id="faq" style={{ background: "#FFFFFF", padding: "64px 20px" }}>
        <div style={{ maxWidth: 860, margin: "0 auto" }}>
          <h2
            style={{
              fontFamily: "'Plus Jakarta Sans', 'Lexend', sans-serif",
              fontSize: "clamp(2rem, 4vw, 2.75rem)",
              fontWeight: 800,
              color: "#223648",
              letterSpacing: "-0.02em",
              textAlign: "center",
              margin: "0 0 40px",
            }}
          >
            Preguntas frecuentes
          </h2>

          <div>
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q}
                  style={{
                    borderTop: idx === 0 ? "1px solid #E5E9EE" : "none",
                    borderBottom: "1px solid #E5E9EE",
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="kf-focus"
                    style={{
                      width: "100%",
                      padding: "22px 0",
                      border: "none",
                      background: "transparent",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 16,
                      cursor: "pointer",
                      textAlign: "left",
                    }}
                  >
                    <span
                      style={{
                        fontFamily: "'Plus Jakarta Sans', 'Inter', sans-serif",
                        fontSize: "1.15rem",
                        fontWeight: 500,
                        color: "#223648",
                        lineHeight: 1.4,
                      }}
                    >
                      {item.q}
                    </span>
                    <Plus
                      size={22}
                      strokeWidth={2.2}
                      color={C.primary}
                      style={{
                        flexShrink: 0,
                        transition: "transform 0.2s ease",
                        transform: isOpen ? "rotate(45deg)" : "none",
                      }}
                    />
                  </button>
                  {isOpen && (
                    <div
                      style={{
                        padding: "0 32px 22px 0",
                        fontSize: "0.98rem",
                        color: C.slate,
                        lineHeight: 1.65,
                      }}
                    >
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. Sección "Contacto" (sin teléfono/WhatsApp) */}
      <section id="contacto" style={{ maxWidth: 1140, margin: "0 auto", padding: "12px 20px 56px" }}>
        <div
          style={{
            background: `linear-gradient(150deg, ${C.primaryDark}, ${C.primary})`,
            borderRadius: 20,
            padding: "40px 30px",
            color: "#fff",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 24,
          }}
        >
          <div style={{ maxWidth: 560 }}>
            <h2 className="kf-display" style={{ margin: "0 0 8px", fontSize: 26, fontWeight: 700 }}>
              ¿Querés consultar planes y valor mensual?
            </h2>
            <p style={{ margin: 0, fontSize: 14.5, opacity: 0.9, lineHeight: 1.6 }}>
              Escribinos por email para recibir información sobre planes, resolver tus dudas y coordinar la activación de tu consultorio en Kinesys.
            </p>
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
            <a
              href={CONTACT_MAILTO}
              className="kf-focus"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                padding: "13px 22px",
                borderRadius: 10,
                background: "#fff",
                color: C.primaryDark,
                fontWeight: 700,
                fontSize: 14,
                textDecoration: "none",
              }}
            >
              <Mail size={16} /> Consultar por email
            </a>
            <button
              type="button"
              onClick={onEnterDemoProfesional}
              className="kf-focus"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                padding: "13px 18px",
                borderRadius: 10,
                border: "1px solid rgba(255,255,255,0.45)",
                background: "transparent",
                color: "#fff",
                fontWeight: 600,
                fontSize: 14,
                cursor: "pointer",
              }}
            >
              Probar Demo <ArrowRight size={15} />
            </button>
          </div>
        </div>
      </section>

      {/* Footer minimalista */}
      <footer style={{ borderTop: `1px solid ${C.border}`, background: C.surface }}>
        <div
          style={{
            maxWidth: 1140,
            margin: "0 auto",
            padding: "22px 20px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 12,
            fontSize: 13,
            color: C.slate,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div
              style={{
                width: 24,
                height: 24,
                borderRadius: 6,
                background: C.primary,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Activity size={13} color="#fff" />
            </div>
            <b style={{ color: C.ink }}>Kinesys</b> · Software para kinesiólogos y consultorios
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
            <button
              type="button"
              onClick={onEnterDemoProfesional}
              style={{ border: "none", background: "none", color: C.inkSoft, fontWeight: 600, cursor: "pointer", fontSize: 13 }}
            >
              Probar Demo
            </button>
            <button
              type="button"
              onClick={onGoToRegister}
              style={{ border: "none", background: "none", color: C.inkSoft, fontWeight: 600, cursor: "pointer", fontSize: 13 }}
            >
              Crear cuenta
            </button>
            <button
              type="button"
              onClick={onGoToLogin}
              style={{ border: "none", background: "none", color: C.primary, fontWeight: 700, cursor: "pointer", fontSize: 13 }}
            >
              Iniciar Sesión
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
