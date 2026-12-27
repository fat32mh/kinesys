import { useState } from "react";
import { PlusCircle, Trash2 } from "lucide-react";
import { C, inputStyle } from "../../theme/tokens";
import { DEFAULT_PATIENT_CONFIG } from "../../data/patientConfig";
import { Field, Modal } from "../../components/ui";

export function PatientFormModal({
  initial,
  obrasSociales,
  onAddObraSocialPropia,
  patientConfig = DEFAULT_PATIENT_CONFIG,
  onClose,
  onSave,
}) {
  const [f, setF] = useState(
    initial || {
      nombre: "",
      apellido: "",
      dni: "",
      fechaNacimiento: "",
      telefono: "",
      domicilio: "",
      diagnostico: "",
      medicoDerivante: "",
      obraSocial: obrasSociales[0] || "Particular",
      numeroAfiliado: "",
      sesionesAutorizadas: 10,
      sesionesRealizadas: 0,
      numeroAutorizacion: "",
      vencimientoOrden: "",
      estado: "Activo",
      contactoEmergencia: "",
      antecedentes: "",
      antecedentesExtra: [],
      actividadFisica: "",
      medicaciones: "",
      observaciones: "",
      customData: {},
    }
  );

  const [creandoOS, setCreandoOS] = useState(false);
  const [nuevaOSNombre, setNuevaOSNombre] = useState("");
  const [error, setError] = useState("");

  const hidden = new Set(patientConfig.hiddenFields || []);
  const customFields = patientConfig.customFields || [];

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const setCustom = (id) => (e) =>
    setF({ ...f, customData: { ...(f.customData || {}), [id]: e.target.value } });

  function handleAddAntecedente() {
    setF((prev) => ({
      ...prev,
      antecedentesExtra: [
        ...(prev.antecedentesExtra || []),
        { id: `ant_${Date.now()}`, tipo: "Traumatológico", detalle: "" },
      ],
    }));
  }

  function handleUpdateAntecedente(id, patch) {
    setF((prev) => ({
      ...prev,
      antecedentesExtra: (prev.antecedentesExtra || []).map((a) =>
        a.id === id ? { ...a, ...patch } : a
      ),
    }));
  }

  function handleRemoveAntecedente(id) {
    setF((prev) => ({
      ...prev,
      antecedentesExtra: (prev.antecedentesExtra || []).filter((a) => a.id !== id),
    }));
  }

  function handleAgregarObraSocial() {
    const osClean = nuevaOSNombre.trim();
    if (!osClean) return;
    onAddObraSocialPropia(osClean);
    setF({ ...f, obraSocial: osClean });
    setCreandoOS(false);
    setNuevaOSNombre("");
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!f.nombre.trim() || !f.apellido.trim()) {
      setError("Nombre y apellido son obligatorios.");
      return;
    }
    const cleanedAntecedentesExtra = (f.antecedentesExtra || [])
      .map((a) => ({ ...a, tipo: (a.tipo || "").trim(), detalle: (a.detalle || "").trim() }))
      .filter((a) => a.tipo || a.detalle);

    onSave({
      ...f,
      antecedentesExtra: cleanedAntecedentesExtra,
      sesionesAutorizadas: Math.max(0, Number(f.sesionesAutorizadas || 0)),
      sesionesRealizadas: Math.max(0, Number(f.sesionesRealizadas || 0)),
    });
  }

  return (
    <Modal title={initial ? "Editar paciente" : "Nuevo paciente"} onClose={onClose} width={640}>
      <form onSubmit={handleSubmit}>
        <div className="kf-modal-form-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 16px" }}>
          <Field label="Nombre *">
            <input style={inputStyle} value={f.nombre} onChange={set("nombre")} />
          </Field>
          <Field label="Apellido *">
            <input style={inputStyle} value={f.apellido} onChange={set("apellido")} />
          </Field>
          {!hidden.has("dni") && (
            <Field label="DNI">
              <input style={inputStyle} value={f.dni} onChange={set("dni")} />
            </Field>
          )}
          {!hidden.has("fechaNacimiento") && (
            <Field label="Fecha de nacimiento">
              <input type="date" style={inputStyle} value={f.fechaNacimiento} onChange={set("fechaNacimiento")} />
            </Field>
          )}
          {!hidden.has("telefono") && (
            <Field label="Teléfono">
              <input style={inputStyle} value={f.telefono} onChange={set("telefono")} />
            </Field>
          )}
          {!hidden.has("domicilio") && (
            <Field label="Domicilio">
              <input style={inputStyle} value={f.domicilio} onChange={set("domicilio")} />
            </Field>
          )}

          <div style={{ gridColumn: "1 / -1", marginBottom: 14 }}>
            <span style={{ display: "block", fontSize: 12.5, fontWeight: 600, color: C.inkSoft, marginBottom: 6 }}>
              Obra social
            </span>
            {!creandoOS ? (
              <div style={{ display: "flex", gap: 8 }}>
                <select style={{ ...inputStyle, flex: 1 }} value={f.obraSocial} onChange={set("obraSocial")}>
                  {obrasSociales.map((o) => (
                    <option key={o} value={o}>
                      {o}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => setCreandoOS(true)}
                  style={{
                    padding: "0 12px",
                    borderRadius: 8,
                    border: `1px solid ${C.border}`,
                    background: C.surfaceAlt,
                    color: C.primary,
                    fontSize: 12.5,
                    fontWeight: 600,
                    cursor: "pointer",
                    whiteSpace: "nowrap",
                    display: "flex",
                    alignItems: "center",
                    gap: 4,
                  }}
                >
                  <PlusCircle size={14} /> Nueva O.S.
                </button>
              </div>
            ) : (
              <div style={{ display: "flex", gap: 8 }}>
                <input
                  style={inputStyle}
                  value={nuevaOSNombre}
                  onChange={(e) => setNuevaOSNombre(e.target.value)}
                  placeholder="Nombre de tu Obra Social (solo para tu cuenta)"
                />
                <button
                  type="button"
                  onClick={handleAgregarObraSocial}
                  style={{
                    padding: "0 12px",
                    borderRadius: 8,
                    border: "none",
                    background: C.primary,
                    color: "#fff",
                    fontSize: 12.5,
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  Guardar
                </button>
                <button
                  type="button"
                  onClick={() => setCreandoOS(false)}
                  style={{
                    padding: "0 12px",
                    borderRadius: 8,
                    border: `1px solid ${C.border}`,
                    background: C.surface,
                    color: C.slate,
                    fontSize: 12.5,
                    cursor: "pointer",
                  }}
                >
                  Cancelar
                </button>
              </div>
            )}
          </div>

          {!hidden.has("numeroAfiliado") && (
            <Field label="N° de afiliado">
              <input style={inputStyle} value={f.numeroAfiliado} onChange={set("numeroAfiliado")} />
            </Field>
          )}
          <Field label="Sesiones autorizadas (orden)">
            <input
              type="number"
              min="0"
              style={inputStyle}
              value={f.sesionesAutorizadas ?? 0}
              onChange={set("sesionesAutorizadas")}
              placeholder="Ej: 10"
            />
          </Field>
          <Field label="Sesiones realizadas">
            <input
              type="number"
              min="0"
              style={inputStyle}
              value={f.sesionesRealizadas ?? 0}
              onChange={set("sesionesRealizadas")}
            />
          </Field>
          <Field label="N° de autorización / orden">
            <input
              style={inputStyle}
              value={f.numeroAutorizacion || ""}
              onChange={set("numeroAutorizacion")}
              placeholder="Opcional"
            />
          </Field>
          <Field label="Vencimiento de orden">
            <input
              type="date"
              style={inputStyle}
              value={f.vencimientoOrden || ""}
              onChange={set("vencimientoOrden")}
            />
          </Field>
          {!hidden.has("diagnostico") && (
            <Field label="Diagnóstico">
              <input style={inputStyle} value={f.diagnostico} onChange={set("diagnostico")} />
            </Field>
          )}
          {!hidden.has("medicoDerivante") && (
            <Field label="Médico derivante">
              <input
                style={inputStyle}
                value={f.medicoDerivante || ""}
                onChange={set("medicoDerivante")}
                placeholder="Ej: Dr. Martín López (Traumatólogo)"
              />
            </Field>
          )}
          <Field label="Estado">
            <select style={inputStyle} value={f.estado} onChange={set("estado")}>
              <option>Activo</option>
              <option>Alta</option>
              <option>Suspendido</option>
            </select>
          </Field>
          {!hidden.has("medicaciones") && (
            <Field label="Medicaciones">
              <input style={inputStyle} value={f.medicaciones || ""} onChange={set("medicaciones")} />
            </Field>
          )}

          <div style={{ gridColumn: "1 / -1" }}>
            {!hidden.has("contactoEmergencia") && (
              <Field label="Contacto de emergencia">
                <input style={inputStyle} value={f.contactoEmergencia} onChange={set("contactoEmergencia")} />
              </Field>
            )}
            {!hidden.has("antecedentes") && (
              <div style={{ marginBottom: 14 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6, gap: 8 }}>
                  <span style={{ fontSize: 12.5, fontWeight: 600, color: C.inkSoft }}>Antecedentes</span>
                  <button
                    type="button"
                    onClick={handleAddAntecedente}
                    style={{
                      padding: "4px 10px",
                      borderRadius: 8,
                      border: `1px solid ${C.border}`,
                      background: C.surfaceAlt,
                      color: C.primary,
                      fontSize: 12,
                      fontWeight: 600,
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      gap: 4,
                    }}
                  >
                    <PlusCircle size={13} /> Agregar antecedente
                  </button>
                </div>
                <textarea
                  style={{ ...inputStyle, minHeight: 54 }}
                  value={f.antecedentes}
                  onChange={set("antecedentes")}
                  placeholder="Antecedentes generales..."
                />

                <datalist id="tipos-antecedente">
                  <option value="Traumatológico" />
                  <option value="Quirúrgico" />
                  <option value="Patológico / Clínico" />
                  <option value="Alergias" />
                  <option value="Familiar" />
                  <option value="Deportivo" />
                </datalist>

                {(f.antecedentesExtra || []).length > 0 && (
                  <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 10 }}>
                    {(f.antecedentesExtra || []).map((ant) => (
                      <div
                        key={ant.id}
                        style={{
                          background: C.surfaceAlt,
                          border: `1px solid ${C.border}`,
                          borderRadius: 10,
                          padding: 10,
                          display: "flex",
                          flexDirection: "column",
                          gap: 8,
                        }}
                      >
                        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                          <input
                            list="tipos-antecedente"
                            style={{ ...inputStyle, flex: 1, padding: "7px 10px", fontSize: 13 }}
                            value={ant.tipo}
                            onChange={(e) => handleUpdateAntecedente(ant.id, { tipo: e.target.value })}
                            placeholder="Tipo (ej: Traumatológico, Quirúrgico...)"
                          />
                          <button
                            type="button"
                            title="Quitar antecedente"
                            onClick={() => handleRemoveAntecedente(ant.id)}
                            style={{
                              border: `1px solid ${C.border}`,
                              background: C.surface,
                              color: C.coral,
                              borderRadius: 8,
                              width: 32,
                              height: 32,
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              cursor: "pointer",
                              flexShrink: 0,
                            }}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                        <textarea
                          style={{ ...inputStyle, minHeight: 44, padding: "7px 10px", fontSize: 13 }}
                          value={ant.detalle}
                          onChange={(e) => handleUpdateAntecedente(ant.id, { detalle: e.target.value })}
                          placeholder="Detalle del antecedente..."
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
            {!hidden.has("actividadFisica") && (
              <Field label="Actividad física">
                <textarea
                  style={{ ...inputStyle, minHeight: 50 }}
                  value={f.actividadFisica || ""}
                  onChange={set("actividadFisica")}
                  placeholder="Ej: Natación 2 veces/semana, caminatas diarias, gimnasio, sedentario..."
                />
              </Field>
            )}
            {!hidden.has("observaciones") && (
              <Field label="Observaciones">
                <textarea style={{ ...inputStyle, minHeight: 50 }} value={f.observaciones || ""} onChange={set("observaciones")} />
              </Field>
            )}
          </div>

          {customFields.map((cf) => {
            const val = (f.customData || {})[cf.id] || "";
            return (
              <div key={cf.id} style={{ gridColumn: cf.type === "textarea" ? "1 / -1" : "auto" }}>
                <Field label={cf.label}>
                  {cf.type === "textarea" ? (
                    <textarea style={{ ...inputStyle, minHeight: 52 }} value={val} onChange={setCustom(cf.id)} />
                  ) : cf.type === "select" ? (
                    <select style={inputStyle} value={val} onChange={setCustom(cf.id)}>
                      <option value="">Seleccionar...</option>
                      {(cf.options || []).map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input type={cf.type === "date" ? "date" : "text"} style={inputStyle} value={val} onChange={setCustom(cf.id)} />
                  )}
                </Field>
              </div>
            );
          })}
        </div>
        {error && <p style={{ color: C.coral, fontSize: 13, margin: "0 0 10px" }}>{error}</p>}
        <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 8 }}>
          <button
            type="button"
            onClick={onClose}
            style={{ padding: "9px 16px", borderRadius: 9, border: `1px solid ${C.border}`, background: C.surface, cursor: "pointer", fontSize: 13.5 }}
          >
            Cancelar
          </button>
          <button
            type="submit"
            style={{ padding: "9px 16px", borderRadius: 9, border: "none", background: C.primary, color: "#fff", cursor: "pointer", fontSize: 13.5, fontWeight: 600 }}
          >
            Guardar
          </button>
        </div>
      </form>
    </Modal>
  );
}
