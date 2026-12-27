import { useState } from "react";
import { CheckCircle2, Download, Pencil, Plus, Trash2 } from "lucide-react";
import { C, inputStyle } from "../../theme/tokens";
import { fmtMoney } from "../../utils/formatters";
import { Badge, IconBtn, Modal } from "../../components/ui";
import { FacturaFormModal } from "./FacturaFormModal";

export function FacturacionView({
  pacientes,
  turnos = [],
  facturas,
  obrasSociales,
  onSaveFactura,
  onDeleteFactura,
  onMarcarFacturado,
}) {
  const [mes, setMes] = useState("Todos");
  const [os, setOs] = useState("Todas");
  const [estadoFiltro, setEstadoFiltro] = useState("Todos");
  const [modal, setModal] = useState(null);

  const filtered = facturas.filter(
    (f) =>
      (mes === "Todos" || f.mes === mes) &&
      (os === "Todas" || pacientes.find((p) => p.id === f.pacienteId)?.obraSocial === os) &&
      (estadoFiltro === "Todos" || f.estado === estadoFiltro)
  );

  const totalPendiente = filtered
    .filter((f) => f.estado === "Pendiente")
    .reduce((s, f) => s + f.importe, 0);
  const meses = [...new Set(facturas.map((f) => f.mes))];

  return (
    <div className="kf-anim">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18, flexWrap: "wrap", gap: 10 }}>
        <div>
          <h1 className="kf-display" style={{ fontSize: 22, fontWeight: 700, color: C.ink, margin: "0 0 3px" }}>
            Facturación
          </h1>
          <p style={{ color: C.slate, fontSize: 13.5, margin: 0 }}>
            Total pendiente en este filtro: <b style={{ color: C.amber }}>{fmtMoney(totalPendiente)}</b>
          </p>
        </div>

        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <button
            type="button"
            disabled={pacientes.length === 0}
            onClick={() => setModal({ type: "crear" })}
            className="kf-focus"
            style={{
              display: "flex",
              alignItems: "center",
              gap: 7,
              padding: "9px 16px",
              borderRadius: 9,
              border: "none",
              background: pacientes.length === 0 ? C.borderStrong : C.primary,
              color: "#fff",
              cursor: pacientes.length === 0 ? "not-allowed" : "pointer",
              fontSize: 13.5,
              fontWeight: 600,
            }}
          >
            <Plus size={15} /> Nueva Factura
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="kf-focus"
            style={{
              display: "flex",
              alignItems: "center",
              gap: 7,
              padding: "9px 16px",
              borderRadius: 9,
              border: `1px solid ${C.border}`,
              background: C.surface,
              cursor: "pointer",
              fontSize: 13.5,
              fontWeight: 600,
              color: C.inkSoft,
            }}
          >
            <Download size={15} /> Exportar / Imprimir
          </button>
        </div>
      </div>

      <div style={{ display: "flex", gap: 10, marginBottom: 16, flexWrap: "wrap" }}>
        <select value={mes} onChange={(e) => setMes(e.target.value)} style={{ ...inputStyle, width: "100%", maxWidth: 160 }}>
          <option value="Todos">Todos los meses</option>
          {meses.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>
        <select value={os} onChange={(e) => setOs(e.target.value)} style={{ ...inputStyle, width: "100%", maxWidth: 180 }}>
          <option value="Todas">Todas las obras sociales</option>
          {obrasSociales.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
        <select value={estadoFiltro} onChange={(e) => setEstadoFiltro(e.target.value)} style={{ ...inputStyle, width: "100%", maxWidth: 180 }}>
          <option value="Todos">Todos los estados</option>
          <option value="Pendiente">Pendiente</option>
          <option value="Facturado">Facturado</option>
        </select>
      </div>

      <div className="kf-table-container printable-area" style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 14 }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13.5, minWidth: 680 }}>
          <thead>
            <tr style={{ background: C.surfaceAlt, textAlign: "left" }}>
              {["Paciente", "Obra social", "Mes", "Sesiones / Fechas", "Valor u.", "Total", "Estado", "Acciones"].map((h) => (
                <th key={h} style={{ padding: "11px 16px", fontWeight: 600, color: C.inkSoft, fontSize: 12.5 }}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((f) => {
              const p = pacientes.find((x) => x.id === f.pacienteId);
              return (
                <tr key={f.id} style={{ borderTop: `1px solid ${C.border}` }}>
                  <td style={{ padding: "11px 16px", fontWeight: 600, color: C.ink }}>
                    <div>{p ? `${p.nombre} ${p.apellido}` : "Paciente eliminado"}</div>
                    {p?.numeroAfiliado && (
                      <div style={{ fontSize: 11.5, color: C.slate, fontWeight: 400 }}>Afil. {p.numeroAfiliado}</div>
                    )}
                  </td>
                  <td style={{ padding: "11px 16px", color: C.inkSoft }}>{p?.obraSocial || "-"}</td>
                  <td style={{ padding: "11px 16px", color: C.inkSoft }}>{f.mes}</td>
                  <td style={{ padding: "11px 16px", color: C.inkSoft }}>
                    <div style={{ fontWeight: 600, color: C.ink }}>{f.sesiones}</div>
                    {f.fechasSesiones && (
                      <div style={{ fontSize: 11.5, color: C.slate, maxWidth: 220 }}>{f.fechasSesiones}</div>
                    )}
                  </td>
                  <td style={{ padding: "11px 16px", color: C.inkSoft }}>
                    {f.valorSesion > 0 ? fmtMoney(f.valorSesion) : "-"}
                  </td>
                  <td style={{ padding: "11px 16px", color: C.ink, fontWeight: 700 }}>{fmtMoney(f.importe)}</td>
                  <td style={{ padding: "11px 16px" }}>
                    <Badge estado={f.estado}>{f.estado}</Badge>
                  </td>
                  <td style={{ padding: "11px 16px" }} className="no-print">
                    <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                      {f.estado === "Pendiente" && (
                        <button
                          type="button"
                          onClick={() => onMarcarFacturado(f)}
                          className="kf-focus"
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 5,
                            border: "none",
                            background: C.primaryLight,
                            color: C.primaryDark,
                            padding: "6px 10px",
                            borderRadius: 8,
                            cursor: "pointer",
                            fontSize: 12,
                            fontWeight: 600,
                          }}
                        >
                          <CheckCircle2 size={13} /> Facturar
                        </button>
                      )}
                      <IconBtn icon={Pencil} label="Editar" onClick={() => setModal({ type: "editar", factura: f })} />
                      <IconBtn icon={Trash2} label="Eliminar" onClick={() => setModal({ type: "eliminar", factura: f })} tone="danger" />
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <p style={{ padding: 28, textAlign: "center", color: C.slate, margin: 0, fontSize: 13.5 }}>
            No hay registros de facturación para este filtro.
          </p>
        )}
      </div>

      {(modal?.type === "crear" || modal?.type === "editar") && (
        <FacturaFormModal
          initial={modal.type === "editar" ? modal.factura : null}
          pacientes={pacientes}
          turnos={turnos}
          onClose={() => setModal(null)}
          onSave={async (data) => {
            await onSaveFactura(data, modal.type === "editar");
            setModal(null);
          }}
        />
      )}

      {modal?.type === "eliminar" && (
        <Modal title="Eliminar factura" onClose={() => setModal(null)} width={400}>
          <p style={{ fontSize: 14, color: C.inkSoft, marginBottom: 20 }}>
            ¿Confirmás que querés eliminar la factura del mes <b>{modal.factura.mes}</b> por <b>{fmtMoney(modal.factura.importe)}</b>?
          </p>
          <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
            <button
              type="button"
              onClick={() => setModal(null)}
              style={{ padding: "9px 16px", borderRadius: 9, border: `1px solid ${C.border}`, background: C.surface, cursor: "pointer", fontSize: 13.5 }}
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={async () => {
                await onDeleteFactura(modal.factura.id);
                setModal(null);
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
