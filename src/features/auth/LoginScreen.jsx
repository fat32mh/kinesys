import { useState } from "react";
import { Activity, AlertCircle, CheckCircle2, Mail, Shield } from "lucide-react";
import { C, inputStyle } from "../../theme/tokens";
import { Field, Modal } from "../../components/ui";

export function LoginScreen({
  isSupabaseConfigured,
  onLogin,
  onRegister,
  onResetPassword,
  onEnterDemoProfesional,
  onEnterDemoAdmin,
}) {
  const [modo, setModo] = useState("login");
  const [email, setEmail] = useState(isSupabaseConfigured ? "" : "pduarte@kinesys.app");
  const [pass, setPass] = useState(isSupabaseConfigured ? "" : "123456");
  const [nombre, setNombre] = useState("");
  const [especialidad, setEspecialidad] = useState("Kinesiólogo/a");
  const [matricula, setMatricula] = useState("");
  const [err, setErr] = useState("");
  const [infoMsg, setInfoMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const [modalForgot, setModalForgot] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
// Agregá estos 2 estados junto a forgotEmail:
const [forgotLoading, setForgotLoading] = useState(false);
const [forgotError, setForgotError] = useState("");


  async function handleSubmit(e) {
    e.preventDefault();
    setErr("");
    setInfoMsg("");
    setLoading(true);
    try {
      if (modo === "login") {
        await onLogin({ email: email.trim(), pass });
      } else {
        if (!email.trim() || !pass || !nombre.trim()) {
          setErr("Completá todos los campos obligatorios.");
          return;
        }
        if (pass.length < 6) {
          setErr("La contraseña debe tener al menos 6 caracteres.");
          return;
        }
        const res = await onRegister({
          email: email.trim(),
          pass,
          nombre: nombre.trim(),
          especialidad: especialidad.trim() || "Kinesiólogo/a",
          matricula: matricula.trim() || "En trámite",
        });
        if (res?.needsEmailConfirmation) {
          setInfoMsg(
            "Cuenta creada. Revisá tu email para confirmar el correo; luego quedará en espera hasta que el administrador la active."
          );
          setModo("login");
        }
      }
    } catch (error) {
      setErr(error?.message || "No se pudo completar la operación.");
    } finally {
      setLoading(false);
    }
  }

  /*async function handleSendResetEmail(e) {
    e.preventDefault();
    if (!forgotEmail.trim()) return;
    await onResetPassword(forgotEmail.trim());
    setModalForgot(false);
    setForgotEmail("");
  }*/
  
  //agregado yo reemplazado
  async function handleSendResetEmail(e) {
  e.preventDefault();
  if (!forgotEmail.trim()) return;
  setForgotError("");
  setForgotLoading(true);
  try {
    await onResetPassword(forgotEmail.trim());
    setModalForgot(false);
    setForgotEmail("");
  } catch (error) {
    setForgotError(error?.message || "No se pudo enviar el correo de recuperación.");
  } finally {
    setForgotLoading(false);
  }
}
  return (
    <div className="kf-body kf-login-split" style={{ minHeight: "100vh", width: "100%", display: "flex", background: C.bg }}>
      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", padding: 24 }}>
        <div className="kf-anim" style={{ width: "100%", maxWidth: 390 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ width: 38, height: 38, borderRadius: 10, background: C.primary, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Activity size={20} color="#fff" />
              </div>
              <span className="kf-display" style={{ fontSize: 20, fontWeight: 700, color: C.ink }}>
                Kinesys
              </span>
            </div>
            <span
              style={{
                fontSize: 11,
                fontWeight: 600,
                padding: "3px 9px",
                borderRadius: 99,
                background: isSupabaseConfigured ? C.primaryLight : C.amberBg,
                color: isSupabaseConfigured ? C.primaryDark : C.amber,
              }}
            >
              {isSupabaseConfigured ? "Supabase Live" : "Modo Demo Local"}
            </span>
          </div>

          <div style={{ display: "flex", background: C.surfaceAlt, padding: 4, borderRadius: 10, marginBottom: 22 }}>
            <button
              type="button"
              onClick={() => {
                setModo("login");
                setErr("");
              }}
              style={{
                flex: 1,
                padding: "8px 0",
                border: "none",
                borderRadius: 8,
                cursor: "pointer",
                fontSize: 13,
                fontWeight: 600,
                background: modo === "login" ? C.surface : "transparent",
                color: modo === "login" ? C.ink : C.slate,
              }}
            >
              Iniciar Sesión
            </button>
            <button
              type="button"
              onClick={() => {
                setModo("register");
                setErr("");
              }}
              style={{
                flex: 1,
                padding: "8px 0",
                border: "none",
                borderRadius: 8,
                cursor: "pointer",
                fontSize: 13,
                fontWeight: 600,
                background: modo === "register" ? C.surface : "transparent",
                color: modo === "register" ? C.ink : C.slate,
              }}
            >
              Crear Cuenta
            </button>
          </div>

          <h1 className="kf-display" style={{ fontSize: 24, fontWeight: 700, color: C.ink, margin: "0 0 6px" }}>
            {modo === "login" ? "Acceso Profesional" : "Registrar mi Consultorio"}
          </h1>
          <p style={{ color: C.slate, fontSize: 13.5, margin: "0 0 20px" }}>
            {modo === "login"
              ? "Ingresá a tu portal para gestionar pacientes e historia clínica."
              : "Creá tu cuenta. Luego de validar tu email quedará en espera de activación."}
          </p>

          {infoMsg && (
            <div
              style={{
                background: C.primaryLight,
                color: C.primaryDark,
                padding: "10px 12px",
                borderRadius: 10,
                fontSize: 12.5,
                marginBottom: 14,
                display: "flex",
                gap: 8,
                alignItems: "flex-start",
              }}
            >
              <CheckCircle2 size={16} style={{ flexShrink: 0, marginTop: 1 }} />
              <span>{infoMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {modo === "register" && (
              <>
                <Field label="Nombre y Apellido completo *">
                  <input style={inputStyle} value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="Ej: Lic. Valeria Rossi" />
                </Field>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                  <Field label="Especialidad">
                    <input style={inputStyle} value={especialidad} onChange={(e) => setEspecialidad(e.target.value)} placeholder="Kinesiólogo/a" />
                  </Field>
                  <Field label="Matrícula (MP/MN)">
                    <input style={inputStyle} value={matricula} onChange={(e) => setMatricula(e.target.value)} placeholder="Ej: MP 12903" />
                  </Field>
                </div>
              </>
            )}

            <Field label="Email profesional *">
              <input style={inputStyle} type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="tu@consultorio.com" />
            </Field>

            <Field label="Contraseña *">
              <input style={inputStyle} type="password" value={pass} onChange={(e) => setPass(e.target.value)} placeholder="••••••••" />
            </Field>

            {modo === "login" && (
              <div style={{ textAlign: "right", marginTop: -6, marginBottom: 14 }}>
                <button
                  type="button"
                  onClick={() => {
                    setForgotEmail(email);
                    setModalForgot(true);
                  }}
                  style={{ border: "none", background: "none", color: C.primary, fontSize: 12.5, fontWeight: 600, cursor: "pointer" }}
                >
                  ¿Olvidaste tu contraseña?
                </button>
              </div>
            )}

            {err && (
              <div style={{ color: C.coral, fontSize: 13, marginBottom: 12, display: "flex", gap: 6, alignItems: "center" }}>
                <AlertCircle size={14} /> {err}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="kf-focus"
              style={{
                width: "100%",
                padding: "11px 0",
                borderRadius: 10,
                border: "none",
                background: C.primary,
                color: "#fff",
                fontWeight: 600,
                fontSize: 14.5,
                cursor: loading ? "wait" : "pointer",
                marginTop: 6,
              }}
            >
              {loading ? "Procesando..." : modo === "login" ? "Iniciar sesión" : "Crear cuenta y solicitar acceso"}
            </button>
          </form>

          <div style={{ marginTop: 20, textAlign: "center", display: "flex", flexDirection: "column", gap: 6 }}>
            <button
              type="button"
              onClick={onEnterDemoProfesional}
              style={{
                width: "100%",
                padding: "8px 0",
                borderRadius: 10,
                border: `1px solid ${C.border}`,
                background: C.surface,
                color: C.inkSoft,
                fontWeight: 600,
                fontSize: 12.5,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
              }}
            >
              <Mail size={14} color={C.primary} /> Probar Demo Clínico (Sin registro)
            </button>
            {!isSupabaseConfigured && (
              <button
                type="button"
                onClick={onEnterDemoAdmin}
                style={{
                  width: "100%",
                  padding: "8px 0",
                  borderRadius: 10,
                  border: `1px solid ${C.purple}`,
                  background: C.purpleBg,
                  color: C.purple,
                  fontWeight: 600,
                  fontSize: 12.5,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 8,
                }}
              >
                <Shield size={14} color={C.purple} /> Demo SuperAdmin
              </button>
            )}
          </div>
        </div>
      </div>

      <div
        className="kf-login-brand"
        style={{
          flex: 1,
          background: `linear-gradient(160deg, ${C.primaryDark}, ${C.primary})`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div style={{ position: "relative", color: "#fff", maxWidth: 360, padding: 32 }}>
          <p style={{ fontSize: 13, letterSpacing: 1, textTransform: "uppercase", opacity: 0.75, marginBottom: 14 }}>
            Portal SaaS Profesional
          </p>
          <h2 className="kf-display" style={{ fontSize: 28, fontWeight: 700, lineHeight: 1.3, margin: "0 0 16px" }}>
            Toda tu historia clínica, ordenada y segura.
          </h2>
          <p style={{ fontSize: 14.5, opacity: 0.85, lineHeight: 1.6 }}>
            Pacientes, evoluciones, turnos, facturación e informes en un solo lugar con aislamiento estricto de datos por profesional.
          </p>
        </div>
      </div>

      {modalForgot && (
        <Modal title="Recuperar Contraseña" onClose={() => setModalForgot(false)} width={420}>
          <form onSubmit={handleSendResetEmail}>
            <p style={{ fontSize: 13.5, color: C.slate, marginBottom: 16 }}>
              Ingresá tu correo electrónico registrado y te enviaremos un enlace seguro para restablecer tu contraseña.
            </p>
            <Field label="Email registrado">
              <input
                type="email"
                required
                style={inputStyle}
                value={forgotEmail}
                onChange={(e) => setForgotEmail(e.target.value)}
                placeholder="tu@consultorio.com"
              />
            </Field>
            {forgotError && (
              <div style={{ color: C.coral, fontSize: 13, marginBottom: 12, display: "flex", gap: 6, alignItems: "center" }}>
                <AlertCircle size={14} /> {forgotError}
              </div>
            )}
            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 16 }}>
              <button
                type="button"
                onClick={() => setModalForgot(false)}
                style={{ padding: "9px 16px", borderRadius: 9, border: `1px solid ${C.border}`, background: C.surface, cursor: "pointer", fontSize: 13.5 }}
              >
                Cancelar
              </button>
            <button
  type="submit"
  disabled={forgotLoading}
  style={{
    padding: "9px 16px",
    borderRadius: 9,
    border: "none",
    background: C.primary,
    color: "#fff",
    cursor: forgotLoading ? "wait" : "pointer",
    fontSize: 13.5,
    fontWeight: 600,
  }}
>
  {forgotLoading ? "Enviando..." : "Enviar enlace"}
</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
