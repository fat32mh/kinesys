import { useState } from "react";
import { AlertTriangle, CheckCircle2, ClipboardCheck, Minus, Plus, RotateCcw } from "lucide-react";
import { C, inputStyle } from "../../theme/tokens";
import { fmtDate, getTodayISO, TODAY } from "../../utils/formatters";
import { Field, Modal } from "../../components/ui";

function getSesionesStatus(realizadas, autorizadas, vencimientoOrden) {
  const done = Math.max(0, Number(realizadas || 0));
  const total = Math.max(0, Number(autorizadas || 0));
  const pct = total > 0 ? Math.min(100, Math.round((done / total) * 100)) : 0;
  const remaining = Math.max(0, total - done);
  const isExpired = Boolean(vencimientoOrden && vencimientoOrden !== "-" && vencimientoOrden < TODAY);

  if (total === 0) {
    return {
      done,
      total,
      pct: 0,
      remaining: 0,
      isExpired,
      bar: C.slate,
      bg: C.surfaceAlt,
      fg: C.inkSoft,
      label: "Sin tope autorizado",
    };
  }

  if (done >= total || isExpired) {
    return {
      done,
      total,
      pct,
      remaining,
      isExpired,
      bar: C.coral,
      bg: C.coralBg,
      fg: C.coral,
      label: isExpired ? "Orden vencida" : "Orden completa — renovar",
    };
  }

  if (pct >= 80 || remaining <= 2) {
    return {
      done,
      total,
      pct,
      remaining,
      isExpired,
      bar: C.amber,
      bg: C.amberBg,
      fg: C.amber,
      label: `Por finalizar · Restan ${remaining}`,
    };
  }

  return {
    done,
    total,
    pct,
    remaining,
    isExpired,
    bar: C.primary,
    bg: C.primaryLight,
    fg: C.primaryDark,
    label: `En curso · Restan ${remaining}`,
  };
}

export function SesionesBadge({ realizadas = 0, autorizadas = 0, vencimientoOrden = "" }) {
  const st = getSesionesStatus(realizadas, autorizadas, vencimientoOrden);

  if (st.total === 0) {
    if (st.done === 0) return null;
    return (
      <span
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 6,
          background: C.surfaceAlt,
          color: C.inkSoft,
          borderRadius: 9,
          padding: "5px 10px",
          fontSize: 12,
          fontWeight: 600,
        }}
      >
        <ClipboardCheck size={13} color={C.slate} />
        {st.done} {st.done === 1 ? "sesión" : "sesiones"}
      </span>
    );
  }

  return (
    <span
      title={st.label}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 8,
        background: st.bg,
        color: st.fg,
        borderRadius: 9,
        padding: "5px 10px",
        fontSize: 12,
        fontWeight: 700,
        whiteSpace: "nowrap",
      }}
    >
      {st.done >= st.total || st.isExpired ? <AlertTriangle size={13} /> : <ClipboardCheck size={13} />}
      <span>
        Sesión {st.done} / {st.total}
      </span>
      <span
        style={{
          width: 48,
          height: 6,
          borderRadius: 99,
          background: "rgba(19, 36, 32, 0.12)",
          overflow: "hidden",
          display: "inline-block",
        }}
      >
        <span
          style={{
            display: "block",
            height: "100%",
            width: `${st.pct}%`,
            background: st.bar,
            borderRadius: 99,
            transition: "width .2s ease",
          }}
        />
      </span>
    </span>
  );
}

