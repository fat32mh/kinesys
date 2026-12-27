import { useState } from "react";
import { CalendarSearch } from "lucide-react";
import { C, inputStyle } from "../../theme/tokens";
import {
  fmtDateWithWeekday,
  fmtMoney,
  getTodayISO,
  isTurnoValidoParaSesion,
} from "../../utils/formatters";
import { Badge, Field, Modal } from "../../components/ui";

export function FacturaFormModal({
  initial,
  pacientes,
  turnos = [],
  defaultPatientId,
  onClose,
  onSave,
}) {
  const initialValorSesion =
    initial?.valorSesion !== undefined && initial?.valorSesion !== null && initial.valorSesion > 0
      ? initial.valorSesion
      : initial && initial.sesiones > 0
      ? Math.round((initial.importe || 0) / initial.sesiones)
      : 12000;

  const [f, setF] = useState(
    initial
      ? {
          ...initial,
          sesiones: initial.sesiones ?? 0,
          valorSesion: initialValorSesion,
          fechasSesiones: initial.fechasSesiones || "",
        }
      : {
          pacienteId: defaultPatientId || pacientes[0]?.id || "",
          mes: getTodayISO().slice(0, 7),
          sesiones: 1,
          valorSesion: 12000,
          fechasSesiones: "",
          estado: "Pendiente",
        }
  );

  // Vista previa al hacer clic en "Traer turnos del período"
  const [previewTurnos, setPreviewTurnos] = useState(null);
  const [selectedIds, setSelectedIds] = useState([]);

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const cantidadSesiones = Math.max(0, Number(f.sesiones || 0));
  const valorSesion = Math.max(0, Number(f.valorSesion || 0));
  const totalCalculado = cantidadSesiones * valorSesion;

  function applySelectedTurnos(listaTurnos, ids) {
    const picked = listaTurnos.filter((t) => ids.includes(t.id));
    const fechasTexto = picked
      .map((t) => fmtDateWithWeekday(t.fecha, false))
      .join(", ");
    setF((prev) => ({
      ...prev,
      sesiones: picked.length,
      fechasSesiones: fechasTexto,
    }));
  }

  function handleTraerTurnos() {
    const delPeriodo = turnos
      .filter((t) => t.pacienteId === f.pacienteId && (t.fecha || "").startsWith(f.mes))
      .sort((a, b) => `${a.fecha} ${a.hora}`.localeCompare(`${b.fecha} ${b.hora}`));

    const noCancelados = delPeriodo.filter((t) => t.estado !== "Cancelado");
    const canceladosCount = delPeriodo.length - noCancelados.length;
    const defaultIds = noCancelados
      .filter(isTurnoValidoParaSesion)
      .map((t) => t.id);

    setPreviewTurnos({ items: noCancelados, canceladosCount });
    setSelectedIds(defaultIds);
    applySelectedTurnos(noCancelados, defaultIds);
  }

  function handleTogglePreviewTurno(id) {
    if (!previewTurnos) return;
    const nextIds = selectedIds.includes(id)
      ? selectedIds.filter((x) => x !== id)
      : [...selectedIds, id];
    setSelectedIds(nextIds);
    applySelectedTurnos(previewTurnos.items, nextIds);
  }

  return (
    <Modal title={initial ? "Editar Factura" : "Nueva Factura"} onClose={onClose} width={540}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSave({
            ...f,
            sesiones: cantidadSesiones,
            valorSesion,
            importe: totalCalculado,
            fechasSesiones: (f.fechasSesiones || "").trim(),
          });
        }}
      >
        <Field label="Paciente">
          <select
            style={inputStyle}
            value={f.pacienteId}
            onChange={(e) => {
              setF({ ...f, pacienteId: e.target.value });
              setPreviewTurnos(null);
            }}
            disabled={!!initial}
          >
            {pacientes.map((p) => (
              <option key={p.id} value={p.id}>
                {p.nombre} {p.apellido} ({p.obraSocial})
              </option>
            ))}
          </select>
        </Field>

        <div style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: 10, alignItems: "end", marginBottom: 14 }}>
          <label className="kf-body" style={{ display: "block" }}>
            <span style={{ display: "block", fontSize: 12.5, fontWeight: 600, color: C.inkSoft, marginBottom: 6 }}>
              Mes de facturación
            </span>
            <input
              type="month"
              style={inputStyle}
              value={f.mes}
              onChange={(e) => {
                setF({ ...f, mes: e.target.value });
                setPreviewTurnos(null);
              }}
            />
          </label>
          <button
            type="button"
            onClick={handleTraerTurnos}
            className="kf-focus"
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              padding: "10px 14px",
              borderRadius: 9,
              border: `1px solid ${C.primary}`,
              background: C.primaryLight,
              color: C.primaryDark,
              fontSize: 12.5,
              fontWeight: 700,
              cursor: "pointer",
              whiteSpace: "nowrap",
            }}
          >
            <CalendarSearch size={15} /> Traer turnos del período
          </button>
        </div>

        {previewTurnos && (
          <div
            style={{
              background: C.surfaceAlt,
              border: `1px solid ${C.border}`,
              borderRadius: 10,
              padding: 12,
              marginBottom: 14,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8, gap: 8, flexWrap: "wrap" }}>
              <span style={{ fontSize: 12.5, fontWeight: 700, color: C.ink }}>
                Turnos encontrados en {f.mes} ({selectedIds.length} seleccionados)
              </span>
              {previewTurnos.canceladosCount > 0 && (
                <span style={{ fontSize: 11.5, color: C.slate }}>
                  {previewTurnos.canceladosCount} cancelado(s) excluido(s)
                </span>
              )}
            </div>

            {previewTurnos.items.length === 0 ? (
              <p style={{ margin: 0, fontSize: 12.5, color: C.slate }}>
                No se encontraron turnos para este paciente en {f.mes}. Podés cargar los datos manualmente abajo.
              </p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 6, maxHeight: 170, overflowY: "auto" }}>
                {previewTurnos.items.map((t) => {
                  const checked = selectedIds.includes(t.id);
                  const isAusente = t.estado === "Ausente";
                  return (
                    <label
                      key={t.id}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 8,
                        padding: "6px 9px",
                        borderRadius: 8,
                        background: C.surface,
                        border: `1px solid ${checked ? C.primarySoft : C.border}`,
                        cursor: "pointer",
                        fontSize: 12.5,
                      }}
                    >
                      <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => handleTogglePreviewTurno(t.id)}
                        />
                        <span style={{ fontWeight: 600, color: C.ink }}>
                          {fmtDateWithWeekday(t.fecha, false)} · {t.hora}
                        </span>
                        <span style={{ color: C.slate }}>{t.tipo}</span>
                      </span>
                      <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
                        {isAusente && (
                          <span style={{ fontSize: 11, color: C.coral, fontWeight: 600 }}>
                            (opcional cobrar)
                          </span>
                        )}
                        <Badge estado={t.estado}>{t.estado}</Badge>
                      </span>
                    </label>
                  );
                })}
              </div>
            )}
          </div>
        )}

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <Field label="Cantidad de sesiones">
            <input
              type="number"
              min="0"
              style={inputStyle}
              value={f.sesiones}
              onChange={set("sesiones")}
            />
          </Field>
          <Field label="Valor por sesión ($ ARS)">
            <input
              type="number"
              min="0"
              step="500"
              style={inputStyle}
              value={f.valorSesion}
              onChange={set("valorSesion")}
            />
          </Field>
        </div>

        <Field label="Fechas de sesiones">
          <textarea
            style={{ ...inputStyle, minHeight: 54 }}
            value={f.fechasSesiones}
            onChange={set("fechasSesiones")}
            placeholder="Ej: Lun 01/12, Mié 03/12, Vie 05/12"
          />
        </Field>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "12px 14px",
            borderRadius: 10,
            background: C.primaryLight,
            border: `1px solid ${C.primarySoft}`,
            marginBottom: 14,
            flexWrap: "wrap",
            gap: 8,
          }}
        >
          <span style={{ fontSize: 13, color: C.primaryDark, fontWeight: 600 }}>
            Total calculado ({cantidadSesiones} × {fmtMoney(valorSesion)})
          </span>
          <span className="kf-display" style={{ fontSize: 18, fontWeight: 700, color: C.primaryDark }}>
            {fmtMoney(totalCalculado)}
          </span>
        </div>

        <Field label="Estado">
          <select style={inputStyle} value={f.estado} onChange={set("estado")}>
            <option value="Pendiente">Pendiente</option>
            <option value="Facturado">Facturado</option>
          </select>
        </Field>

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
