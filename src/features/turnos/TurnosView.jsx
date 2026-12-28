import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Pencil, Plus, Trash2 } from "lucide-react";
import { C, inputStyle } from "../../theme/tokens";
import { addDays, estadoStyle, fmtDateWithWeekday, getTodayISO, TODAY } from "../../utils/formatters";
import { Field, Modal } from "../../components/ui";

function getMondayISO(dateStr) {
  const d = new Date(`${dateStr}T12:00:00`);
  const day = d.getDay(); // 0 = Dom, 1 = Lun ...
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  return d.toISOString().slice(0, 10);
}

function getMonthDaysISO(dateStr) {
  const [y, m] = dateStr.split("-").map(Number);
  const total = new Date(y, m, 0).getDate();
  return Array.from({ length: total }, (_, i) => {
    const day = String(i + 1).padStart(2, "0");
    return `${y}-${String(m).padStart(2, "0")}-${day}`;
  });
}

function shiftMonthISO(dateStr, deltaMonths) {
  const [y, m] = dateStr.split("-").map(Number);
  const d = new Date(y, m - 1 + deltaMonths, 1, 12, 0, 0);
  return d.toISOString().slice(0, 10);
}

function TurnoFormModal({ initial, pacientes, defaultDate, onClose, onSave }) {
  const [f, setF] = useState(
    initial || {
      pacienteId: pacientes[0]?.id || "",
      fecha: defaultDate || getTodayISO(),
      hora: "09:00",
      tipo: "Control",
      estado: "Confirmado",
    }
  );
  return (
    <Modal title={initial ? "Editar Turno" : "Nuevo Turno — Agenda"} onClose={onClose} width={460}>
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
                {p.nombre} {p.apellido} {p.dni ? `(DNI ${p.dni})` : ""}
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
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <Field label="Tipo de sesión">
            <select style={inputStyle} value={f.tipo} onChange={(e) => setF({ ...f, tipo: e.target.value })}>
              <option>Control</option>
              <option>Rehabilitación</option>
              <option>Fortalecimiento</option>
              <option>Seguimiento</option>
            </select>
          </Field>
          <Field label="Estado">
            <select style={inputStyle} value={f.estado} onChange={(e) => setF({ ...f, estado: e.target.value })}>
              <option value="Confirmado">Confirmado</option>
              <option value="Realizado">Realizado</option>
              <option value="Pendiente">Pendiente</option>
              <option value="Ausente">Ausente</option>
              <option value="Cancelado">Cancelado</option>
            </select>
          </Field>
        </div>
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
            {initial ? "Guardar cambios" : "Agendar turno"}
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
  onUpdateTurno,
  onDeleteTurno,
  onChangeTurnoEstado,
}) {
  const [vista, setVista] = useState("Semana");
  const [refDate, setRefDate] = useState(TODAY);
  const [modalTurno, setModalTurno] = useState(null); // { mode: 'crear' | 'editar', turno?, fecha? }
  const [turnoToDelete, setTurnoToDelete] = useState(null);

  const days = useMemo(() => {
    if (vista === "Día") return [refDate];
    if (vista === "Semana") {
      const monday = getMondayISO(refDate);
      return Array.from({ length: 7 }, (_, i) => addDays(monday, i));
    }
    return getMonthDaysISO(refDate);
  }, [vista, refDate]);

  const periodLabel = useMemo(() => {
    if (vista === "Día") return fmtDateWithWeekday(refDate, true);
    if (vista === "Semana") {
      const start = days[0];
      const end = days[days.length - 1];
      return `Semana del ${fmtDateWithWeekday(start, false)} al ${fmtDateWithWeekday(end, true)}`;
    }
    const d = new Date(`${refDate}T12:00:00`);
    const label = d.toLocaleDateString("es-AR", { month: "long", year: "numeric" });
    return label.charAt(0).toUpperCase() + label.slice(1);
  }, [vista, refDate, days]);

  function handleNavigate(dir) {
    if (vista === "Día") setRefDate((d) => addDays(d, dir));
    else if (vista === "Semana") setRefDate((d) => addDays(d, dir * 7));
    else setRefDate((d) => shiftMonthISO(d, dir));
  }

  function patientName(id) {
    const p = pacientes.find((x) => x.id === id);
    return p ? `${p.nombre} ${p.apellido}` : "Paciente";
  }

  return (
    <div className="kf-anim">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14, flexWrap: "wrap", gap: 10 }}>
        <div>
          <h1 className="kf-display" style={{ fontSize: 22, fontWeight: 700, color: C.ink, margin: "0 0 3px" }}>
            Turnos
          </h1>
          <p style={{ color: C.slate, fontSize: 13.5, margin: 0 }}>Agenda de sesiones del consultorio</p>
        </div>

        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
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
            onClick={() => setModalTurno({ mode: "crear", fecha: refDate })}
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

      {/* Barra de navegación de fechas */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          background: C.surface,
          border: `1px solid ${C.border}`,
          borderRadius: 12,
          padding: "10px 14px",
          marginBottom: 14,
          flexWrap: "wrap",
          gap: 10,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <button
            type="button"
            onClick={() => handleNavigate(-1)}
            className="kf-focus"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 4,
              padding: "6px 10px",
              borderRadius: 8,
              border: `1px solid ${C.border}`,
              background: C.surface,
              color: C.inkSoft,
              fontSize: 12.5,
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            <ChevronLeft size={15} /> Anterior
          </button>
          <button
            type="button"
            onClick={() => setRefDate(TODAY)}
            className="kf-focus"
            style={{
              padding: "6px 12px",
              borderRadius: 8,
              border: `1px solid ${refDate === TODAY ? C.primary : C.border}`,
              background: refDate === TODAY ? C.primaryLight : C.surface,
              color: refDate === TODAY ? C.primaryDark : C.inkSoft,
              fontSize: 12.5,
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Hoy
          </button>
          <button
            type="button"
            onClick={() => handleNavigate(1)}
            className="kf-focus"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 4,
              padding: "6px 10px",
              borderRadius: 8,
              border: `1px solid ${C.border}`,
              background: C.surface,
              color: C.inkSoft,
              fontSize: 12.5,
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Siguiente <ChevronRight size={15} />
          </button>
        </div>

        <span className="kf-display" style={{ fontSize: 14.5, fontWeight: 700, color: C.ink }}>
          {periodLabel}
        </span>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: vista === "Día" ? "1fr" : "repeat(auto-fill, minmax(175px, 1fr))",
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
                minHeight: vista === "Mes" ? 115 : 155,
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                <p style={{ margin: 0, fontSize: 12, fontWeight: 700, color: isToday ? C.primary : C.slate }}>
                  {fmtDateWithWeekday(d, false)}
                </p>
                {pacientes.length > 0 && (
                  <button
                    type="button"
                    title="Agendar en este día"
                    onClick={() => setModalTurno({ mode: "crear", fecha: d })}
                    style={{
                      border: "none",
                      background: "none",
                      color: C.slate,
                      cursor: "pointer",
                      padding: 2,
                      display: "flex",
                    }}
                  >
                    <Plus size={13} />
                  </button>
                )}
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                {dayTurnos.length === 0 && <span style={{ fontSize: 11.5, color: C.slate, opacity: 0.7 }}>Libre</span>}
                {dayTurnos.map((t) => (
                  <div key={t.id} style={{ background: estadoStyle(t.estado).bg, borderRadius: 8, padding: "6px 8px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 4 }}>
                      <span style={{ fontSize: 11.5, fontWeight: 700, color: estadoStyle(t.estado).fg }}>{t.hora}</span>
                      <div style={{ display: "flex", gap: 2 }}>
                        <button
                          type="button"
                          title="Editar turno"
                          onClick={() => setModalTurno({ mode: "editar", turno: t })}
                          style={{ border: "none", background: "none", color: C.inkSoft, cursor: "pointer", padding: 2, display: "flex" }}
                        >
                          <Pencil size={12} />
                        </button>
                        <button
                          type="button"
                          title="Eliminar turno"
                          onClick={() => setTurnoToDelete(t)}
                          style={{ border: "none", background: "none", color: C.coral, cursor: "pointer", padding: 2, display: "flex" }}
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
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
                      <option>Realizado</option>
                      <option>Pendiente</option>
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

      {modalTurno && (
        <TurnoFormModal
          initial={modalTurno.mode === "editar" ? modalTurno.turno : null}
          defaultDate={modalTurno.fecha}
          pacientes={pacientes}
          onClose={() => setModalTurno(null)}
          onSave={async (tData) => {
            if (modalTurno.mode === "editar") {
              await onUpdateTurno(tData);
            } else {
              await onCreateTurno(tData);
            }
            setModalTurno(null);
          }}
        />
      )}

      {turnoToDelete && (
        <Modal title="Eliminar turno" onClose={() => setTurnoToDelete(null)} width={400}>
          <p style={{ fontSize: 14, color: C.inkSoft, marginBottom: 20 }}>
            ¿Confirmás que querés eliminar el turno de <b>{patientName(turnoToDelete.pacienteId)}</b> del{" "}
            <b>{fmtDateWithWeekday(turnoToDelete.fecha, true)}</b> a las <b>{turnoToDelete.hora}</b>?
          </p>
          <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
            <button
              type="button"
              onClick={() => setTurnoToDelete(null)}
              style={{ padding: "9px 16px", borderRadius: 9, border: `1px solid ${C.border}`, background: C.surface, cursor: "pointer", fontSize: 13.5 }}
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={async () => {
                await onDeleteTurno(turnoToDelete);
                setTurnoToDelete(null);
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