export function SesionesControlCard({ patient, validTurnosCount, onUpdatePatient, pushToast }) {
  const [saving, setSaving] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  const [form, setForm] = useState({
    sesionesAutorizadas: patient.sesionesAutorizadas ?? 10,
    sesionesRealizadas: patient.sesionesRealizadas ?? 0,
    numeroAutorizacion: patient.numeroAutorizacion || "",
    vencimientoOrden: patient.vencimientoOrden || "",
  });

  const st = getSesionesStatus(
    patient.sesionesRealizadas,
    patient.sesionesAutorizadas,
    patient.vencimientoOrden
  );

  function openModal(resetForRenewal = false) {
    setForm({
      sesionesAutorizadas: patient.sesionesAutorizadas || 10,
      sesionesRealizadas: resetForRenewal ? 0 : patient.sesionesRealizadas || 0,
      numeroAutorizacion: resetForRenewal ? "" : patient.numeroAutorizacion || "",
      vencimientoOrden: resetForRenewal ? "" : patient.vencimientoOrden || "",
    });
    setModalOpen(true);
  }

  async function handleDelta(delta) {
    if (!onUpdatePatient || saving) return;
    const nextDone = Math.max(0, Number(patient.sesionesRealizadas || 0) + delta);
    setSaving(true);
    try {
      await onUpdatePatient({
        ...patient,
        sesionesRealizadas: nextDone,
        ...(delta > 0 ? { ultimaSesion: getTodayISO() } : {}),
      });
      if (st.total > 0 && nextDone >= st.total) {
        pushToast?.(`Sesión ${nextDone} / ${st.total} registrada. ¡Orden completa!`);
      } else if (st.total > 0) {
        pushToast?.(`Sesión ${nextDone} / ${st.total} actualizada.`);
      } else {
        pushToast?.(`Sesiones realizadas: ${nextDone}.`);
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleSaveOrder(e) {
    e.preventDefault();
    if (!onUpdatePatient) return;
    setSaving(true);
    try {
      await onUpdatePatient({
        ...patient,
        sesionesAutorizadas: Math.max(0, Number(form.sesionesAutorizadas || 0)),
        sesionesRealizadas: Math.max(0, Number(form.sesionesRealizadas || 0)),
        numeroAutorizacion: form.numeroAutorizacion.trim(),
        vencimientoOrden: form.vencimientoOrden || "",
      });
      pushToast?.("Control de sesiones y autorización actualizado.");
      setModalOpen(false);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      style={{
        background: C.surface,
        border: `1px solid ${st.total > 0 && (st.done >= st.total || st.isExpired) ? C.coral : C.border}`,
        borderRadius: 14,
        padding: 18,
        marginBottom: 20,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12, marginBottom: 12 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: 10,
              background: st.bg,
              color: st.fg,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            {st.total > 0 && (st.done >= st.total || st.isExpired) ? <AlertTriangle size={18} /> : <CheckCircle2 size={18} />}
          </div>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
              <h4 className="kf-display" style={{ margin: 0, fontSize: 15, color: C.ink }}>
                {st.total > 0 ? `Sesión ${st.done} / ${st.total}` : `${st.done} sesiones realizadas`}
              </h4>
              <span
                style={{
                  background: st.bg,
                  color: st.fg,
                  fontSize: 11.5,
                  fontWeight: 700,
                  padding: "2px 9px",
                  borderRadius: 99,
                }}
              >
                {st.label}
              </span>
            </div>
            <p style={{ margin: "2px 0 0", fontSize: 12.5, color: C.slate }}>
              {patient.obraSocial}
              {patient.numeroAutorizacion ? ` · Orden N° ${patient.numeroAutorizacion}` : ""}
              {patient.vencimientoOrden ? ` · Vence ${fmtDate(patient.vencimientoOrden)}` : ""}
              {typeof validTurnosCount === "number" ? ` · ${validTurnosCount} turnos válidos en agenda` : ""}
            </p>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
          <button
            type="button"
            disabled={saving || st.done <= 0}
            onClick={() => handleDelta(-1)}
            title="Restar 1 sesión"
            className="kf-focus"
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 32,
              height: 32,
              borderRadius: 8,
              border: `1px solid ${C.border}`,
              background: C.surface,
              color: st.done <= 0 ? C.slate : C.inkSoft,
              cursor: saving || st.done <= 0 ? "not-allowed" : "pointer",
            }}
          >
            <Minus size={14} />
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={() => handleDelta(1)}
            className="kf-focus"
            style={{
              display: "flex",
              alignItems: "center",
              gap: 5,
              padding: "7px 12px",
              borderRadius: 8,
              border: "none",
              background: C.primary,
              color: "#fff",
              fontSize: 12.5,
              fontWeight: 600,
              cursor: saving ? "wait" : "pointer",
            }}
          >
            <Plus size={14} /> Sumar sesión
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={() => openModal(st.total > 0 && st.done >= st.total)}
            className="kf-focus"
            style={{
              display: "flex",
              alignItems: "center",
              gap: 5,
              padding: "7px 12px",
              borderRadius: 8,
              border: `1px solid ${C.border}`,
              background: C.surfaceAlt,
              color: C.inkSoft,
              fontSize: 12.5,
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            <RotateCcw size={13} /> {st.total > 0 ? "Renovar / Editar orden" : "Cargar orden"}
          </button>
        </div>
      </div>

      {st.total > 0 && (
        <div>
          <div
            style={{
              width: "100%",
              height: 10,
              borderRadius: 99,
              background: C.surfaceAlt,
              overflow: "hidden",
            }}
          >
            <div
              style={{
                width: `${st.pct}%`,
                height: "100%",
                background: st.bar,
                borderRadius: 99,
                transition: "width .25s ease",
              }}
            />
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6, fontSize: 11.5, color: C.slate }}>
            <span>Progreso de la orden médica</span>
            <b>{st.pct}%</b>
          </div> 
        </div>
      )}

      {typeof validTurnosCount === "number" && validTurnosCount !== st.done && (
        <div
          style={{
            marginTop: 10,
            padding: "8px 12px",
            borderRadius: 9,
            background: C.surfaceAlt,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 10,
            flexWrap: "wrap",
            fontSize: 12,
            color: C.inkSoft,
          }}
        >
          <span>
            En agenda hay <b>{validTurnosCount}</b> {validTurnosCount === 1 ? "turno válido" : "turnos válidos"} (excluyendo ausentes/cancelados).
          </span>
          <button
            type="button"
            disabled={saving}
            onClick={async () => {
              if (!onUpdatePatient) return;
              setSaving(true);
              try {
                await onUpdatePatient({ ...patient, sesionesRealizadas: validTurnosCount });
                pushToast?.(`Contador sincronizado con agenda (${validTurnosCount}).`);
              } finally {
                setSaving(false);
              }
            }}
            style={{
              border: `1px solid ${C.border}`,
              background: C.surface,
              color: C.primary,
              borderRadius: 7,
              padding: "4px 10px",
              fontSize: 12,
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Sincronizar ({validTurnosCount})
          </button>
        </div>
      )}

      {modalOpen && (
        <Modal title="Control de sesiones y autorización" onClose={() => setModalOpen(false)} width={460}>
          <form onSubmit={handleSaveOrder}>
            <div style={{ marginBottom: 14 }}>
              <span style={{ display: "block", fontSize: 12.5, fontWeight: 600, color: C.inkSoft, marginBottom: 6 }}>
                Cantidad rápida de sesiones autorizadas
              </span>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                {[5, 10, 15, 20].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setForm((prev) => ({ ...prev, sesionesAutorizadas: n }))}
                    style={{
                      padding: "5px 12px",
                      borderRadius: 8,
                      border: `1px solid ${Number(form.sesionesAutorizadas) === n ? C.primary : C.border}`,
                      background: Number(form.sesionesAutorizadas) === n ? C.primaryLight : C.surface,
                      color: Number(form.sesionesAutorizadas) === n ? C.primaryDark : C.inkSoft,
                      fontSize: 12.5,
                      fontWeight: 600,
                      cursor: "pointer",
                    }}
                  >
                    {n} sesiones
                  </button>
                ))}
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <Field label="Sesiones autorizadas">
                <input
                  type="number"
                  min="0"
                  style={inputStyle}
                  value={form.sesionesAutorizadas}
                  onChange={(e) => setForm({ ...form, sesionesAutorizadas: e.target.value })}
                />
              </Field>
              <Field label="Sesiones realizadas">
                <input
                  type="number"
                  min="0"
                  style={inputStyle}
                  value={form.sesionesRealizadas}
                  onChange={(e) => setForm({ ...form, sesionesRealizadas: e.target.value })}
                />
              </Field>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <Field label="N° de autorización / orden">
                <input
                  style={inputStyle}
                  placeholder="Ej: AUT-44821"
                  value={form.numeroAutorizacion}
                  onChange={(e) => setForm({ ...form, numeroAutorizacion: e.target.value })}
                />
              </Field>
              <Field label="Vencimiento de orden">
                <input
                  type="date"
                  style={inputStyle}
                  value={form.vencimientoOrden}
                  onChange={(e) => setForm({ ...form, vencimientoOrden: e.target.value })}
                />
              </Field>
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 10, flexWrap: "wrap", gap: 8 }}>
              <button
                type="button"
                onClick={() => setForm((prev) => ({ ...prev, sesionesRealizadas: 0 }))}
                style={{
                  border: "none",
                  background: "none",
                  color: C.primary,
                  fontSize: 12.5,
                  fontWeight: 600,
                  cursor: "pointer",
                  padding: 0,
                }}
              >
                Reiniciar contador a 0
              </button>

              <div style={{ display: "flex", gap: 8 }}>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  style={{ padding: "9px 16px", borderRadius: 9, border: `1px solid ${C.border}`, background: C.surface, cursor: "pointer", fontSize: 13.5 }}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  style={{ padding: "9px 16px", borderRadius: 9, border: "none", background: C.primary, color: "#fff", cursor: "pointer", fontSize: 13.5, fontWeight: 600 }}
                >
                  {saving ? "Guardando..." : "Guardar orden"}
                </button>
              </div>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
