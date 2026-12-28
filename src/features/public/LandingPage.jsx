import {
  Activity,
  ArrowRight,
  Building2,
  CalendarCheck2,
  CheckCircle2,
  FileSpreadsheet,
  HeartPulse,
  Lock,
  Mail,
  MapPin,
  Play,
  Receipt,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import { C } from "../../theme/tokens";

const SUPPORT_EMAIL =
  (import.meta.env.VITE_SUPPORT_EMAIL || "").trim() || "hernandez0mariana0@gmail.com";

const CONTACT_MAILTO = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(
  "Consulta sobre Kinesys - Planes y valor"
)}`;

const PARA_QUIEN = [
  {
    icon: UserCheck,
    title: "Kinesiólogos independientes",
    desc: "Dejá atrás las planillas sueltas y fichas en papel. Llevá pacientes, turnos y cobros desde el celular o la compu.",
  },
  {
    icon: HeartPulse,
    title: "Especialistas en rehabilitación",
    desc: "Registrá evoluciones claras, mapa de dolor corporal con escala EVA y seguimiento de sesiones por orden médica.",
  },
  {
    icon: Building2,
    title: "Consultorios",
    desc: "Cada profesional trabaja en su propio espacio privado con sus obras sociales, agenda y facturación organizada.",
  },
];

const BENEFICIOS = [
  {
    icon: CalendarCheck2,
    title: "Agenda sincronizada con sesiones",
    desc: "Todo turno agendado ya cuenta automáticamente como sesión válida para el historial y facturación, sin obligarte a marcar asistencia.",
  },
  {
    icon: Receipt,
    title: "Facturación ágil con cálculo automático",
    desc: "Traé los turnos del mes en un clic, multiplicá cantidad por valor unitario en tiempo real y obtené el detalle de fechas con día de la semana.",
  },
  {
    icon: MapPin,
    title: "Mapa de dolor corporal interactivo",
    desc: "Marcá puntos directamente sobre la silueta frente y espalda con intensidad EVA (1 a 10) y observaciones clínicas por paciente.",
  },
  {
    icon: FileSpreadsheet,
    title: "Importación guiada desde Excel",
    desc: "Subí tu planilla (.xlsx, .xls o .csv) y revisá cada paciente paso a paso antes de guardarlo, sin perder información previa.",
  },
];

function ClinicalPreviewMockup() {
  return (
    <div
      style={{
        background: C.surface,
        border: `1px solid ${C.border}`,
        borderRadius: 18,
        padding: 20,
        boxShadow: "0 20px 50px rgba(15, 107, 92, 0.10)",
        display: "flex",
        flexDirection: "column",
        gap: 14,
      }}
    >
      {/* Header simulado de ficha */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div
            style={{
              width: 40,
              height: 40,
              borderRadius: 11,
              background: C.primary,
              color: "#fff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontWeight: 700,
              fontSize: 14,
            }}
          >
            MF
          </div>
          <div>
            <p className="kf-display" style={{ margin: 0, fontSize: 14.5, fontWeight: 700, color: C.ink }}>
              Marina Ferreyra
            </p>
            <p style={{ margin: 0, fontSize: 12, color: C.slate }}>
              Lumbalgia L4-L5 · OSDE
            </p>
          </div>
        </div>
        <span
          style={{
            background: C.primaryLight,
            color: C.primaryDark,
            fontSize: 11.5,
            fontWeight: 700,
            padding: "4px 10px",
            borderRadius: 99,
          }}
        >
          Sesión 4 / 10
        </span>
      </div>

      {/* Barra de progreso de orden */}
      <div style={{ background: C.surfaceAlt, borderRadius: 12, padding: 12 }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 6 }}>
          <span style={{ fontWeight: 600, color: C.inkSoft }}>Orden médica autorizada</span>
          <span style={{ fontWeight: 700, color: C.primaryDark }}>40% · Restan 6</span>
        </div>
        <div style={{ width: "100%", height: 8, borderRadius: 99, background: C.border, overflow: "hidden" }}>
          <div style={{ width: "40%", height: "100%", background: C.primary, borderRadius: 99 }} />
        </div>
      </div>

      {/* Mini grid: Mapa de dolor + Facturación */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
        <div style={{ border: `1px solid ${C.border}`, borderRadius: 12, padding: 12, background: C.surface }}>
          <p style={{ margin: "0 0 8px", fontSize: 11.5, fontWeight: 700, color: C.inkSoft }}>
            Mapa de Dolor (EVA)
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 12 }}>
              <span style={{ color: C.ink }}>Lumbar L4-L5</span>
              <span style={{ background: "#FEE2E2", color: "#991B1B", fontWeight: 700, padding: "1px 7px", borderRadius: 99, fontSize: 11 }}>
                8/10
              </span>
            </div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 12 }}>
              <span style={{ color: C.ink }}>Trapecio der.</span>
              <span style={{ background: "#FFEDD5", color: "#9A3412", fontWeight: 700, padding: "1px 7px", borderRadius: 99, fontSize: 11 }}>
                5/10
              </span>
            </div>
          </div>
        </div>

        <div style={{ border: `1px solid ${C.border}`, borderRadius: 12, padding: 12, background: C.surface }}>
          <p style={{ margin: "0 0 8px", fontSize: 11.5, fontWeight: 700, color: C.inkSoft }}>
            Facturación del mes
          </p>
          <p style={{ margin: "0 0 4px", fontSize: 11.5, color: C.slate }}>
            Lun 01/12, Mié 03/12, Vie 05/12...
          </p>
          <p className="kf-display" style={{ margin: 0, fontSize: 15, fontWeight: 700, color: C.primaryDark }}>
            4 × $12.000 = $48.000
          </p>
        </div>
      </div>

      {/* Pie de privacidad */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 7,
          fontSize: 11.5,
          color: C.primaryDark,
          background: C.primaryLight,
          padding: "7px 11px",
          borderRadius: 9,
          fontWeight: 600,
        }}
      >
        <ShieldCheck size={14} /> Historia clínica privada y aislada por profesional
      </div>
    </div>
  );
}

export function LandingPage({ onGoToLogin, onEnterDemoProfesional }) {
  return (
    <div className="kf-body" style={{ minHeight: "100vh", background: C.bg, color: C.ink }}>
      {/* Navbar superior fija */}
      <header
        style={{
          position: "sticky",
          top: 0,
          zIndex: 40,
          background: "rgba(255, 255, 255, 0.92)",
          backdropFilter: "blur(8px)",
          borderBottom: `1px solid ${C.border}`,
        }}
      >
        <div
          style={{
            maxWidth: 1120,
            margin: "0 auto",
            padding: "12px 20px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
          }}
        >
          <a
            href="#inicio"
            style={{ display: "flex", alignItems: "center", gap: 9, textDecoration: "none" }}
          >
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

          <nav className="kf-landing-nav-links" style={{ display: "flex", alignItems: "center", gap: 22 }}>
            {[
              { href: "#funcionalidades", label: "Funcionalidades" },
              { href: "#beneficios", label: "Beneficios" },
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
              onClick={onEnterDemoProfesional}
              className="kf-focus"
              style={{
                padding: "8px 13px",
                borderRadius: 9,
                border: `1px solid ${C.border}`,
                background: C.surface,
                color: C.inkSoft,
                fontSize: 13,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Probar Demo
            </button>
            <button
              type="button"
              onClick={onGoToLogin}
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
              Iniciar sesión
            </button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section id="inicio" style={{ maxWidth: 1120, margin: "0 auto", padding: "54px 20px 44px" }}>
        <div
          className="kf-landing-hero"
          style={{
            display: "grid",
            gridTemplateColumns: "1.1fr 0.95fr",
            gap: 36,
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
                padding: "5px 12px",
                borderRadius: 99,
                fontSize: 12.5,
                fontWeight: 700,
                marginBottom: 16,
              }}
            >
              <Lock size={13} /> Portal clínico para kinesiólogos y fisioterapeutas
            </span>

            <h1
              className="kf-display"
              style={{
                fontSize: "clamp(28px, 4vw, 42px)",
                fontWeight: 700,
                lineHeight: 1.18,
                color: C.ink,
                margin: "0 0 16px",
              }}
            >
              Tu consultorio ordenado, ágil y con historia clínica siempre a mano.
            </h1>

            <p style={{ fontSize: 15.5, color: C.inkSoft, lineHeight: 1.6, margin: "0 0 26px", maxWidth: 520 }}>
              Centralizá pacientes, evoluciones, mapa de dolor corporal, control de sesiones por obra social, agenda y facturación en una sola plataforma pensada para el trabajo real en kinesiología.
            </p>

            <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginBottom: 22 }}>
              <a
                href={CONTACT_MAILTO}
                className="kf-focus"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                  padding: "12px 20px",
                  borderRadius: 10,
                  background: C.primary,
                  color: "#fff",
                  fontWeight: 600,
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
                  gap: 8,
                  padding: "12px 18px",
                  borderRadius: 10,
                  border: `1px solid ${C.borderStrong}`,
                  background: C.surface,
                  color: C.ink,
                  fontWeight: 600,
                  fontSize: 14,
                  cursor: "pointer",
                }}
              >
                <Play size={15} color={C.primary} /> Ver demo interactiva
              </button>
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px 18px", fontSize: 12.5, color: C.slate }}>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                <CheckCircle2 size={14} color={C.primary} /> Sin instalar nada (100% web y móvil)
              </span>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                <CheckCircle2 size={14} color={C.primary} /> Datos privados por profesional
              </span>
            </div>
          </div>

          <div className="kf-anim">
            <ClinicalPreviewMockup />
          </div>
        </div>
      </section>

      {/* ¿Para quién es? */}
      <section id="funcionalidades" style={{ maxWidth: 1120, margin: "0 auto", padding: "32px 20px" }}>
        <div style={{ textAlign: "center", maxWidth: 620, margin: "0 auto 28px" }}>
          <h2 className="kf-display" style={{ fontSize: 26, fontWeight: 700, margin: "0 0 8px", color: C.ink }}>
            ¿Para quién está pensado Kinesys?
          </h2>
          <p style={{ margin: 0, fontSize: 14.5, color: C.slate }}>
            Simple de usar desde el primer día, adaptado a la rutina diaria de atención en consultorio.
          </p>
        </div>

        <div
          className="kf-landing-grid-3"
          style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16 }}
        >
          {PARA_QUIEN.map((item) => (
            <div
              key={item.title}
              style={{
                background: C.surface,
                border: `1px solid ${C.border}`,
                borderRadius: 14,
                padding: 22,
              }}
            >
              <div
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 10,
                  background: C.primaryLight,
                  color: C.primaryDark,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  marginBottom: 14,
                }}
              >
                <item.icon size={20} />
              </div>
              <h3 className="kf-display" style={{ margin: "0 0 8px", fontSize: 16, fontWeight: 700, color: C.ink }}>
                {item.title}
              </h3>
              <p style={{ margin: 0, fontSize: 13.5, color: C.inkSoft, lineHeight: 1.55 }}>{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Cómo funciona y beneficios */}
      <section id="beneficios" style={{ maxWidth: 1120, margin: "0 auto", padding: "32px 20px 44px" }}>
        <div style={{ textAlign: "center", maxWidth: 640, margin: "0 auto 28px" }}>
          <h2 className="kf-display" style={{ fontSize: 26, fontWeight: 700, margin: "0 0 8px", color: C.ink }}>
            Cómo funciona y beneficios clave
          </h2>
          <p style={{ margin: 0, fontSize: 14.5, color: C.slate }}>
            Menos tiempo en tareas administrativas, más foco en la recuperación de tus pacientes.
          </p>
        </div>

        <div
          className="kf-landing-grid-2"
          style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 16 }}
        >
          {BENEFICIOS.map((b) => (
            <div
              key={b.title}
              style={{
                background: C.surface,
                border: `1px solid ${C.border}`,
                borderRadius: 14,
                padding: 22,
                display: "flex",
                alignItems: "flex-start",
                gap: 14,
              }}
            >
              <div
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 10,
                  background: C.primaryLight,
                  color: C.primaryDark,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                <b.icon size={20} />
              </div>
              <div>
                <h3 className="kf-display" style={{ margin: "0 0 6px", fontSize: 15.5, fontWeight: 700, color: C.ink }}>
                  {b.title}
                </h3>
                <p style={{ margin: 0, fontSize: 13.5, color: C.inkSoft, lineHeight: 1.55 }}>{b.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Contacto por valor (solo email, sin teléfono) */}
      <section id="contacto" style={{ maxWidth: 1120, margin: "0 auto", padding: "12px 20px 56px" }}>
        <div
          style={{
            background: `linear-gradient(155deg, ${C.primaryDark}, ${C.primary})`,
            borderRadius: 18,
            padding: "36px 28px",
            color: "#fff",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 20,
          }}
        >
          <div style={{ maxWidth: 560 }}>
            <h2 className="kf-display" style={{ margin: "0 0 8px", fontSize: 24, fontWeight: 700 }}>
              ¿Querés sumar Kinesys a tu consultorio?
            </h2>
            <p style={{ margin: 0, fontSize: 14.5, opacity: 0.9, lineHeight: 1.6 }}>
              Escribinos por email para conocer los planes disponibles, el valor mensual y activar tu cuenta profesional. También podés explorar la demo ahora mismo sin registrarte.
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
                padding: "12px 20px",
                borderRadius: 10,
                background: "#fff",
                color: C.primaryDark,
                fontWeight: 700,
                fontSize: 14,
                textDecoration: "none",
              }}
            >
              <Mail size={16} /> Consultar planes por email
            </a>
            <button
              type="button"
              onClick={onEnterDemoProfesional}
              className="kf-focus"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                padding: "12px 18px",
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
            maxWidth: 1120,
            margin: "0 auto",
            padding: "20px",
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
            <b style={{ color: C.ink }}>Kinesys</b> · Portal clínico profesional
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
              onClick={onGoToLogin}
              style={{ border: "none", background: "none", color: C.primary, fontWeight: 700, cursor: "pointer", fontSize: 13 }}
            >
              Iniciar sesión
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
