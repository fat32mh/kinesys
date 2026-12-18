import { useRef, useState } from "react";
import { Upload } from "lucide-react";
import { C, inputStyle } from "../../theme/tokens";
import { getTodayISO } from "../../utils/formatters";
import { Field, Modal } from "../../components/ui";

export function DocumentoFormModal({ tipo, onClose, onSave }) {
  const fileInputRef = useRef(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [f, setF] = useState({
    titulo: "",
    categoria: tipo === "estudio" ? "Resonancia" : "Administrativo",
    nota: "",
    fecha: getTodayISO(),
  });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    const tituloFinal = f.titulo.trim() || selectedFile?.name || "";
    if (!tituloFinal) {
      setError("Ingresá un título o seleccioná un archivo.");
      return;
    }
    setSaving(true);
    try {
      const fileUrl = selectedFile ? URL.createObjectURL(selectedFile) : null;
      await onSave({
        ...f,
        titulo: tituloFinal,
        fileName: selectedFile?.name || tituloFinal,
        fileUrl,
        rawFile: selectedFile || null,
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal title={tipo === "estudio" ? "Nuevo Estudio Médico" : "Adjuntar Archivo"} onClose={onClose} width={480}>
      <form onSubmit={handleSubmit}>
        <Field label="Título del documento">
          <input
            style={inputStyle}
            placeholder={tipo === "estudio" ? "Ej: Resonancia Lumbar AP" : "Ej: Consentimiento informado"}
            value={f.titulo}
            onChange={(e) => setF({ ...f, titulo: e.target.value })}
          />
        </Field>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <Field label="Categoría / Tipo">
            <select style={inputStyle} value={f.categoria} onChange={(e) => setF({ ...f, categoria: e.target.value })}>
              {tipo === "estudio" ? (
                <>
                  <option>Resonancia</option>
                  <option>Radiografía</option>
                  <option>Ecografía</option>
                  <option>Tomografía</option>
                  <option>Otro estudio</option>
                </>
              ) : (
                <>
                  <option>Administrativo</option>
                  <option>Orden médica</option>
                  <option>Consentimiento</option>
                  <option>Otro</option>
                </>
              )}
            </select>
          </Field>
          <Field label="Fecha">
            <input type="date" style={inputStyle} value={f.fecha} onChange={(e) => setF({ ...f, fecha: e.target.value })} />
          </Field>
        </div>
        <Field label="Nota breve">
          <input style={inputStyle} value={f.nota} onChange={(e) => setF({ ...f, nota: e.target.value })} placeholder="Opcional" />
        </Field>
        <Field label="Archivo (PDF, PNG, JPG)">
          <input
            type="file"
            ref={fileInputRef}
            accept=".pdf,.png,.jpg,.jpeg"
            style={{ display: "none" }}
            onChange={(e) => setSelectedFile(e.target.files[0] || null)}
          />
          <div
            onClick={() => fileInputRef.current?.click()}
            style={{
              border: `2px dashed ${C.borderStrong}`,
              borderRadius: 10,
              padding: 18,
              textAlign: "center",
              background: C.surfaceAlt,
              cursor: "pointer",
            }}
          >
            <Upload size={20} color={C.slate} style={{ marginBottom: 6 }} />
            <p style={{ margin: 0, fontSize: 13, color: C.inkSoft, fontWeight: 600 }}>
              {selectedFile ? selectedFile.name : "Hacé clic para seleccionar archivo"}
            </p>
          </div>
        </Field>
        {error && <p style={{ color: C.coral, fontSize: 13, margin: "0 0 10px" }}>{error}</p>}
        <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 12 }}>
          <button
            type="button"
            onClick={onClose}
            style={{ padding: "9px 16px", borderRadius: 9, border: `1px solid ${C.border}`, background: C.surface, cursor: "pointer", fontSize: 13.5 }}
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={saving}
            style={{ padding: "9px 16px", borderRadius: 9, border: "none", background: C.primary, color: "#fff", cursor: "pointer", fontSize: 13.5, fontWeight: 600 }}
          >
            {saving ? "Guardando..." : "Cargar documento"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
