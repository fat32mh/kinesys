import { useState } from "react";
import * as XLSX from "xlsx";
import { AlertCircle, CheckCircle2, Trash2, Upload } from "lucide-react";
import { C, inputStyle } from "../../theme/tokens";
import { Modal } from "../../components/ui";

// Normaliza texto para comparar encabezados sin importar tildes, espacios ni mayúsculas
function normalizarTexto(str) {
  return String(str || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

// Diccionario de alias: si el Excel dice cualquiera de estos, lo mapea al campo de Kinesys
const COLUMN_ALIASES = {
  nombre: ["nombre", "nombres", "first name", "primer nombre"],
  apellido: ["apellido", "apellidos", "last name"],
  dni: ["dni", "documento", "nro documento", "cuil", "cuit"],
  telefono: ["telefono", "tel", "celular", "cel", "whatsapp", "contacto"],
  email: ["email", "mail", "correo", "correo electronico"],
  fechaNacimiento: ["fecha nacimiento", "nacimiento", "fecha de nacimiento", "dob"],
  obraSocial: ["obra social", "os", "prepaga", "cobertura", "mutual"],
  numeroAfiliado: ["afiliado", "nro afiliado", "numero afiliado", "plan"],
  diagnostico: ["diagnostico", "motivo", "motivo consulta", "patologia"],
};

function detectarCampo(headerExcel) {
  const norm = normalizarTexto(headerExcel);
  for (const [campoApp, aliases] of Object.entries(COLUMN_ALIASES)) {
    if (aliases.some((a) => norm === a || norm.includes(a))) {
      return campoApp;
    }
  }
  return null; // Si no coincide con nada (ej: "Profesión"), se ignora
}

export function ImportPatientsModal({ onClose, onConfirmImport }) {
  const [rows, setRows] = useState([]);
  const [ignoredCols, setIgnoredCols] = useState([]);
  const [error, setError] = useState("");
  const [importing, setImporting] = useState(false);

  function handleFileUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");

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
          return;
        }

        const headers = Object.keys(jsonRows[0]);
        const mapping = {};
        const ignoradas = [];

        headers.forEach((h) => {
          const campo = detectarCampo(h);
          if (campo) {
            mapping[h] = campo;
          } else {
            ignoradas.push(h);
          }
        });

        setIgnoredCols(ignoradas);

        const mappedRows = jsonRows.map((raw, idx) => {
          const paciente = {
            _tempId: `imp_${idx}_${Date.now()}`,
            nombre: "",
            apellido: "",
            dni: "",
            telefono: "",
            email: "",
            fechaNacimiento: "",
            obraSocial: "Particular",
            numeroAfiliado: "",
            diagnostico: "",
          };

          Object.entries(mapping).forEach(([excelCol, appField]) => {
            const val = String(raw[excelCol] ?? "").trim();
            if (val) paciente[appField] = val;
          });

          // Si el Excel solo tenía una columna "Nombre" con nombre y apellido juntos (ej: "Juan Perez")
          if (paciente.nombre && !paciente.apellido && paciente.nombre.includes(" ")) {
            const partes = paciente.nombre.split(/\s+/);
            paciente.nombre = partes[0];
            paciente.apellido = partes.slice(1).join(" ");
          }

          return paciente;
        });

        setRows(mappedRows);
      } catch (err) {
        setError("No se pudo leer el archivo. Asegurate de que sea un .xlsx, .xls o .csv válido.");
      }
    };
    reader.readAsArrayBuffer(file);
  }

  function handleEditCell(tempId, field, value) {
    setRows((prev) =>
      prev.map((r) => (r._tempId === tempId ? { ...r, [field]: value } : r))
    );
  }

  function handleRemoveRow(tempId) {
    setRows((prev) => prev.filter((r) => r._tempId !== tempId));
  }

  async function handleImport() {
    const validos = rows.filter((r) => r.nombre.trim() !== "");
    if (!validos.length) {
      setError("Necesitás al menos un paciente con nombre para importar.");
      return;
    }

    setImporting(true);
    setError("");
    try {
      // Quitamos _tempId antes de mandar a Supabase/estado
      const payload = validos.map(({ _tempId, ...rest }) => rest);
      await onConfirmImport(payload);
      onClose();
    } catch (err) {
      setError(err?.message || "Ocurrió un error al guardar los pacientes.");
    } finally {
      setImporting(false);
    }
  }

  return (
    <Modal title="Importar pacientes desde Excel / CSV" onClose={onClose} width={960}>
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <div
          style={{
            border: `1.5px dashed ${C.border}`,
            borderRadius: 12,
            padding: 18,
            background: C.surfaceAlt,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
            flexWrap: "wrap",
          }}
        >
          <div style={{ fontSize: 13, color: C.inkSoft }}>
            <b style={{ color: C.ink }}>Subí tu planilla (.xlsx, .xls o .csv).</b>{" "}
            Reconocemos automáticamente columnas como Nombre, Apellido, DNI, Teléfono, Email, Obra Social y Diagnóstico.
          </div>
          <label
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              padding: "9px 14px",
              borderRadius: 9,
              background: C.primary,
              color: "#fff",
              fontSize: 13,
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            <Upload size={15} /> Elegir archivo
            <input
              type="file"
              accept=".xlsx,.xls,.csv"
              onChange={handleFileUpload}
              style={{ display: "none" }}
            />
          </label>
        </div>

        {ignoredCols.length > 0 && (
          <div
            style={{
              fontSize: 12.5,
              color: C.amber,
              background: C.amberBg,
              padding: "9px 12px",
              borderRadius: 9,
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}
          >
            <AlertCircle size={15} />
            <span>
              Columnas ignoradas (no existen en Kinesys): <b>{ignoredCols.join(", ")}</b>
            </span>
          </div>
        )}

        {error && (
          <div style={{ color: C.coral, fontSize: 13, display: "flex", gap: 6, alignItems: "center" }}>
            <AlertCircle size={14} /> {error}
          </div>
        )}

        {rows.length > 0 && (
          <>
            <div style={{ fontSize: 13, color: C.slate, display: "flex", alignItems: "center", gap: 6 }}>
              <CheckCircle2 size={15} color={C.primary} />
              Se detectaron <b>{rows.length}</b> filas. Podés editar cualquier celda antes de confirmar.
            </div>

            <div style={{ maxHeight: 340, overflow: "auto", border: `1px solid ${C.border}`, borderRadius: 10 }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12.5 }}>
                <thead style={{ position: "sticky", top: 0, background: C.surfaceAlt, zIndex: 1 }}>
                  <tr>
                    <th style={{ padding: 8, textAlign: "left" }}>Nombre *</th>
                    <th style={{ padding: 8, textAlign: "left" }}>Apellido</th>
                    <th style={{ padding: 8, textAlign: "left" }}>DNI</th>
                    <th style={{ padding: 8, textAlign: "left" }}>Teléfono</th>
                    <th style={{ padding: 8, textAlign: "left" }}>Obra Social</th>
                    <th style={{ padding: 8, textAlign: "left" }}>Diagnóstico</th>
                    <th style={{ padding: 8 }}></th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r._tempId} style={{ borderTop: `1px solid ${C.border}` }}>
                      <td style={{ padding: 4 }}>
                        <input
                          style={{
                            ...inputStyle,
                            padding: "6px 8px",
                            fontSize: 12.5,
                            background: !r.nombre.trim() ? C.amberBg : C.surface,
                          }}
                          value={r.nombre}
                          onChange={(e) => handleEditCell(r._tempId, "nombre", e.target.value)}
                          placeholder="Completar"
                        />
                      </td>
                      <td style={{ padding: 4 }}>
                        <input
                          style={{ ...inputStyle, padding: "6px 8px", fontSize: 12.5 }}
                          value={r.apellido}
                          onChange={(e) => handleEditCell(r._tempId, "apellido", e.target.value)}
                        />
                      </td>
                      <td style={{ padding: 4 }}>
                        <input
                          style={{ ...inputStyle, padding: "6px 8px", fontSize: 12.5 }}
                          value={r.dni}
                          onChange={(e) => handleEditCell(r._tempId, "dni", e.target.value)}
                        />
                      </td>
                      <td style={{ padding: 4 }}>
                        <input
                          style={{ ...inputStyle, padding: "6px 8px", fontSize: 12.5 }}
                          value={r.telefono}
                          onChange={(e) => handleEditCell(r._tempId, "telefono", e.target.value)}
                        />
                      </td>
                      <td style={{ padding: 4 }}>
                        <input
                          style={{ ...inputStyle, padding: "6px 8px", fontSize: 12.5 }}
                          value={r.obraSocial}
                          onChange={(e) => handleEditCell(r._tempId, "obraSocial", e.target.value)}
                        />
                      </td>
                      <td style={{ padding: 4 }}>
                        <input
                          style={{ ...inputStyle, padding: "6px 8px", fontSize: 12.5 }}
                          value={r.diagnostico}
                          onChange={(e) => handleEditCell(r._tempId, "diagnostico", e.target.value)}
                        />
                      </td>
                      <td style={{ padding: 4, textAlign: "center" }}>
                        <button
                          type="button"
                          onClick={() => handleRemoveRow(r._tempId)}
                          title="Quitar fila"
                          style={{ border: "none", background: "transparent", color: C.coral, cursor: "pointer" }}
                        >
                          <Trash2 size={15} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 6 }}>
          <button
            type="button"
            onClick={onClose}
            style={{
              padding: "9px 16px",
              borderRadius: 9,
              border: `1px solid ${C.border}`,
              background: C.surface,
              cursor: "pointer",
              fontSize: 13.5,
            }}
          >
            Cancelar
          </button>
          <button
            type="button"
            disabled={!rows.length || importing}
            onClick={handleImport}
            style={{
              padding: "9px 18px",
              borderRadius: 9,
              border: "none",
              background: !rows.length ? C.border : C.primary,
              color: "#fff",
              fontWeight: 600,
              cursor: importing ? "wait" : !rows.length ? "not-allowed" : "pointer",
              fontSize: 13.5,
            }}
          >
            {importing ? "Importando..." : `Importar ${rows.length} pacientes`}
          </button>
        </div>
      </div>
    </Modal>
  );
}