import { useState } from "react";
import { C, inputStyle } from "../../theme/tokens";
import { getTodayISO } from "../../utils/formatters";
import { Field, Modal } from "../../components/ui";

export function FacturaFormModal({ initial, pacientes, defaultPatientId, onClose, onSave }) {
  const [f, setF] = useState(
    initial || {
      pacienteId: defaultPatientId || pacientes[0]?.id || "",
      mes: getTodayISO().slice(0, 7),
      sesiones: 4,
      importe: 50000,
      estado: "Pendiente",
    }
  );

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  return (
    <Modal title={initial ? "Editar Factura" : "Nueva Factura"} onClose={onClose} width={480}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSave({ ...f, sesiones: Number(f.sesiones), importe: Number(f.importe) });
        }}
      >
        <Field label="Paciente">
          <select style={inputStyle} value={f.pacienteId} onChange={set("pacienteId")} disabled={!!initial}>
            {pacientes.map((p) => (
              <option key={p.id} value={p.id}>
                {p.nombre} {p.apellido} ({p.obraSocial})
              </option>
            ))}
          </select>
        </Field>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <Field label="Mes de facturación">
            <input type="month" style={inputStyle} value={f.mes} onChange={set("mes")} />
          </Field>
          <Field label="Cantidad de sesiones">
            <input type="number" min="1" style={inputStyle} value={f.sesiones} onChange={set("sesiones")} />
          </Field>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <Field label="Importe ($ ARS)">
            <input type="number" min="0" step="1000" style={inputStyle} value={f.importe} onChange={set("importe")} />
          </Field>
          <Field label="Estado">
            <select style={inputStyle} value={f.estado} onChange={set("estado")}>
              <option value="Pendiente">Pendiente</option>
              <option value="Facturado">Facturado</option>
            </select>
          </Field>
        </div>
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
            style={{ padding: "9px 16px", borderRadius: 9, border: "none", background: C.primary, color: "#fff", cursor: "pointer", fontSize: 13.5, fontWeight: 600 }}
          >
            Guardar Factura
          </button>
        </div>
      </form>
    </Modal>
  );
}
