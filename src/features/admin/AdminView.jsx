import { useState } from "react";
import {
  BadgeCheck,
  CalendarPlus,
  CircleDollarSign,
  History,
  Lock,
  Megaphone,
  Plus,
  Shield,
  SlidersHorizontal,
  Trash2,
  UserCheck,
  UserX,
  Users,
  X,
} from "lucide-react";
import { C, inputStyle } from "../../theme/tokens";
import { addDays, fmtDate, fmtMoney, TODAY } from "../../utils/formatters";
import { ALL_PATIENT_TABS, CONFIGURABLE_PATIENT_FIELDS } from "../../data/patientConfig";
import { Field, IconBtn, Modal, StatCard } from "../../components/ui";

export function AdminView({
  usuarios,
  onToggleEstadoUsuario,
  onExtend30DaysUsuario,
  onDeleteUsuario,
  auditLogs,
  globalAnnouncement,
  onSaveGlobalAnnouncement,
  obrasSocialesGlobales,
  onAddGlobalOS,
  onRemoveGlobalOS,
  patientConfig,
  onSavePatientConfig,
}) {
  const [tab, setTab] = useState("usuarios");
  const [nuevoAnuncio, setNuevoAnuncio] = useState(globalAnnouncement);
  const [nuevaOS, setNuevaOS] = useState("");
  const [userToDelete, setUserToDelete] = useState(null);

  const [newFieldLabel, setNewFieldLabel] = useState("");
  const [newFieldType, setNewFieldType] = useState("text");
  const [newFieldOptions, setNewFieldOptions] = useState("");

  const kinesiologos = usuarios
    .filter((u) => u.rol !== "superadmin")
    .sort((a, b) => {
      const aPend = !a.suscripcionActiva && a.estadoSuscripcion === "pendiente" ? 0 : 1;
      const bPend = !b.suscripcionActiva && b.estadoSuscripcion === "pendiente" ? 0 : 1;
      return aPend - bPend;
    });
  const pendientes = kinesiologos.filter((u) => !u.suscripcionActiva && u.estadoSuscripcion === "pendiente").length;
  const activas = kinesiologos.filter((u) => u.suscripcionActiva).length;
  const inactivas = kinesiologos.length - activas;
  const ingresosEstimados = kinesiologos
    .filter((u) => u.suscripcionActiva)
    .reduce((sum, u) => sum + (u.montoMensual || 0), 0);

  function toggleTabVisibility(tabName) {
    if (tabName === "Información General") return;
    const exists = patientConfig.visibleTabs.includes(tabName);
    const nextTabs = exists
      ? patientConfig.visibleTabs.filter((t) => t !== tabName)
      : [...patientConfig.visibleTabs, tabName];
    onSavePatientConfig({ ...patientConfig, visibleTabs: nextTabs });
  }

  function toggleFieldVisibility(fieldKey) {
    const isHidden = patientConfig.hiddenFields.includes(fieldKey);
    const nextHidden = isHidden
      ? patientConfig.hiddenFields.filter((k) => k !== fieldKey)
      : [...patientConfig.hiddenFields, fieldKey];
    onSavePatientConfig({ ...patientConfig, hiddenFields: nextHidden });
  }

  function handleAddCustomField(e) {
    e.preventDefault();
    const label = newFieldLabel.trim();
    if (!label) return;
    const id = `cf_${Date.now()}`;
    const options =
      newFieldType === "select"
        ? newFieldOptions
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean)
        : [];
    const nextCustom = [...patientConfig.customFields, { id, label, type: newFieldType, options }];
    onSavePatientConfig({ ...patientConfig, customFields: nextCustom });
    setNewFieldLabel("");
    setNewFieldOptions("");
  }

  function handleRemoveCustomField(fieldId) {
    const nextCustom = patientConfig.customFields.filter((f) => f.id !== fieldId);
    onSavePatientConfig({ ...patientConfig, customFields: nextCustom });
  }

  return (
    <div className="kf-anim">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20, flexWrap: "wrap", gap: 10 }}>
        <div>
          <h1 className="kf-display" style={{ fontSize: 23, fontWeight: 700, color: C.purple, margin: "0 0 4px", display: "flex", alignItems: "center", gap: 8 }}>
            <Shield size={22} color={C.purple} /> Panel de Administración SaaS
          </h1>
          <p style={{ color: C.slate, fontSize: 13.5, margin: 0 }}>
            Control de altas/bajas, configuración global y perfil de pacientes (sin acceso a historias clínicas)
          </p>
        </div>

        <div style={{ display: "flex", gap: 6, background: C.surfaceAlt, padding: 4, borderRadius: 10, flexWrap: "wrap" }}>
          {[
            { id: "usuarios", label: "Profesionales" },
            { id: "perfilPaciente", label: "Perfil de Paciente" },
            { id: "ajustes", label: "Ajustes Globales" },
            { id: "auditoria", label: "Auditoría" },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              style={{
                padding: "6px 14px",
                border: "none",
                borderRadius: 8,
                cursor: "pointer",
                fontSize: 13,
                fontWeight: 600,
                background: tab === t.id ? C.surface : "transparent",
                color: tab === t.id ? C.purple : C.slate,
              }}
            >
              {t.label}
              {t.id === "usuarios" && pendientes > 0 && (
                <span
                  style={{
                    marginLeft: 6,
                    background: C.amberBg,
                    color: C.amber,
                    fontSize: 11,
                    fontWeight: 700,
                    padding: "1px 7px",
                    borderRadius: 99,
                  }}
                >
                  {pendientes} en espera
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      <div
        style={{
          background: C.purpleBg,
          border: `1px solid ${C.border}`,
          borderRadius: 12,
          padding: "10px 14px",
          marginBottom: 18,
          display: "flex",
          alignItems: "center",
          gap: 10,
          color: C.purple,
          fontSize: 12.5,
          fontWeight: 600,
        }}
      >
        <Lock size={15} />
        Privacidad activa: cada profesional nuevo queda bloqueado en espera hasta que lo actives, y no tenés acceso a sus pacientes privados.
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 14, marginBottom: 22 }}>
        <StatCard icon={Users} label="Profesionales Registrados" value={kinesiologos.length} sub={`${activas} activos / ${inactivas} en espera o suspendidos`} tone="primary" />
        <StatCard icon={CircleDollarSign} label="Ingresos Mensuales Est." value={fmtMoney(ingresosEstimados)} sub="Por suscripciones activas" tone="amber" />
        <StatCard icon={BadgeCheck} label="Licencia Admin" value="SuperAdmin" sub="Cambios globales en vivo" tone="blue" />
      </div>

      {tab === "usuarios" && (
        <div className="kf-table-container" style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 14 }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13.5, minWidth: 720 }}>
            <thead>
              <tr style={{ background: C.surfaceAlt, textAlign: "left" }}>
                {["Profesional", "Matrícula", "Email", "Vencimiento", "Estado", "Acciones de Control"].map((h) => (
                  <th key={h} style={{ padding: "11px 16px", fontWeight: 600, color: C.inkSoft, fontSize: 12.5 }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {kinesiologos.map((u) => (
                <tr key={u.id} style={{ borderTop: `1px solid ${C.border}` }}>
                  <td style={{ padding: "11px 16px", fontWeight: 600, color: C.ink }}>{u.nombre}</td>
                  <td style={{ padding: "11px 16px", color: C.inkSoft }}>{u.matricula}</td>
                  <td style={{ padding: "11px 16px", color: C.inkSoft }}>{u.email}</td>
                  <td style={{ padding: "11px 16px", color: C.inkSoft }}>{fmtDate(u.vencimientoPago)}</td>
                  <td style={{ padding: "11px 16px" }}>
                    <span
                      style={{
                        background: u.suscripcionActiva ? C.primaryLight : C.coralBg,
                        color: u.suscripcionActiva ? C.primaryDark : C.coral,
                        padding: "3px 10px",
                        borderRadius: 99,
                        fontSize: 12,
                        fontWeight: 600,
                      }}
                    >
                      {u.suscripcionActiva ? "Activa" : u.estadoSuscripcion === "pendiente" ? "En espera" : "Suspendida"}
                    </span>
                  </td>
                  <td style={{ padding: "11px 16px" }}>
                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                      <button
                        type="button"
                        onClick={() => onToggleEstadoUsuario(u)}
                        style={{
                          padding: "5px 10px",
                          borderRadius: 7,
                          border: "none",
                          background: u.suscripcionActiva ? C.coralBg : C.primaryLight,
                          color: u.suscripcionActiva ? C.coral : C.primaryDark,
                          fontSize: 12,
                          fontWeight: 600,
                          cursor: "pointer",
                          display: "flex",
                          alignItems: "center",
                          gap: 4,
                        }}
                      >
                        {u.suscripcionActiva ? (
                          <>
                            <UserX size={13} /> Quitar acceso
                          </>
                        ) : (
                          <>
                            <UserCheck size={13} /> Activar acceso
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          const base = u.vencimientoPago && u.vencimientoPago !== "-" && u.vencimientoPago > TODAY ? u.vencimientoPago : TODAY;
                          onExtend30DaysUsuario(u, addDays(base, 30));
                        }}
                        style={{
                          padding: "5px 10px",
                          borderRadius: 7,
                          border: `1px solid ${C.border}`,
                          background: C.surface,
                          color: C.blue,
                          fontSize: 12,
                          fontWeight: 600,
                          cursor: "pointer",
                          display: "flex",
                          alignItems: "center",
                          gap: 4,
                        }}
                      >
                        <CalendarPlus size={13} /> +30 días
                      </button>

                      <IconBtn icon={Trash2} label="Eliminar cuenta" onClick={() => setUserToDelete(u)} tone="danger" />
                    </div>
                  </td>
                </tr>
              ))}
              {kinesiologos.length === 0 && (
                <tr>
                  <td colSpan={6} style={{ padding: 24, textAlign: "center", color: C.slate }}>
                    Todavía no hay profesionales registrados.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {tab === "perfilPaciente" && (
        <div className="kf-grid-2col" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
          <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 14, padding: 20 }}>
            <h4 className="kf-display" style={{ margin: "0 0 6px", fontSize: 15, color: C.ink, display: "flex", alignItems: "center", gap: 8 }}>
              <SlidersHorizontal size={16} color={C.purple} /> Secciones y campos visibles
            </h4>
            <p style={{ margin: "0 0 14px", fontSize: 12.5, color: C.slate }}>
              Activá o desactivá pestañas y campos de la ficha clínica para todos los profesionales sin tocar código.
            </p>

            <p style={{ fontSize: 12.5, fontWeight: 700, color: C.inkSoft, margin: "0 0 8px" }}>Pestañas de la ficha del paciente</p>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6, marginBottom: 16 }}>
              {ALL_PATIENT_TABS.map((t) => {
                const checked = patientConfig.visibleTabs.includes(t);
                const locked = t === "Información General";
                return (
                  <label key={t} style={{ fontSize: 12.5, display: "flex", alignItems: "center", gap: 6, cursor: locked ? "default" : "pointer", opacity: locked ? 0.7 : 1 }}>
                    <input type="checkbox" checked={checked} disabled={locked} onChange={() => toggleTabVisibility(t)} />
                    {t}
                  </label>
                );
              })}
            </div>

            <p style={{ fontSize: 12.5, fontWeight: 700, color: C.inkSoft, margin: "0 0 8px" }}>Campos estándar del paciente</p>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
              {CONFIGURABLE_PATIENT_FIELDS.map((f) => {
                const visible = !patientConfig.hiddenFields.includes(f.key);
                return (
                  <label key={f.key} style={{ fontSize: 12.5, display: "flex", alignItems: "center", gap: 6, cursor: "pointer" }}>
                    <input type="checkbox" checked={visible} onChange={() => toggleFieldVisibility(f.key)} />
                    {f.label}
                  </label>
                );
              })}
            </div>
          </div>

          <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 14, padding: 20 }}>
            <h4 className="kf-display" style={{ margin: "0 0 6px", fontSize: 15, color: C.ink }}>
              Campos personalizados del paciente
            </h4>
            <p style={{ margin: "0 0 14px", fontSize: 12.5, color: C.slate }}>
              Agregá campos extra (ej. &quot;Derivado por&quot;, &quot;Actividad física&quot;) y aparecerán automáticamente en el formulario y en la ficha.
            </p>

            <form onSubmit={handleAddCustomField} style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 16 }}>
              <div style={{ display: "grid", gridTemplateColumns: "1.3fr 1fr", gap: 8 }}>
                <input
                  style={inputStyle}
                  value={newFieldLabel}
                  onChange={(e) => setNewFieldLabel(e.target.value)}
                  placeholder="Nombre del campo (ej: Derivado por)"
                />
                <select style={inputStyle} value={newFieldType} onChange={(e) => setNewFieldType(e.target.value)}>
                  <option value="text">Texto corto</option>
                  <option value="textarea">Texto largo</option>
                  <option value="date">Fecha</option>
                  <option value="select">Lista de opciones</option>
                </select>
              </div>
              {newFieldType === "select" && (
                <input
                  style={inputStyle}
                  value={newFieldOptions}
                  onChange={(e) => setNewFieldOptions(e.target.value)}
                  placeholder="Opciones separadas por coma (ej: Traumatología, Clínica, Particular)"
                />
              )}
              <button
                type="submit"
                style={{
                  alignSelf: "flex-start",
                  padding: "8px 14px",
                  borderRadius: 8,
                  border: "none",
                  background: C.purple,
                  color: "#fff",
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                }}
              >
                <Plus size={15} /> Agregar campo al perfil
              </button>
            </form>

            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {patientConfig.customFields.length === 0 && (
                <p style={{ fontSize: 12.5, color: C.slate, margin: 0 }}>No hay campos personalizados agregados todavía.</p>
              )}
              {patientConfig.customFields.map((cf) => (
                <div
                  key={cf.id}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "8px 12px",
                    borderRadius: 9,
                    background: C.surfaceAlt,
                    fontSize: 13,
                  }}
                >
                  <div>
                    <b>{cf.label}</b> <span style={{ color: C.slate, fontSize: 12 }}>({cf.type})</span>
                  </div>
                  <IconBtn icon={Trash2} label="Quitar campo" onClick={() => handleRemoveCustomField(cf.id)} tone="danger" />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === "auditoria" && (
        <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 14, padding: 20 }}>
          <h4 className="kf-display" style={{ margin: "0 0 12px", fontSize: 15, color: C.ink, display: "flex", alignItems: "center", gap: 8 }}>
            <History size={16} /> Historial de Auditoría Administrativa
          </h4>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {auditLogs.map((log, idx) => (
              <div
                key={log.id || idx}
                style={{
                  padding: "10px 12px",
                  background: C.surfaceAlt,
                  borderRadius: 8,
                  fontSize: 13,
                  color: C.inkSoft,
                  display: "flex",
                  justifyContent: "space-between",
                  gap: 12,
                  flexWrap: "wrap",
                }}
              >
                <span>{log.mensaje}</span>
                <span style={{ fontSize: 11.5, color: C.slate }}>{log.fecha}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "ajustes" && (
        <div className="kf-grid-2col" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
          <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 14, padding: 20 }}>
            <h4 className="kf-display" style={{ margin: "0 0 12px", fontSize: 15, color: C.ink, display: "flex", alignItems: "center", gap: 8 }}>
              <Megaphone size={16} color={C.primary} /> Anuncio Masivo a Todos los Profesionales
            </h4>
            <Field label="Mensaje del Anuncio Global (dejalo vacío para ocultarlo)">
              <textarea
                style={{ ...inputStyle, minHeight: 70 }}
                value={nuevoAnuncio}
                onChange={(e) => setNuevoAnuncio(e.target.value)}
                placeholder="Ej: Mantenimiento programado el día sábado a las 23:00hs."
              />
            </Field>
            <button
              type="button"
              onClick={() => onSaveGlobalAnnouncement(nuevoAnuncio)}
              style={{ padding: "8px 14px", borderRadius: 8, border: "none", background: C.primary, color: "#fff", cursor: "pointer", fontSize: 13, fontWeight: 600 }}
            >
              Publicar Anuncio Global
            </button>
          </div>

          <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 14, padding: 20 }}>
            <h4 className="kf-display" style={{ margin: "0 0 6px", fontSize: 15, color: C.ink }}>
              Obras Sociales Base (Globales)
            </h4>
            <p style={{ margin: "0 0 12px", fontSize: 12.5, color: C.slate }}>
              Estas obras sociales aparecen por defecto para todos los profesionales. Cada médico puede además agregar las suyas propias.
            </p>
            <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
              <input
                style={inputStyle}
                value={nuevaOS}
                onChange={(e) => setNuevaOS(e.target.value)}
                placeholder="Ej: Prevención Salud"
              />
              <button
                type="button"
                onClick={() => {
                  if (!nuevaOS.trim()) return;
                  onAddGlobalOS(nuevaOS.trim());
                  setNuevaOS("");
                }}
                style={{
                  padding: "0 14px",
                  borderRadius: 8,
                  border: "none",
                  background: C.primary,
                  color: "#fff",
                  cursor: "pointer",
                  fontSize: 13,
                  fontWeight: 600,
                  whiteSpace: "nowrap",
                  display: "flex",
                  alignItems: "center",
                  gap: 4,
                }}
              >
                <Plus size={15} /> Agregar
              </button>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {obrasSocialesGlobales.map((os) => (
                <span
                  key={os}
                  style={{
                    background: C.surfaceAlt,
                    padding: "4px 10px",
                    borderRadius: 6,
                    fontSize: 12,
                    color: C.inkSoft,
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                  }}
                >
                  {os}
                  <button
                    type="button"
                    onClick={() => onRemoveGlobalOS(os)}
                    title={`Quitar ${os}`}
                    style={{ border: "none", background: "none", padding: 0, cursor: "pointer", color: C.slate, display: "flex" }}
                  >
                    <X size={12} />
                  </button>
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {userToDelete && (
        <Modal title="Eliminar cuenta profesional" onClose={() => setUserToDelete(null)} width={420}>
          <p style={{ fontSize: 14, color: C.inkSoft, marginBottom: 20 }}>
            ¿Confirmás que querés eliminar la cuenta de <b>{userToDelete.nombre}</b> ({userToDelete.email})?
          </p>
          <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
            <button
              type="button"
              onClick={() => setUserToDelete(null)}
              style={{ padding: "9px 16px", borderRadius: 9, border: `1px solid ${C.border}`, background: C.surface, cursor: "pointer", fontSize: 13.5 }}
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={() => {
                onDeleteUsuario(userToDelete);
                setUserToDelete(null);
              }}
              style={{ padding: "9px 16px", borderRadius: 9, border: "none", background: C.coral, color: "#fff", cursor: "pointer", fontSize: 13.5, fontWeight: 600 }}
            >
              Eliminar
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
