import { Clock, CreditCard, Lock, Mail, RefreshCw } from "lucide-react";
import { C } from "../../theme/tokens";
import { fmtDate } from "../../utils/formatters";

const SUPPORT_EMAIL =
  (import.meta.env.VITE_SUPPORT_EMAIL || "").trim() || "hernandez0mariana0@gmail.com";
const MERCADOPAGO_URL = (import.meta.env.VITE_MERCADOPAGO_URL || "").trim();

export function SubscriptionLockScreen({ user, onRefreshStatus, onLogout }) {
  const isPending = user.estadoSuscripcion === "pendiente";

  const mailtoConsulta = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(
    `${isPending ? "Activación de cuenta Kinesys" : "Renovación de suscripción Kinesys"} - ${user.nombre}`
  )}`;

  return (
    <div className="kf-body" style={{ minHeight: "100vh", width: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: C.bg, padding: 20 }}>
      <div
        className="kf-anim"
        style={{
          background: C.surface,
          border: `1px solid ${C.border}`,
          borderRadius: 16,
          maxWidth: 490,
          width: "100%",
          padding: 30,
          textAlign: "center",
          boxShadow: "0 20px 50px rgba(0,0,0,0.06)",
        }}
      >
        <div
          style={{
            width: 52,
            height: 52,
            borderRadius: 16,
            background: isPending ? C.amberBg : C.coralBg,
            color: isPending ? C.amber : C.coral,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            margin: "0 auto 16px",
          }}
        >
          {isPending ? <Clock size={26} /> : <Lock size={26} />}
        </div>

        <h2 className="kf-display" style={{ margin: "0 0 8px", fontSize: 22, fontWeight: 700, color: C.ink }}>
          {isPending ? "Cuenta creada — En espera de activación" : "Acceso Suspendido"}
        </h2>

        <p style={{ fontSize: 14, color: C.slate, lineHeight: 1.55, margin: "0 0 18px" }}>
          {isPending ? (
            <>
              Hola <b>{user.nombre}</b>. Tu registro fue recibido correctamente. Si no tenés dudas y ya querés comenzar a usar <b>Kinesys</b>, podés abonar tu suscripción y en <b>menos de 24 horas</b> tendrás tu cuenta habilitada.
            </>
          ) : (
            <>
              Hola <b>{user.nombre}</b>. Tu suscripción se encuentra suspendida. Para retomar el acceso a tu consultorio en Kinesys, regularizá el abono mensual o escribinos por email.
            </>
          )}
        </p>

        <div style={{ background: C.surfaceAlt, borderRadius: 10, padding: 14, textAlign: "left", marginBottom: 18, fontSize: 12.5, color: C.inkSoft }}>
          <p style={{ margin: "0 0 4px" }}><b>Matrícula:</b> {user.matricula}</p>
          <p style={{ margin: "0 0 4px" }}><b>Email registrado:</b> {user.email}</p>
          <p style={{ margin: 0 }}>
            <b>Vencimiento:</b> {user.vencimientoPago && user.vencimientoPago !== "-" ? fmtDate(user.vencimientoPago) : "Pendiente de activación"}
          </p>
        </div>

        {/* Opciones de pago directo o consulta por email */}
        <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 16 }}>
          {MERCADOPAGO_URL && (
            <a
              href={MERCADOPAGO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="kf-focus"
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                padding: "11px 16px",
                borderRadius: 10,
                background: C.primary,
                color: "#fff",
                fontWeight: 600,
                fontSize: 14,
                textDecoration: "none",
              }}
            >
              <CreditCard size={16} /> Abonar suscripción con Mercado Pago
            </a>
          )}

          <a
            href={mailtoConsulta}
            className="kf-focus"
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
              padding: "10px 14px",
              borderRadius: 10,
              border: `1px solid ${C.border}`,
              background: C.surfaceAlt,
              color: C.ink,
              fontWeight: 600,
              fontSize: 13,
              textDecoration: "none",
            }}
          >
            <Mail size={15} color={C.primary} /> ¿Tenés consultas? Escribinos a {SUPPORT_EMAIL}
          </a>
        </div>

        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          {onRefreshStatus && (
            <button
              type="button"
              onClick={onRefreshStatus}
              style={{
                flex: 1,
                padding: "10px 12px",
                borderRadius: 9,
                border: `1px solid ${C.primary}`,
                background: C.primaryLight,
                color: C.primaryDark,
                fontWeight: 600,
                fontSize: 13.5,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 6,
              }}
            >
              <RefreshCw size={15} /> Verificar activación
            </button>
          )}
          <button
            type="button"
            onClick={onLogout}
            style={{
              flex: 1,
              padding: "10px 12px",
              borderRadius: 9,
              border: `1px solid ${C.border}`,
              background: C.surface,
              color: C.coral,
              fontWeight: 600,
              fontSize: 13.5,
              cursor: "pointer",
            }}
          >
            Cerrar sesión
          </button>
        </div>
      </div>
    </div>
  );
}
