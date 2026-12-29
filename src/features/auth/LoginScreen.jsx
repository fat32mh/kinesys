import { useState } from "react";
import { Activity, AlertCircle, CheckCircle2, CreditCard, Mail, Shield } from "lucide-react";
import { C, inputStyle } from "../../theme/tokens";
import { Field, Modal } from "../../components/ui";

const SUPPORT_EMAIL =
  (import.meta.env.VITE_SUPPORT_EMAIL || "").trim() || "hernandez0mariana0@gmail.com";
const MERCADOPAGO_URL = (import.meta.env.VITE_MERCADOPAGO_URL || "").trim();

export function LoginScreen({
  isSupabaseConfigured,
  initialMode = "login",
  onLogin,
  onRegister,
  onResetPassword,
  onEnterDemoProfesional,
  onEnterDemoAdmin,
  onBackToLanding,
}) {
  const [modo, setModo] = useState(initialMode);
  const [email, setEmail] = useState(isSupabaseConfigured ? "" : "pduarte@kinesys.app");
  const [pass, setPass] = useState(isSupabaseConfigured ? "" : "123456");
  const [nombre, setNombre] = useState("");
  const [especialidad, setEspecialidad] = useState("Kinesiólogo/a");
  const [matricula, setMatricula] = useState("");
  const [err, setErr] = useState("");
  const [infoMsg, setInfoMsg] = useState("");
  const [registeredInfo, setRegisteredInfo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [modalForgot, setModalForgot] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotError, setForgotError] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [legalModal, setLegalModal] = useState(null); // 'terms' | 'privacy' | null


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
        if (!acceptedTerms) {
          setErr("Debés aceptar los Términos y Condiciones y la Política de Privacidad para registrarte.");
          return;
        }
        const res = await onRegister({
          email: email.trim(),
          pass,
          nombre: nombre.trim(),
          especialidad: especialidad.trim() || "Kinesiólogo/a",
          matricula: matricula.trim() || "En trámite",
          acceptedTermsAt: new Date().toISOString(),
        });
        if (res?.needsEmailConfirmation) {
          setRegisteredInfo({ nombre: nombre.trim(), email: email.trim() });
          setInfoMsg("");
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
          {onBackToLanding && (
            <button
              type="button"
              onClick={onBackToLanding}
              style={{
                border: "none",
                background: "none",
                padding: 0,
                marginBottom: 14,
                color: C.slate,
                fontSize: 13,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              ← Volver al inicio
            </button>
          )}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ width: 38, height: 38, borderRadius: 10, background: C.primary, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Activity size={20} color="#fff" />
              </div>
              <span className="kf-display" style={{ fontSize: 20, fontWeight: 700, color: C.ink }}>
                Kinesys
              </span>
            </div>
            {!isSupabaseConfigured && (
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 600,
                  padding: "3px 9px",
                  borderRadius: 99,
                  background: C.amberBg,
                  color: C.amber,
                }}
              >
                Modo Demo Local
              </span>
            )}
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

          {registeredInfo && (
            <div
              className="kf-anim"
              style={{
                background: C.surface,
                border: `1.5px solid ${C.primary}`,
                borderRadius: 14,
                padding: 16,
                marginBottom: 18,
                boxShadow: "0 10px 26px rgba(15, 107, 92, 0.10)",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 8, color: C.primaryDark, fontWeight: 700, fontSize: 14.5, marginBottom: 6 }}>
                <CheckCircle2 size={18} color={C.primary} />
                ¡Cuenta creada con éxito!
              </div>
              <p style={{ margin: "0 0 10px", fontSize: 13, color: C.inkSoft, lineHeight: 1.55 }}>
                Te enviamos un correo a <b>{registeredInfo.email}</b> para confirmar tu dirección.
              </p>
              <p style={{ margin: "0 0 12px", fontSize: 13, color: C.inkSoft, lineHeight: 1.55 }}>
                Si no tenés dudas y ya querés comenzar a usar <b>Kinesys</b>, podés abonar tu suscripción directamente y en <b>menos de 24 horas</b> tendrás tu cuenta habilitada. Si preferís hacernos una consulta previa, escribinos por email.
              </p>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {MERCADOPAGO_URL && (
                  <a
                    href={MERCADOPAGO_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 7,
                      padding: "10px 14px",
                      borderRadius: 9,
                      background: C.primary,
                      color: "#fff",
                      fontWeight: 600,
                      fontSize: 13.5,
                      textDecoration: "none",
                    }}
                  >
                    <CreditCard size={15} /> Abonar suscripción con Mercado Pago
                  </a>
                )}
                <a
                  href={`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(
                    `Consulta sobre activación de cuenta - ${registeredInfo.nombre}`
                  )}`}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 7,
                    padding: "9px 14px",
                    borderRadius: 9,
                    border: `1px solid ${C.border}`,
                    background: C.surfaceAlt,
                    color: C.ink,
                    fontWeight: 600,
                    fontSize: 12.5,
                    textDecoration: "none",
                  }}
                >
                  <Mail size={14} color={C.primary} /> Consultar a {SUPPORT_EMAIL}
                </a>
              </div>
            </div>
          )}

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

            {modo === "register" && (
              <div
                style={{
                  background: C.surfaceAlt,
                  border: `1px solid ${C.border}`,
                  borderRadius: 10,
                  padding: "10px 12px",
                  marginBottom: 14,
                }}
              >
                <label style={{ display: "flex", alignItems: "flex-start", gap: 9, cursor: "pointer", fontSize: 12.5, color: C.inkSoft, lineHeight: 1.45 }}>
                  <input
                    type="checkbox"
                    checked={acceptedTerms}
                    onChange={(e) => setAcceptedTerms(e.target.checked)}
                    style={{ marginTop: 2, accentColor: C.primary, cursor: "pointer" }}
                  />
                  <span>
                    Acepto los{" "}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        setLegalModal("terms");
                      }}
                      style={{ border: "none", background: "none", padding: 0, color: C.primary, fontWeight: 700, cursor: "pointer", textDecoration: "underline", fontSize: 12.5 }}
                    >
                      Términos y Condiciones
                    </button>{" "}
                    y la{" "}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        setLegalModal("privacy");
                      }}
                      style={{ border: "none", background: "none", padding: 0, color: C.primary, fontWeight: 700, cursor: "pointer", textDecoration: "underline", fontSize: 12.5 }}
                    >
                      Política de Privacidad
                    </button>{" "}
                    sobre el resguardo confidencial de datos de salud.
                  </span>
                </label>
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
            <p style={{ margin: "10px 0 0", fontSize: 12.5, color: C.slate }}>
              ¿Consultas o querés solicitar acceso?{" "}
              <a
                href="mailto:hernandez0mariana0@gmail.com?subject=Consulta%20sobre%20Kinesys"
                style={{ color: C.primary, fontWeight: 600, textDecoration: "none" }}
              >
                Escribinos por email
              </a>
            </p>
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

      {legalModal && (
        <Modal
          title={legalModal === "terms" ? "Términos y Condiciones de Uso — Kinesys" : "Política de Privacidad y Datos de Salud — Kinesys"}
          onClose={() => setLegalModal(null)}
          width={560}
        >
          <div style={{ fontSize: 13.5, color: C.inkSoft, lineHeight: 1.65, display: "flex", flexDirection: "column", gap: 10 }}>
            {legalModal === "terms" ? (
              <>
                <p style={{ margin: 0 }}>
                  <b>1. Objeto del servicio:</b> Kinesys es una plataforma digital de gestión clínica y administrativa destinada exclusivamente a profesionales habilitados de la salud (kinesiólogos, fisioterapeutas y áreas afines).
                </p>
                <p style={{ margin: 0 }}>
                  <b>2. Responsabilidad profesional:</b> Cada profesional es titular y responsable legal de los datos clínicos, evoluciones, diagnósticos, órdenes médicas y documentación que cargue sobre sus pacientes, así como de contar con el consentimiento correspondiente.
                </p>
                <p style={{ margin: 0 }}>
                  <b>3. Activación y suscripción:</b> Las cuentas nuevas permanecen en espera hasta su activación por la administración. La falta de pago o solicitud de baja podrá suspender temporalmente el acceso sin eliminar los registros de inmediato.
                </p>
                <p style={{ margin: 0 }}>
                  <b>4. Uso seguro:</b> El profesional se compromete a mantener la confidencialidad de sus credenciales de acceso y a no compartir su cuenta con terceros no autorizados.
                </p>
              </>
            ) : (
              <>
                <p style={{ margin: 0 }}>
                  <b>1. Aislamiento estricto de historias clínicas:</b> Todos los registros de pacientes (datos personales, evoluciones, turnos, facturación, mapas de dolor y archivos) están aislados por profesional mediante políticas de seguridad a nivel de fila (RLS). Ningún otro profesional ni la administración de Kinesys accede a los datos clínicos privados de tus pacientes.
                </p>
                <p style={{ margin: 0 }}>
                  <b>2. Marco legal (Ley 25.326 — Argentina):</b> Los datos sensibles de salud se almacenan con cifrado en tránsito (HTTPS/TLS) y en reposo, exclusivamente para brindar el servicio contratado por el profesional.
                </p>
                <p style={{ margin: 0 }}>
                  <b>3. Datos administrativos:</b> La administración únicamente gestiona datos de la cuenta del profesional (nombre, email, matrícula y estado de suscripción) para soporte y control de acceso.
                </p>
                <p style={{ margin: 0 }}>
                  <b>4. Derechos del titular:</b> El profesional puede exportar, rectificar o solicitar la eliminación de su cuenta y registros en cualquier momento.
                </p>
              </>
            )}
          </div>
          <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 18 }}>
            <button
              type="button"
              onClick={() => setLegalModal(null)}
              style={{ padding: "8px 14px", borderRadius: 9, border: `1px solid ${C.border}`, background: C.surface, cursor: "pointer", fontSize: 13 }}
            >
              Cerrar
            </button>
            <button
              type="button"
              onClick={() => {
                setAcceptedTerms(true);
                setLegalModal(null);
              }}
              style={{ padding: "8px 16px", borderRadius: 9, border: "none", background: C.primary, color: "#fff", cursor: "pointer", fontSize: 13, fontWeight: 600 }}
            >
              Aceptar y continuar
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
