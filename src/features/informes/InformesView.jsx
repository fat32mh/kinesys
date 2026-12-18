import { useState } from "react";
import { BadgeCheck, ClipboardList, Download, FileText, ShieldCheck, TrendingUp } from "lucide-react";
import { C, inputStyle } from "../../theme/tokens";
import { fmtDate, getTodayISO } from "../../utils/formatters";
import { EmptyPanel, Field, Modal } from "../../components/ui";

const TIPOS_INFORME = [
  { id: "evolucion", label: "Informe de evolución", desc: "Resumen del progreso clínico en un rango de fechas.", icon: TrendingUp },
  { id: "alta", label: "Alta médica", desc: "Documento formal de finalización de tratamiento.", icon: BadgeCheck },
  { id: "obrasocial", label: "Informe para obra social", desc: "Detalle de sesiones y diagnóstico para reintegro.", icon: ShieldCheck },
  { id: "resumen", label: "Resumen de sesiones", desc: "Listado de sesiones realizadas y su contenido.", icon: ClipboardList },
  { id: "historial", label: "Historial completo", desc: "Ficha íntegra del paciente, lista para imprimir.", icon: FileText },
];

export function InformesView({ currentUser, pacientes, evoluciones, pushToast }) {
  const [pacienteId, setPacienteId] = useState(pacientes[0]?.id || "");
  const [preview, setPreview] = useState(null);

  const patient = pacientes.find((p) => p.id === pacienteId) || pacientes[0] || null;
  const patientEvos = patient ? evoluciones[patient.id] || [] : [];

  return (
    <div className="kf-anim">
      <h1 className="kf-display" style={{ fontSize: 22, fontWeight: 700, color: C.ink, margin: "0 0 3px" }}>
        Informes
      </h1>
      <p style={{ color: C.slate, fontSize: 13.5, margin: "0 0 20px" }}>
        Generá documentos listos para entregar o imprimir a PDF.
      </p>

      {pacientes.length === 0 ? (
        <EmptyPanel icon={FileText} text="Cargá al menos un paciente para generar informes clínicos." />
      ) : (
        <>
          <div style={{ marginBottom: 20, maxWidth: 340 }}>
            <Field label="Paciente">
              <select style={inputStyle} value={patient?.id || ""} onChange={(e) => setPacienteId(e.target.value)}>
                {pacientes.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.nombre} {p.apellido}
                  </option>
                ))}
              </select>
            </Field>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px,1fr))", gap: 14 }}>
            {TIPOS_INFORME.map((t) => (
              <div key={t.id} style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 14, padding: 18 }}>
                <div
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: 9,
                    background: C.primaryLight,
                    color: C.primaryDark,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    marginBottom: 12,
                  }}
                >
                  <t.icon size={17} />
                </div>
                <h4 className="kf-display" style={{ margin: "0 0 4px", fontSize: 14.5, color: C.ink }}>
                  {t.label}
                </h4>
                <p style={{ margin: "0 0 14px", fontSize: 12.5, color: C.slate, lineHeight: 1.5 }}>{t.desc}</p>
                <button
                  type="button"
                  onClick={() => setPreview(t)}
                  className="kf-focus"
                  style={{
                    width: "100%",
                    padding: "8px 0",
                    borderRadius: 9,
                    border: "none",
                    background: C.primary,
                    color: "#fff",
                    fontWeight: 600,
                    fontSize: 13,
                    cursor: "pointer",
                  }}
                >
                  Generar
                </button>
              </div>
            ))}
          </div>
        </>
      )}

      {preview && patient && (
        <Modal title={preview.label} onClose={() => setPreview(null)} width={580}>
          <div
            className="printable-area"
            style={{ border: `1px solid ${C.border}`, borderRadius: 10, padding: 20, background: C.surfaceAlt, fontSize: 13.5, lineHeight: 1.7 }}
          >
            <p style={{ margin: 0, fontWeight: 700, fontSize: 16 }}>{preview.label}</p>
            <p style={{ margin: "2px 0 14px", color: C.slate, fontSize: 12.5 }}>
              Emitido el {fmtDate(getTodayISO())} por {currentUser.nombre} ({currentUser.matricula})
            </p>
            <p>
              <b>Paciente:</b> {patient.nombre} {patient.apellido} — DNI {patient.dni || "-"}
            </p>
            <p>
              <b>Obra social:</b> {patient.obraSocial} (N° {patient.numeroAfiliado || "-"})
            </p>
            <p>
              <b>Diagnóstico:</b> {patient.diagnostico || "-"}
            </p>
            <p>
              <b>Sesiones realizadas:</b> {patient.sesionesRealizadas} · <b>Evoluciones registradas:</b> {patientEvos.length}
            </p>
            {patientEvos[0] && (
              <p>
                <b>Última evolución ({fmtDate(patientEvos[0].fecha)}):</b> {patientEvos[0].evaluacion || patientEvos[0].tratamiento}
              </p>
            )}
            <p style={{ color: C.slate, fontStyle: "italic", marginBottom: 0 }}>
              Documento clínico generado desde Kinesys.
            </p>
          </div>
          <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 16 }} className="no-print">
            <button
              type="button"
              onClick={() => setPreview(null)}
              style={{ padding: "9px 16px", borderRadius: 9, border: `1px solid ${C.border}`, background: C.surface, cursor: "pointer", fontSize: 13.5 }}
            >
              Cerrar
            </button>
            <button
              type="button"
              onClick={() => {
                window.print();
                pushToast("Vista de impresión / PDF abierta.");
              }}
              className="kf-focus"
              style={{
                display: "flex",
                alignItems: "center",
                gap: 7,
                padding: "9px 16px",
                borderRadius: 9,
                border: "none",
                background: C.primary,
                color: "#fff",
                cursor: "pointer",
                fontSize: 13.5,
                fontWeight: 600,
              }}
            >
              <Download size={15} /> Imprimir / Guardar PDF
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
