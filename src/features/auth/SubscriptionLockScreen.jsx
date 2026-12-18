import { Clock, Lock, RefreshCw } from "lucide-react";
import { C } from "../../theme/tokens";
import { fmtDate } from "../../utils/formatters";

export function SubscriptionLockScreen({ user, onRefreshStatus, onLogout }) {
  const isPending = user.estadoSuscripcion === "pendiente";

  return (
    <div className="kf-body" style={{ minHeight: "100vh", width: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: C.bg, padding: 20 }}>
      <div
        className="kf-anim"
        style={{
          background: C.surface,
          border: `1px solid ${C.border}`,
          borderRadius: 16,
          maxWidth: 460,
          width: "100%",
          padding: 32,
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
            margin: "0 auto 18px",
          }}
        >
          {isPending ? <Clock size={26} /> : <Lock size={26} />}
        </div>
        <h2 className="kf-display" style={{ margin: "0 0 8px", fontSize: 22, fontWeight: 700, color: C.ink }}>
          {isPending ? "Cuenta en Espera de Activación" : "Acceso Suspendido"}
        </h2>
        <p style={{ fontSize: 14, color: C.slate, lineHeight: 1.5, margin: "0 0 20px" }}>
          {isPending ? (
            <>
              Hola <b>{user.nombre}</b>. Tu registro fue recibido y está en espera. Una vez confirmado el pago y activado tu perfil por la administración, podrás ingresar al portal.
            </>
          ) : (
            <>
              Hola <b>{user.nombre}</b>. Tu suscripción se encuentra suspendida. Para continuar utilizando Kinesys, regularizá tu abono con la administración.
            </>
          )}
        </p>
        <div style={{ background: C.surfaceAlt, borderRadius: 10, padding: 14, textAlign: "left", marginBottom: 24, fontSize: 12.5, color: C.inkSoft }}>
          <p style={{ margin: "0 0 4px" }}><b>Matrícula:</b> {user.matricula}</p>
          <p style={{ margin: "0 0 4px" }}><b>Email registrado:</b> {user.email}</p>
          <p style={{ margin: 0 }}>
            <b>Vencimiento:</b> {user.vencimientoPago && user.vencimientoPago !== "-" ? fmtDate(user.vencimientoPago) : "Pendiente de activación"}
          </p>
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
                border: "none",
                background: C.primary,
                color: "#fff",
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
