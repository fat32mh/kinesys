import { useMemo, useState } from "react";
import { Plus, RefreshCw } from "lucide-react";
import { C, inputStyle } from "../../theme/tokens";
import { addDays, estadoStyle, getTodayISO, TODAY } from "../../utils/formatters";
import { Field, Modal } from "../../components/ui";

function TurnoGeneralFormModal({ pacientes, onClose, onSave }) {
  const [f, setF] = useState({
    pacienteId: pacientes[0]?.id || "",
    fecha: getTodayISO(),
    hora: "09:00",
    tipo: "Control",
  });
  return (
    <Modal title="Nuevo Turno — Agenda General" onClose={onClose} width={460}>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          if (!f.pacienteId) return;
          await onSave(f);
        }}
      >
        <Field label="Paciente">
          <select style={inputStyle} value={f.pacienteId} onChange={(e) => setF({ ...f, pacienteId: e.target.value })}>
            {pacientes.map((p) => (
              <option key={p.id} value={p.id}>
                {p.nombre} {p.apellido} (DNI {p.dni})
              </option>
            ))}
          </select>
        </Field>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <Field label="Fecha">
            <input type="date" style={inputStyle} value={f.fecha} onChange={(e) => setF({ ...f, fecha: e.target.value })} />
          </Field>
          <Field label="Hora">
            <input type="time" style={inputStyle} value={f.hora} onChange={(e) => setF({ ...f, hora: e.target.value })} />
          </Field>
        </div>
        <Field label="Tipo de sesión">
          <select style={inputStyle} value={f.tipo} onChange={(e) => setF({ ...f, tipo: e.target.value })}>
            <option>Control</option>
            <option>Rehabilitación</option>
            <option>Fortalecimiento</option>
            <option>Seguimiento</option>
          </select>
        </Field>
        <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 10 }}>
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
            Agendar turno
          </button>
        </div>
      </form>
    </Modal>
  );
}

export function TurnosView({
  pacientes,
  turnos,
  onCreateTurno,
  onChangeTurnoEstado,
  googleCalendarConnected,
  onToggleGoogleSync,
}) {
  const [vista, setVista] = useState("Semana");
  const [refDate] = useState(TODAY);
  const [modalNuevoTurno, setModalNuevoTurno] = useState(false);

  const days = useMemo(() => {
    const n = vista === "Día" ? 1 : vista === "Semana" ? 7 : 15;
    return Array.from({ length: n }, (_, i) => addDays(refDate, i - (vista === "Semana" ? 2 : 0)));
  }, [vista, refDate]);

  function patientName(id) {
    const p = pacientes.find((x) => x.id === id);
    return p ? `${p.nombre} ${p.apellido}` : id;
  }

  return (
    <div className="kf-anim">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18, flexWrap: "wrap", gap: 10 }}>
        <div>
          <h1 className="kf-display" style={{ fontSize: 22, fontWeight: 700, color: C.ink, margin: "0 0 3px" }}>
            Turnos
          </h1>
          <p style={{ color: C.slate, fontSize: 13.5, margin: 0 }}>Agenda de sesiones del consultorio</p>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button
            type="button"
            onClick={onToggleGoogleSync}
            className="kf-focus"
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              padding: "8px 14px",
              borderRadius: 9,
              border: `1px solid ${googleCalendarConnected ? C.primary : C.border}`,
              background: googleCalendarConnected ? C.primaryLight : C.surface,
              color: googleCalendarConnected ? C.primaryDark : C.inkSoft,
              cursor: "pointer",
              fontSize: 13,
              fontWeight: 600,
            }}
          >
            <RefreshCw size={14} />
            {googleCalendarConnected ? "Google Calendar (Demo)" : "Vincular Google Calendar"}
          </button>

          {["Día", "Semana", "Mes"].map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => setVista(v)}
              className="kf-focus"
              style={{
                padding: "8px 14px",
                borderRadius: 9,
                border: `1px solid ${C.border}`,
                cursor: "pointer",
                fontSize: 13,
                fontWeight: 600,
                background: vista === v ? C.primary : C.surface,
                color: vista === v ? "#fff" : C.inkSoft,
              }}
            >
              {v}
            </button>
          ))}

          <button
            type="button"
            disabled={pacientes.length === 0}
            onClick={() => setModalNuevoTurno(true)}
            className="kf-focus"
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              padding: "8px 14px",
              borderRadius: 9,
              border: "none",
              background: pacientes.length === 0 ? C.borderStrong : C.primaryDark,
              color: "#fff",
              cursor: pacientes.length === 0 ? "not-allowed" : "pointer",
              fontSize: 13,
              fontWeight: 600,
            }}
          >
            <Plus size={14} /> Nuevo turno
          </button>
        </div>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: vista === "Día" ? "1fr" : "repeat(auto-fill, minmax(170px, 1fr))",
          gap: 10,
          paddingBottom: 8,
        }}
      >
        {days.map((d) => {
          const dayTurnos = turnos.filter((t) => t.fecha === d).sort((a, b) => a.hora.localeCompare(b.hora));
          const isToday = d === TODAY;
          return (
            <div
              key={d}
              style={{
                background: C.surface,
                border: `1px solid ${isToday ? C.primary : C.border}`,
                borderRadius: 12,
                padding: 12,
                minHeight: 150,
              }}
            >
              <p style={{ margin: "0 0 8px", fontSize: 12, fontWeight: 700, color: isToday ? C.primary : C.slate }}>
                {new Date(`${d}T00:00:00`).toLocaleDateString("es-AR", { weekday: "short", day: "2-digit", month: "2-digit" })}
              </p>
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                {dayTurnos.length === 0 && <span style={{ fontSize: 11.5, color: C.slate, opacity: 0.7 }}>Libre</span>}
                {dayTurnos.map((t) => (
                  <div key={t.id} style={{ background: estadoStyle(t.estado).bg, borderRadius: 8, padding: "6px 8px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span style={{ fontSize: 11.5, fontWeight: 700, color: estadoStyle(t.estado).fg }}>{t.hora}</span>
                      {t.googleSynced && (
                        <span title="Sincronizado con Google Calendar (demo)" style={{ fontSize: 9, color: C.blue, fontWeight: 700 }}>
                          G
                        </span>
                      )}
                    </div>
                    <p style={{ margin: "2px 0 4px", fontSize: 11.5, color: C.ink, fontWeight: 600 }}>{patientName(t.pacienteId)}</p>
                    <select
                      value={t.estado}
                      onChange={(e) => onChangeTurnoEstado(t.id, e.target.value)}
                      style={{
                        width: "100%",
                        fontSize: 11,
                        borderRadius: 5,
                        border: `1px solid ${C.border}`,
                        padding: "2px 4px",
                        background: C.surface,
                        color: C.inkSoft,
                      }}
                    >
                      <option>Confirmado</option>
                      <option>Pendiente</option>
                      <option>Realizado</option>
                      <option>Ausente</option>
                      <option>Cancelado</option>
                    </select>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {modalNuevoTurno && (
        <TurnoGeneralFormModal
          pacientes={pacientes}
          onClose={() => setModalNuevoTurno(false)}
          onSave={async (tData) => {
            await onCreateTurno(tData);
            setModalNuevoTurno(false);
          }}
        />
      )}
    </div>
  );
}
