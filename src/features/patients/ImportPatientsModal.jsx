import { useState } from "react";
import * as XLSX from "xlsx";
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  PlusCircle,
  RotateCcw,
  SkipForward,
  Trash2,
  Upload,
} from "lucide-react";
import { C, inputStyle } from "../../theme/tokens";
import { DEFAULT_PATIENT_CONFIG } from "../../data/patientConfig";
import { Field, Modal } from "../../components/ui";

function normalizarTexto(str) {
  return String(str || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

// Convierte fechas de Excel (número serial, DD/MM/YYYY o YYYY-MM-DD) a formato ISO YYYY-MM-DD
function parseExcelDate(val) {
  if (val === null || val === undefined || val === "") return "";
  if (typeof val === "number" && val > 10000) {
    const parsed = XLSX.SSF.parse_date_code(val);
    if (parsed && parsed.y && parsed.m && parsed.d) {
      const m = String(parsed.m).padStart(2, "0");
      const d = String(parsed.d).padStart(2, "0");
      return `${parsed.y}-${m}-${d}`;
    }
  }
  const str = String(val).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(str)) return str;
  const dmY = str.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
  if (dmY) {
    const d = dmY[1].padStart(2, "0");
    const m = dmY[2].padStart(2, "0");
    return `${dmY[3]}-${m}-${d}`;
  }
  return "";
}

const COLUMN_ALIASES = {
  nombre: ["nombre", "nombres", "first name", "primer nombre", "paciente"],
  apellido: ["apellido", "apellidos", "last name"],
  dni: ["dni", "documento", "nro documento", "cuil", "cuit"],
  fechaNacimiento: ["fecha nacimiento", "nacimiento", "fecha de nacimiento", "dob", "f nac"],
  telefono: ["telefono", "tel", "celular", "cel", "whatsapp", "contacto"],
  domicilio: ["domicilio", "direccion", "calle", "localidad"],
  obraSocial: ["obra social", "os", "prepaga", "cobertura", "mutual"],
  numeroAfiliado: ["afiliado", "nro afiliado", "numero afiliado", "n afiliado", "plan"],
  sesionesAutorizadas: ["sesiones autorizadas", "autorizadas", "orden sesiones", "tope sesiones"],
  sesionesRealizadas: ["sesiones realizadas", "realizadas", "sesiones hechas"],
  numeroAutorizacion: ["autorizacion", "nro autorizacion", "numero autorizacion", "nro orden"],
  vencimientoOrden: ["vencimiento orden", "vence orden", "vencimiento"],
  diagnostico: ["diagnostico", "motivo", "motivo consulta", "patologia"],
  medicoDerivante: ["medico derivante", "derivante", "medico", "dr", "derivado por"],
  estado: ["estado", "situacion"],
  medicaciones: ["medicacion", "medicaciones", "medicamentos", "remedios"],
  contactoEmergencia: ["emergencia", "contacto emergencia", "familiar"],
  antecedentes: ["antecedentes", "historia", "patologias previas"],
  actividadFisica: ["actividad fisica", "deporte", "ejercicio", "actividad"],
  observaciones: ["observaciones", "notas", "comentarios"],
};

const EXTRA_ANTECEDENTE_PATTERNS = [
  { match: "traumatolog", tipo: "Traumatológico" },
  { match: "quirurg", tipo: "Quirúrgico" },
  { match: "cirug", tipo: "Quirúrgico" },
  { match: "patolog", tipo: "Patológico / Clínico" },
  { match: "alergi", tipo: "Alergias" },
  { match: "familiar", tipo: "Familiar" },
  { match: "deportiv", tipo: "Deportivo" },
];

function detectarAntecedenteExtra(headerExcel) {
  const norm = normalizarTexto(headerExcel);
  if (!norm) return null;
  for (const p of EXTRA_ANTECEDENTE_PATTERNS) {
    if (norm.includes(p.match)) return p.tipo;
  }
  if (norm.startsWith("antecedente ") || norm.startsWith("antecedentes ")) {
    const suf = headerExcel.trim().replace(/^antecedentes?\s+/i, "").trim();
    if (suf) return suf.charAt(0).toUpperCase() + suf.slice(1);
  }
  return null;
}

function detectarCampo(headerExcel) {
  const norm = normalizarTexto(headerExcel);
  if (!norm) return null;
  for (const [campoApp, aliases] of Object.entries(COLUMN_ALIASES)) {
    if (aliases.some((a) => norm === a || norm.includes(a))) {
      return campoApp;
    }
  }
  return null;
}

export function ImportPatientsModal({
  obrasSociales = ["Particular"],
  patientConfig = DEFAULT_PATIENT_CONFIG,
  onClose,
  onConfirmImport,
}) {
  const [rows, setRows] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [ignoredCols, setIgnoredCols] = useState([]);
  const [fileName, setFileName] = useState("");
  const [error, setError] = useState("");
  const [importing, setImporting] = useState(false);

  const hidden = new Set(patientConfig.hiddenFields || []);
  const customFields = patientConfig.customFields || [];

  function handleFileUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    setFileName(file.name);

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const data = new Uint8Array(evt.target.result);
        const workbook = XLSX.read(data, { type: "array" });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const jsonRows = XLSX.utils.sheet_to_json(worksheet, { defval: "" });

        if (!jsonRows.length) {
          setError("El archivo está vacío o no tiene filas con datos.");
          setRows([]);
          return;
        }

        const headers = Object.keys(jsonRows[0]);
        const mapping = {};
        const extraAntMapping = {};
        const ignoradas = [];

        headers.forEach((h) => {
          const extraTipo = detectarAntecedenteExtra(h);
          if (extraTipo) {
            extraAntMapping[h] = extraTipo;
            return;
          }
          const campo = detectarCampo(h);
          if (campo && !Object.values(mapping).includes(campo)) {
            mapping[h] = campo;
          } else {
            ignoradas.push(h);
          }
        });

        setIgnoredCols(ignoradas);

        const mappedRows = jsonRows.map((raw, idx) => {
          const paciente = {
            _tempId: `imp_${idx}_${Date.now()}`,
            _omitted: false,
            nombre: "",
            apellido: "",
            dni: "",
            fechaNacimiento: "",
            telefono: "",
            domicilio: "",
            obraSocial: obrasSociales[0] || "Particular",
            numeroAfiliado: "",
            sesionesAutorizadas: 0,
            sesionesRealizadas: 0,
            numeroAutorizacion: "",
            vencimientoOrden: "",
            diagnostico: "",
            medicoDerivante: "",
            estado: "Activo",
            medicaciones: "",
            contactoEmergencia: "",
            antecedentes: "",
            antecedentesExtra: [],
            actividadFisica: "",
            observaciones: "",
            customData: {},
          };

          Object.entries(mapping).forEach(([excelCol, appField]) => {
            const rawVal = raw[excelCol];
            if (rawVal === "" || rawVal === null || rawVal === undefined) return;

            if (appField === "fechaNacimiento" || appField === "vencimientoOrden") {
              paciente[appField] = parseExcelDate(rawVal);
            } else if (appField === "sesionesAutorizadas" || appField === "sesionesRealizadas") {
              const num = Number(rawVal);
              paciente[appField] = Number.isNaN(num) ? 0 : Math.max(0, Math.round(num));
            } else if (appField === "estado") {
              const normEst = normalizarTexto(rawVal);
              if (normEst.includes("alta")) paciente.estado = "Alta";
              else if (normEst.includes("susp")) paciente.estado = "Suspendido";
              else paciente.estado = "Activo";
            } else {
              paciente[appField] = String(rawVal).trim();
            }
          });

          Object.entries(extraAntMapping).forEach(([excelCol, tipo], extraIdx) => {
            const val = String(raw[excelCol] ?? "").trim();
            if (val) {
              paciente.antecedentesExtra.push({
                id: `ant_imp_${idx}_${extraIdx}_${Date.now()}`,
                tipo,
                detalle: val,
              });
            }
          });

          // Si solo vino "Nombre" con nombre y apellido juntos (ej: "Juan Perez")
          if (paciente.nombre && !paciente.apellido && paciente.nombre.includes(" ")) {
            const partes = paciente.nombre.split(/\s+/);
            paciente.nombre = partes[0];
            paciente.apellido = partes.slice(1).join(" ");
          }

          return paciente;
        });

        setRows(mappedRows);
        setCurrentIndex(0);
      } catch {
        setError("No se pudo leer el archivo. Asegurate de que sea un .xlsx, .xls o .csv válido.");
      }
    };
    reader.readAsArrayBuffer(file);
  }

  const current = rows[currentIndex] || null;
  const activeRows = rows.filter((r) => !r._omitted);
  const omittedCount = rows.length - activeRows.length;
  const isLast = rows.length > 0 && currentIndex === rows.length - 1;
  const progressPct = rows.length > 0 ? Math.round(((currentIndex + 1) / rows.length) * 100) : 0;

  function updateCurrent(patch) {
    if (!current) return;
    setRows((prev) =>
      prev.map((r, idx) => (idx === currentIndex ? { ...r, ...patch } : r))
    );
  }

  function updateCurrentCustom(fieldId, value) {
    if (!current) return;
    updateCurrent({ customData: { ...(current.customData || {}), [fieldId]: value } });
  }

  function handleAddCurrentAntecedente() {
    if (!current) return;
    updateCurrent({
      antecedentesExtra: [
        ...(current.antecedentesExtra || []),
        { id: `ant_${Date.now()}_${Math.floor(Math.random() * 1000)}`, tipo: "Traumatológico", detalle: "" },
      ],
    });
  }

  function handleUpdateCurrentAntecedente(antId, patch) {
    if (!current) return;
    updateCurrent({
      antecedentesExtra: (current.antecedentesExtra || []).map((a) =>
        a.id === antId ? { ...a, ...patch } : a
      ),
    });
  }

  function handleRemoveCurrentAntecedente(antId) {
    if (!current) return;
    updateCurrent({
      antecedentesExtra: (current.antecedentesExtra || []).filter((a) => a.id !== antId),
    });
  }

  function handleOmitCurrent() {
    if (!current) return;
    const nextOmitted = !current._omitted;
    updateCurrent({ _omitted: nextOmitted });
    setError("");
    if (nextOmitted && !isLast) {
      setCurrentIndex((i) => Math.min(rows.length - 1, i + 1));
    }
  }

  function handleNext() {
    setError("");
    if (!isLast) {
      setCurrentIndex((i) => i + 1);
    }
  }

  function handlePrev() {
    setError("");
    if (currentIndex > 0) {
      setCurrentIndex((i) => i - 1);
    }
  }

  async function handleConfirmAll() {
    setError("");
    if (activeRows.length === 0) {
      setError("Omitiste todas las filas. Restaurá al menos un paciente para importar.");
      return;
    }

    const firstInvalidIdx = rows.findIndex(
      (r) => !r._omitted && (!r.nombre.trim() || !r.apellido.trim())
    );
    if (firstInvalidIdx !== -1) {
      setCurrentIndex(firstInvalidIdx);
      setError(
        `El paciente ${firstInvalidIdx + 1} tiene campos obligatorios vacíos (Nombre y Apellido). Completalos o marcá "Omitir este".`
      );
      return;
    }

    setImporting(true);
    try {
      const payload = activeRows.map((row) => {
        const clean = { ...row };
        delete clean._tempId;
        delete clean._omitted;
        const cleanedExtra = (clean.antecedentesExtra || [])
          .map((a) => ({ ...a, tipo: (a.tipo || "").trim(), detalle: (a.detalle || "").trim() }))
          .filter((a) => a.tipo || a.detalle);
        return {
          ...clean,
          antecedentesExtra: cleanedExtra,
          sesionesAutorizadas: Math.max(0, Number(clean.sesionesAutorizadas || 0)),
          sesionesRealizadas: Math.max(0, Number(clean.sesionesRealizadas || 0)),
        };
      });
      await onConfirmImport(payload);
      onClose();
    } catch (err) {
      setError(err?.message || "Ocurrió un error al importar los pacientes.");
    } finally {
      setImporting(false);
    }
  }

  const missingStyle = {
    ...inputStyle,
    background: C.amberBg,
    border: `1.5px solid ${C.amber}`,
  };

  // Incluye la obra social que vino del Excel aunque no esté aún en la lista base
  const obrasSocialesOptions =
    current?.obraSocial && !obrasSociales.includes(current.obraSocial)
      ? [current.obraSocial, ...obrasSociales]
      : obrasSociales;

  return (
    <Modal title="Importar pacientes desde Excel / CSV" onClose={onClose} width={760}>
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {/* Selector de archivo */}
        <div
          style={{
            border: `1.5px dashed ${C.borderStrong}`,
            borderRadius: 12,
            padding: 16,
            background: C.surfaceAlt,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
            flexWrap: "wrap",
          }}
        >
          <div style={{ fontSize: 13, color: C.inkSoft }}>
            <b style={{ color: C.ink }}>
              {fileName ? `Archivo cargado: ${fileName}` : "Subí tu planilla (.xlsx, .xls o .csv)."}
            </b>{" "}
            {rows.length > 0
              ? `Detectamos ${rows.length} ${rows.length === 1 ? "fila" : "filas"} para revisar paso a paso.`
              : "Reconocemos automáticamente los campos de la ficha de Kinesys."}
          </div>
          <label
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              padding: "8px 14px",
              borderRadius: 9,
              background: C.primary,
              color: "#fff",
              fontSize: 13,
              fontWeight: 600,
              cursor: "pointer",
              whiteSpace: "nowrap",
            }}
          >
            <Upload size={15} /> {rows.length > 0 ? "Cambiar archivo" : "Elegir archivo"}
            <input
              type="file"
              accept=".xlsx,.xls,.csv"
              onChange={handleFileUpload}
              style={{ display: "none" }}
            />
          </label>
        </div>

        {/* Aviso de columnas ignoradas */}
        {ignoredCols.length > 0 && (
          <div
            style={{
              fontSize: 12.5,
              color: C.amber,
              background: C.amberBg,
              padding: "9px 12px",
              borderRadius: 9,
              display: "flex",
              alignItems: "flex-start",
              gap: 8,
            }}
          >
            <AlertCircle size={15} style={{ flexShrink: 0, marginTop: 1 }} />
            <span>
              Columnas del Excel ignoradas (no coinciden con campos de Kinesys):{" "}
              <b>{ignoredCols.join(", ")}</b>
            </span>
          </div>
        )}

        {error && (
          <div
            style={{
              color: C.coral,
              background: C.coralBg,
              padding: "9px 12px",
              borderRadius: 9,
              fontSize: 13,
              display: "flex",
              gap: 7,
              alignItems: "center",
            }}
          >
            <AlertCircle size={15} style={{ flexShrink: 0 }} /> {error}
          </div>
        )}

        {/* Asistente paso a paso */}
        {current && (
          <>
            {/* Barra de progreso */}
            <div
              style={{
                background: C.surfaceAlt,
                border: `1px solid ${C.border}`,
                borderRadius: 12,
                padding: "12px 14px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 8,
                  flexWrap: "wrap",
                  gap: 8,
                }}
              >
                <span className="kf-display" style={{ fontSize: 14, fontWeight: 700, color: C.ink }}>
                  Revisando paciente {currentIndex + 1} de {rows.length}
                </span>
                <div style={{ display: "flex", gap: 8, fontSize: 12, fontWeight: 600 }}>
                  <span style={{ color: C.primaryDark, background: C.primaryLight, padding: "2px 9px", borderRadius: 99 }}>
                    Para importar: {activeRows.length}
                  </span>
                  {omittedCount > 0 && (
                    <span style={{ color: C.slate, background: C.surface, border: `1px solid ${C.border}`, padding: "2px 9px", borderRadius: 99 }}>
                      Omitidos: {omittedCount}
                    </span>
                  )}
                </div>
              </div>
              <div style={{ width: "100%", height: 8, background: C.border, borderRadius: 99, overflow: "hidden" }}>
                <div
                  style={{
                    width: `${progressPct}%`,
                    height: "100%",
                    background: C.primary,
                    borderRadius: 99,
                    transition: "width .2s ease",
                  }}
                />
              </div>
            </div>

            {current._omitted && (
              <div
                style={{
                  background: C.surfaceAlt,
                  border: `1px solid ${C.borderStrong}`,
                  borderRadius: 10,
                  padding: "10px 14px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 10,
                  flexWrap: "wrap",
                }}
              >
                <span style={{ fontSize: 13, color: C.inkSoft }}>
                  Este paciente está marcado como <b>omitido</b> y no se importará.
                </span>
                <button
                  type="button"
                  onClick={handleOmitCurrent}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 5,
                    padding: "6px 12px",
                    borderRadius: 8,
                    border: `1px solid ${C.primary}`,
                    background: C.surface,
                    color: C.primary,
                    fontSize: 12.5,
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  <RotateCcw size={13} /> Restaurar este paciente
                </button>
              </div>
            )}

            {/* Formulario completo de ficha del paciente actual */}
            <div
              style={{
                opacity: current._omitted ? 0.5 : 1,
                pointerEvents: current._omitted ? "none" : "auto",
                border: `1px solid ${C.border}`,
                borderRadius: 12,
                padding: 16,
                background: C.surface,
              }}
            >
              {(!current.nombre.trim() || !current.apellido.trim()) && !current._omitted && (
                <div
                  style={{
                    fontSize: 12.5,
                    color: C.amber,
                    background: C.amberBg,
                    padding: "8px 10px",
                    borderRadius: 8,
                    marginBottom: 14,
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                  }}
                >
                  <AlertCircle size={14} /> Los campos resaltados en amarillo son obligatorios para guardar el paciente.
                </div>
              )}

              <div className="kf-modal-form-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 16px" }}>
                <Field label="Nombre *">
                  <input
                    style={!current.nombre.trim() ? missingStyle : inputStyle}
                    value={current.nombre}
                    onChange={(e) => updateCurrent({ nombre: e.target.value })}
                    placeholder="Completar nombre"
                  />
                </Field>
                <Field label="Apellido *">
                  <input
                    style={!current.apellido.trim() ? missingStyle : inputStyle}
                    value={current.apellido}
                    onChange={(e) => updateCurrent({ apellido: e.target.value })}
                    placeholder="Completar apellido"
                  />
                </Field>

                {!hidden.has("dni") && (
                  <Field label="DNI">
                    <input
                      style={inputStyle}
                      value={current.dni}
                      onChange={(e) => updateCurrent({ dni: e.target.value })}
                    />
                  </Field>
                )}
                {!hidden.has("fechaNacimiento") && (
                  <Field label="Fecha de nacimiento">
                    <input
                      type="date"
                      style={inputStyle}
                      value={current.fechaNacimiento}
                      onChange={(e) => updateCurrent({ fechaNacimiento: e.target.value })}
                    />
                  </Field>
                )}
                {!hidden.has("telefono") && (
                  <Field label="Teléfono">
                    <input
                      style={inputStyle}
                      value={current.telefono}
                      onChange={(e) => updateCurrent({ telefono: e.target.value })}
                    />
                  </Field>
                )}
                {!hidden.has("domicilio") && (
                  <Field label="Domicilio">
                    <input
                      style={inputStyle}
                      value={current.domicilio}
                      onChange={(e) => updateCurrent({ domicilio: e.target.value })}
                    />
                  </Field>
                )}

                <Field label="Obra social">
                  <select
                    style={inputStyle}
                    value={current.obraSocial}
                    onChange={(e) => updateCurrent({ obraSocial: e.target.value })}
                  >
                    {obrasSocialesOptions.map((o) => (
                      <option key={o} value={o}>
                        {o}
                      </option>
                    ))}
                  </select>
                </Field>

                {!hidden.has("numeroAfiliado") && (
                  <Field label="N° de afiliado">
                    <input
                      style={inputStyle}
                      value={current.numeroAfiliado}
                      onChange={(e) => updateCurrent({ numeroAfiliado: e.target.value })}
                    />
                  </Field>
                )}

                <Field label="Sesiones autorizadas (orden)">
                  <input
                    type="number"
                    min="0"
                    style={inputStyle}
                    value={current.sesionesAutorizadas}
                    onChange={(e) => updateCurrent({ sesionesAutorizadas: e.target.value })}
                  />
                </Field>
                <Field label="Sesiones realizadas">
                  <input
                    type="number"
                    min="0"
                    style={inputStyle}
                    value={current.sesionesRealizadas}
                    onChange={(e) => updateCurrent({ sesionesRealizadas: e.target.value })}
                  />
                </Field>
                <Field label="N° de autorización / orden">
                  <input
                    style={inputStyle}
                    value={current.numeroAutorizacion}
                    onChange={(e) => updateCurrent({ numeroAutorizacion: e.target.value })}
                  />
                </Field>
                <Field label="Vencimiento de orden">
                  <input
                    type="date"
                    style={inputStyle}
                    value={current.vencimientoOrden}
                    onChange={(e) => updateCurrent({ vencimientoOrden: e.target.value })}
                  />
                </Field>

                {!hidden.has("diagnostico") && (
                  <Field label="Diagnóstico">
                    <input
                      style={inputStyle}
                      value={current.diagnostico}
                      onChange={(e) => updateCurrent({ diagnostico: e.target.value })}
                    />
                  </Field>
                )}
                {!hidden.has("medicoDerivante") && (
                  <Field label="Médico derivante">
                    <input
                      style={inputStyle}
                      value={current.medicoDerivante}
                      onChange={(e) => updateCurrent({ medicoDerivante: e.target.value })}
                    />
                  </Field>
                )}

                <Field label="Estado">
                  <select
                    style={inputStyle}
                    value={current.estado}
                    onChange={(e) => updateCurrent({ estado: e.target.value })}
                  >
                    <option>Activo</option>
                    <option>Alta</option>
                    <option>Suspendido</option>
                  </select>
                </Field>

                {!hidden.has("medicaciones") && (
                  <Field label="Medicaciones">
                    <input
                      style={inputStyle}
                      value={current.medicaciones}
                      onChange={(e) => updateCurrent({ medicaciones: e.target.value })}
                    />
                  </Field>
                )}

                <div style={{ gridColumn: "1 / -1" }}>
                  {!hidden.has("contactoEmergencia") && (
                    <Field label="Contacto de emergencia">
                      <input
                        style={inputStyle}
                        value={current.contactoEmergencia}
                        onChange={(e) => updateCurrent({ contactoEmergencia: e.target.value })}
                      />
                    </Field>
                  )}
                  {!hidden.has("antecedentes") && (
                    <div style={{ marginBottom: 14 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6, gap: 8 }}>
                        <span style={{ fontSize: 12.5, fontWeight: 600, color: C.inkSoft }}>Antecedentes</span>
                        <button
                          type="button"
                          onClick={handleAddCurrentAntecedente}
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
                        style={{ ...inputStyle, minHeight: 48 }}
                        value={current.antecedentes}
                        onChange={(e) => updateCurrent({ antecedentes: e.target.value })}
                        placeholder="Antecedentes generales..."
                      />

                      <datalist id="tipos-antecedente-import">
                        <option value="Traumatológico" />
                        <option value="Quirúrgico" />
                        <option value="Patológico / Clínico" />
                        <option value="Alergias" />
                        <option value="Familiar" />
                        <option value="Deportivo" />
                      </datalist>

                      {(current.antecedentesExtra || []).length > 0 && (
                        <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 10 }}>
                          {(current.antecedentesExtra || []).map((ant) => (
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
                                  list="tipos-antecedente-import"
                                  style={{ ...inputStyle, flex: 1, padding: "7px 10px", fontSize: 13 }}
                                  value={ant.tipo}
                                  onChange={(e) => handleUpdateCurrentAntecedente(ant.id, { tipo: e.target.value })}
                                  placeholder="Tipo (ej: Traumatológico, Quirúrgico...)"
                                />
                                <button
                                  type="button"
                                  title="Quitar antecedente"
                                  onClick={() => handleRemoveCurrentAntecedente(ant.id)}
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
                                onChange={(e) => handleUpdateCurrentAntecedente(ant.id, { detalle: e.target.value })}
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
                        style={{ ...inputStyle, minHeight: 44 }}
                        value={current.actividadFisica}
                        onChange={(e) => updateCurrent({ actividadFisica: e.target.value })}
                      />
                    </Field>
                  )}
                  {!hidden.has("observaciones") && (
                    <Field label="Observaciones">
                      <textarea
                        style={{ ...inputStyle, minHeight: 44 }}
                        value={current.observaciones}
                        onChange={(e) => updateCurrent({ observaciones: e.target.value })}
                      />
                    </Field>
                  )}
                </div>

                {customFields.map((cf) => {
                  const val = (current.customData || {})[cf.id] || "";
                  return (
                    <div key={cf.id} style={{ gridColumn: cf.type === "textarea" ? "1 / -1" : "auto" }}>
                      <Field label={cf.label}>
                        {cf.type === "textarea" ? (
                          <textarea
                            style={{ ...inputStyle, minHeight: 46 }}
                            value={val}
                            onChange={(e) => updateCurrentCustom(cf.id, e.target.value)}
                          />
                        ) : cf.type === "select" ? (
                          <select
                            style={inputStyle}
                            value={val}
                            onChange={(e) => updateCurrentCustom(cf.id, e.target.value)}
                          >
                            <option value="">Seleccionar...</option>
                            {(cf.options || []).map((opt) => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <input
                            type={cf.type === "date" ? "date" : "text"}
                            style={inputStyle}
                            value={val}
                            onChange={(e) => updateCurrentCustom(cf.id, e.target.value)}
                          />
                        )}
                      </Field>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Navegación paso a paso */}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 10,
                flexWrap: "wrap",
                paddingTop: 6,
                borderTop: `1px solid ${C.border}`,
              }}
            >
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <button
                  type="button"
                  disabled={currentIndex === 0 || importing}
                  onClick={handlePrev}
                  className="kf-focus"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 5,
                    padding: "9px 14px",
                    borderRadius: 9,
                    border: `1px solid ${C.border}`,
                    background: C.surface,
                    color: currentIndex === 0 ? C.slate : C.inkSoft,
                    cursor: currentIndex === 0 || importing ? "not-allowed" : "pointer",
                    fontSize: 13.5,
                    fontWeight: 600,
                  }}
                >
                  <ChevronLeft size={15} /> Anterior
                </button>

                <button
                  type="button"
                  disabled={importing}
                  onClick={handleOmitCurrent}
                  className="kf-focus"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 5,
                    padding: "9px 14px",
                    borderRadius: 9,
                    border: `1px solid ${current._omitted ? C.primary : C.border}`,
                    background: current._omitted ? C.primaryLight : C.surfaceAlt,
                    color: current._omitted ? C.primaryDark : C.coral,
                    cursor: importing ? "wait" : "pointer",
                    fontSize: 13,
                    fontWeight: 600,
                  }}
                >
                  {current._omitted ? (
                    <>
                      <RotateCcw size={14} /> Incluir este
                    </>
                  ) : (
                    <>
                      <SkipForward size={14} /> Omitir este
                    </>
                  )}
                </button>
              </div>

              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <button
                  type="button"
                  onClick={onClose}
                  style={{
                    padding: "9px 14px",
                    borderRadius: 9,
                    border: `1px solid ${C.border}`,
                    background: C.surface,
                    cursor: "pointer",
                    fontSize: 13.5,
                  }}
                >
                  Cancelar
                </button>

                {!isLast ? (
                  <button
                    type="button"
                    onClick={handleNext}
                    className="kf-focus"
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 5,
                      padding: "9px 16px",
                      borderRadius: 9,
                      border: "none",
                      background: C.primary,
                      color: "#fff",
                      fontWeight: 600,
                      cursor: "pointer",
                      fontSize: 13.5,
                    }}
                  >
                    Siguiente paciente <ChevronRight size={15} />
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={importing || activeRows.length === 0}
                    onClick={handleConfirmAll}
                    className="kf-focus"
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 6,
                      padding: "9px 18px",
                      borderRadius: 9,
                      border: "none",
                      background: activeRows.length === 0 ? C.borderStrong : C.primary,
                      color: "#fff",
                      fontWeight: 600,
                      cursor: importing ? "wait" : activeRows.length === 0 ? "not-allowed" : "pointer",
                      fontSize: 13.5,
                    }}
                  >
                    <CheckCircle2 size={15} />
                    {importing ? "Importando..." : `Confirmar e importar (${activeRows.length})`}
                  </button>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </Modal>
  );
}
