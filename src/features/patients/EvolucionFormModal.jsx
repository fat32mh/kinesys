import { useState } from "react";
import { C, inputStyle } from "../../theme/tokens";
import { Field, Modal } from "../../components/ui";

export function EvolucionFormModal({ initial, patient, onClose, onSave }) {
  const [f, setF] = useState(
    initial || {
      motivo: "",
      evaluacion: "",
      tratamiento: "",
      ejercicios: "",
      observaciones: "",
      proximaIndicacion: "",
    }
  );
  const [error, setError] = useState("");
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  function handleSubmit(e) {
    e.preventDefault();
    if (!f.motivo.trim() && !f.tratamiento.trim()) {
      setError("Completá al menos el motivo de consulta o tratamiento.");
      return;
    }
    onSave(f);
  }

  return (
    <Modal
      title={`${initial ? "Editar" : "Nueva"} evolución — ${patient.nombre} ${patient.apellido}`}
      onClose={onClose}
      width={600}
    >
      <form onSubmit={handleSubmit}>
        <Field label="Motivo de consulta">
          <input style={inputStyle} value={f.motivo} onChange={set("motivo")} placeholder="Ej: Control dolor lumbar" />
        </Field>
        <Field label="Evaluación">
          <textarea style={{ ...inputStyle, minHeight: 60 }} value={f.evaluacion} onChange={set("evaluacion")} />
        </Field>
        <Field label="Tratamiento realizado">
          <textarea style={{ ...inputStyle, minHeight: 60 }} value={f.tratamiento} onChange={set("tratamiento")} />
        </Field>
        <Field label="Ejercicios indicados">
          <textarea style={{ ...inputStyle, minHeight: 56 }} value={f.ejercicios} onChange={set("ejercicios")} />
        </Field>
        <Field label="Observaciones">
          <textarea style={{ ...inputStyle, minHeight: 50 }} value={f.observaciones} onChange={set("observaciones")} />
        </Field>
        <Field label="Próxima indicación">
          <input style={inputStyle} value={f.proximaIndicacion} onChange={set("proximaIndicacion")} />
        </Field>
        {error && <p style={{ color: C.coral, fontSize: 13, margin: "0 0 10px" }}>{error}</p>}
        <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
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
            Guardar evolución
          </button>
        </div>
      </form>
    </Modal>
  );
}
