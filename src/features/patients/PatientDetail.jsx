import { useMemo, useState } from "react";
import { ArrowLeft, CalendarDays, Download, FolderOpen, Image as ImageIcon, Pencil, Plus, Printer, Trash2 } from "lucide-react";
import { C, inputStyle } from "../../theme/tokens";
import {
  calcAge,
  countValidTurnos,
  fmtDate,
  fmtDateWithWeekday,
  fmtMoney,
  getTodayISO,
  isTurnoValidoParaSesion,
} from "../../utils/formatters";
import { DEFAULT_PATIENT_CONFIG } from "../../data/patientConfig";
import { Badge, EmptyPanel, IconBtn, Modal } from "../../components/ui";
import { PatientFormModal } from "./PatientFormModal";
import { EvolucionFormModal } from "./EvolucionFormModal";
import { MapaDolorTab } from "./MapaDolorTab";
import { DocumentoFormModal } from "./DocumentoFormModal";
import { SesionesBadge, SesionesControlCard } from "./SesionesControl";
import { FacturaFormModal } from "../facturacion/FacturaFormModal";

function InfoRow({ label, value }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", padding: "9px 0", borderBottom: `1px solid ${C.border}`, flexWrap: "wrap", gap: 4 }}>
      <span style={{ fontSize: 13, color: C.slate }}>{label}</span>
      <span style={{ fontSize: 13.5, color: C.ink, fontWeight: 500, textAlign: "right" }}>{value || "-"}</span>
    </div>
  );
}

function InfoGeneral({ p, patientConfig, validTurnosCount, onUpdatePatient, pushToast }) {
  const hidden = new Set(patientConfig.hiddenFields || []);
  const customFields = patientConfig.customFields || [];

  return (
    <div>
      <SesionesControlCard
        patient={p}
        validTurnosCount={validTurnosCount}
        onUpdatePatient={onUpdatePatient}
        pushToast={pushToast}
      />
      <div className="kf-grid-2col" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
        <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 14, padding: 20 }}>
          <h4 className="kf-display" style={{ margin: "0 0 6px", fontSize: 14.5, color: C.ink }}>
            Datos personales y contacto
          </h4>
          <InfoRow label="Nombre completo" value={`${p.nombre} ${p.apellido}`} />
          {!hidden.has("fechaNacimiento") && (
            <>
              <InfoRow label="Edad" value={`${calcAge(p.fechaNacimiento)} años`} />
              <InfoRow label="Fecha de nacimiento" value={fmtDate(p.fechaNacimiento)} />
            </>
          )}
          {!hidden.has("dni") && <InfoRow label="DNI" value={p.dni} />}
          {!hidden.has("telefono") && <InfoRow label="Teléfono" value={p.telefono} />}
          {!hidden.has("domicilio") && <InfoRow label="Domicilio" value={p.domicilio} />}
          {!hidden.has("contactoEmergencia") && <InfoRow label="Contacto de emergencia" value={p.contactoEmergencia} />}
        </div>
        <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 14, padding: 20 }}>
          <h4 className="kf-display" style={{ margin: "0 0 6px", fontSize: 14.5, color: C.ink }}>
            Clínico y facturación
          </h4>
          <InfoRow label="Obra social" value={p.obraSocial} />
          {!hidden.has("numeroAfiliado") && <InfoRow label="N° de afiliado" value={p.numeroAfiliado} />}
          <InfoRow
            label="Sesiones (orden)"
            value={
              p.sesionesAutorizadas > 0
                ? `${p.sesionesRealizadas || 0} / ${p.sesionesAutorizadas}`
                : `${p.sesionesRealizadas || 0} realizadas`
            }
          />
          {p.numeroAutorizacion && <InfoRow label="N° de autorización" value={p.numeroAutorizacion} />}
          {p.vencimientoOrden && <InfoRow label="Vencimiento de orden" value={fmtDate(p.vencimientoOrden)} />}
          {!hidden.has("diagnostico") && <InfoRow label="Diagnóstico" value={p.diagnostico} />}
          {!hidden.has("medicoDerivante") && <InfoRow label="Médico derivante" value={p.medicoDerivante} />}
          {!hidden.has("antecedentes") && <InfoRow label="Antecedentes" value={p.antecedentes} />}
          {!hidden.has("antecedentes") &&
            (p.antecedentesExtra || []).map((ant) => (
              <InfoRow
                key={ant.id}
                label={`Antecedente ${ant.tipo || "adicional"}`}
                value={ant.detalle}
              />
            ))}
          {!hidden.has("actividadFisica") && <InfoRow label="Actividad física" value={p.actividadFisica} />}
          {!hidden.has("medicaciones") && <InfoRow label="Medicaciones" value={p.medicaciones} />}
          {!hidden.has("observaciones") && <InfoRow label="Observaciones" value={p.observaciones} />}
          <InfoRow label="Estado" value={<Badge estado={p.estado}>{p.estado}</Badge>} />
          {customFields.map((cf) => (
            <InfoRow key={cf.id} label={cf.label} value={(p.customData || {})[cf.id] || "-"} />
          ))}
        </div>
      </div>
    </div>
  );
}

function EvolucionesTab({ evoluciones, onNueva, onEdit, onDelete }) {
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16, flexWrap: "wrap", gap: 10 }}>
        <h4 className="kf-display" style={{ margin: 0, fontSize: 15, color: C.ink }}>
          Historial de evoluciones ({evoluciones.length})
        </h4>
        <button
          type="button"
          onClick={onNueva}
          className="kf-focus"
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            background: C.primary,
            color: "#fff",
            border: "none",
            padding: "8px 14px",
            borderRadius: 9,
            fontSize: 13,
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          <Plus size={14} /> Nueva evolución
        </button>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {evoluciones.map((e) => (
          <div key={e.id} style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 13, padding: 18, position: "relative" }}>
            <div style={{ position: "absolute", left: 0, top: 18, bottom: 18, width: 3, background: C.primarySoft, borderRadius: 4 }} />
            <div style={{ paddingLeft: 14, display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
              <div>
                <p style={{ margin: 0, fontWeight: 700, fontSize: 14, color: C.ink }}>{fmtDate(e.fecha)}</p>
                <p style={{ margin: 0, fontSize: 12.5, color: C.slate }}>{e.profesional}</p>
              </div>
              <div style={{ display: "flex", gap: 6 }}>
                <IconBtn icon={Pencil} label="Editar" onClick={() => onEdit(e)} />
                <IconBtn icon={Printer} label="Imprimir" onClick={() => window.print()} />
                <IconBtn icon={Trash2} label="Eliminar" onClick={() => onDelete(e.id)} tone="danger" />
              </div>
            </div>
            <div className="kf-grid-2col" style={{ paddingLeft: 14, display: "grid", gridTemplateColumns: "1fr 1fr", gap: "6px 20px", fontSize: 13 }}>
              <p style={{ margin: 0 }}><b>Motivo:</b> {e.motivo || "-"}</p>
              <p style={{ margin: 0 }}><b>Evaluación:</b> {e.evaluacion || "-"}</p>
              <p style={{ margin: 0 }}><b>Tratamiento:</b> {e.tratamiento || "-"}</p>
              <p style={{ margin: 0 }}><b>Ejercicios:</b> {e.ejercicios || "-"}</p>
              <p style={{ margin: 0 }}><b>Observaciones:</b> {e.observaciones || "-"}</p>
              <p style={{ margin: 0, color: C.primaryDark }}><b>Próxima indicación:</b> {e.proximaIndicacion || "-"}</p>
            </div>
          </div>
        ))}
        {evoluciones.length === 0 && <EmptyPanel text="Todavía no hay evoluciones cargadas para este paciente." />}
      </div>
    </div>
  );
}

function TurnosTabPaciente({ turnos, onChangeTurnoEstado }) {
  const [mesFiltro, setMesFiltro] = useState("Todos");

  const mesesDisponibles = useMemo(() => {
    const set = new Set(turnos.map((t) => (t.fecha || "").slice(0, 7)).filter(Boolean));
    return Array.from(set).sort((a, b) => b.localeCompare(a));
  }, [turnos]);

  const sortedTurnos = useMemo(() => {
    return [...turnos]
      .filter((t) => mesFiltro === "Todos" || (t.fecha || "").startsWith(mesFiltro))
      .sort((a, b) => `${a.fecha} ${a.hora}`.localeCompare(`${b.fecha} ${b.hora}`));
  }, [turnos, mesFiltro]);

  const validos = sortedTurnos.filter(isTurnoValidoParaSesion).length;
  const excluidos = sortedTurnos.length - validos;

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14, flexWrap: "wrap", gap: 10 }}>
        <div>
          <h4 className="kf-display" style={{ margin: 0, fontSize: 15, color: C.ink, display: "flex", alignItems: "center", gap: 6 }}>
            <CalendarDays size={16} color={C.primary} /> Turnos y fechas ({sortedTurnos.length})
          </h4>
          <p style={{ margin: "2px 0 0", fontSize: 12.5, color: C.slate }}>
            <b>{validos}</b> {validos === 1 ? "sesión válida" : "sesiones válidas"} para facturación
            {excluidos > 0 ? ` · ${excluidos} ausente/cancelado` : ""} · Marcar asistencia es opcional.
          </p>
        </div>

        <select
          value={mesFiltro}
          onChange={(e) => setMesFiltro(e.target.value)}
          style={{ ...inputStyle, width: "auto", minWidth: 165 }}
        >
          <option value="Todos">Todos los meses</option>
          {mesesDisponibles.map((m) => (
            <option key={m} value={m}>
              Mes {m}
            </option>
          ))}
        </select>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {sortedTurnos.map((t) => {
          const valido = isTurnoValidoParaSesion(t);
          return (
            <div
              key={t.id}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "12px 16px",
                background: C.surface,
                border: `1px solid ${C.border}`,
                borderLeft: `4px solid ${valido ? C.primary : C.coral}`,
                borderRadius: 12,
                flexWrap: "wrap",
                gap: 10,
                opacity: t.estado === "Cancelado" ? 0.72 : 1,
              }}
            >
              <div>
                <p style={{ margin: 0, fontWeight: 700, fontSize: 13.5, color: C.ink }}>
                  {fmtDateWithWeekday(t.fecha, true)} - {t.hora}
                </p>
                <p style={{ margin: "2px 0 0", fontSize: 12.5, color: C.slate }}>
                  {t.tipo} ·{" "}
                  <span style={{ color: valido ? C.primaryDark : C.coral, fontWeight: 600 }}>
                    {valido ? "Cuenta como sesión" : "No cuenta por defecto"}
                  </span>
                </p>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                <Badge estado={t.estado}>{t.estado}</Badge>
                {onChangeTurnoEstado && (
                  <select
                    aria-label="Cambiar estado del turno"
                    value={t.estado}
                    onChange={(e) => onChangeTurnoEstado(t.id, e.target.value)}
                    style={{
                      ...inputStyle,
                      width: "auto",
                      padding: "5px 9px",
                      fontSize: 12,
                    }}
                  >
                    <option value="Confirmado">Programado / Confirmado</option>
                    <option value="Realizado">Asistió / Realizado</option>
                    <option value="Pendiente">Pendiente</option>
                    <option value="Ausente">Ausente</option>
                    <option value="Cancelado">Cancelado</option>
                  </select>
                )}
              </div>
            </div>
          );
        })}
        {sortedTurnos.length === 0 && <EmptyPanel text="Sin turnos registrados para este período." />}
      </div>
    </div>
  );
}

function FacturacionTabPaciente({ facturas, onNueva, onEdit, onDelete }) {
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16, flexWrap: "wrap", gap: 10 }}>
        <h4 className="kf-display" style={{ margin: 0, fontSize: 15, color: C.ink }}>
          Facturación asignada ({facturas.length})
        </h4>
        <button
          type="button"
          onClick={onNueva}
          className="kf-focus"
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            background: C.primary,
            color: "#fff",
            border: "none",
            padding: "8px 14px",
            borderRadius: 9,
            fontSize: 13,
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          <Plus size={14} /> Nueva factura
        </button>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {facturas.map((f) => (
          <div
            key={f.id}
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              padding: "12px 16px",
              background: C.surface,
              border: `1px solid ${C.border}`,
              borderRadius: 12,
              flexWrap: "wrap",
              gap: 8,
            }}
          >
            <div>
              <p style={{ margin: 0, fontWeight: 600, fontSize: 13.5, color: C.ink }}>
                Mes {f.mes} · {f.sesiones} {f.sesiones === 1 ? "sesión" : "sesiones"}
                {f.valorSesion > 0 ? ` × ${fmtMoney(f.valorSesion)}` : ""}
              </p>
              <p style={{ margin: "2px 0 0", fontSize: 12.5, color: C.ink, fontWeight: 600 }}>
                Total: {fmtMoney(f.importe)}
              </p>
              {f.fechasSesiones && (
                <p style={{ margin: "2px 0 0", fontSize: 12, color: C.slate }}>
                  Fechas: {f.fechasSesiones}
                </p>
              )}
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <Badge estado={f.estado}>{f.estado}</Badge>
              <IconBtn icon={Pencil} label="Editar" onClick={() => onEdit(f)} />
              <IconBtn icon={Trash2} label="Eliminar" onClick={() => onDelete(f)} tone="danger" />
            </div>
          </div>
        ))}
        {facturas.length === 0 && <EmptyPanel text="Sin registros de facturación para este paciente." />}
      </div>
    </div>
  );
}

function DocumentosGrid({ items, emptyText, icon: Icon, iconColor, onNuevo, newLabel, onDownload, onDelete }) {
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16, flexWrap: "wrap", gap: 10 }}>
        <h4 className="kf-display" style={{ margin: 0, fontSize: 15, color: C.ink }}>
          Registros ({items.length})
        </h4>
        <button
          type="button"
          onClick={onNuevo}
          className="kf-focus"
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            background: C.primary,
            color: "#fff",
            border: "none",
            padding: "8px 14px",
            borderRadius: 9,
            fontSize: 13,
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          <Plus size={14} /> {newLabel}
        </button>
      </div>
      {items.length === 0 ? (
        <EmptyPanel text={emptyText} />
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))", gap: 12 }}>
          {items.map((item) => (
            <div
              key={item.id}
              style={{
                background: C.surface,
                border: `1px solid ${C.border}`,
                borderRadius: 12,
                padding: 14,
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
              }}
            >
              <div style={{ display: "flex", alignItems: "flex-start", gap: 10, marginBottom: 10 }}>
                <Icon size={20} color={iconColor} style={{ flexShrink: 0, marginTop: 2 }} />
                <div>
                  <p style={{ margin: 0, fontWeight: 600, fontSize: 13.5, color: C.ink }}>{item.titulo}</p>
                  <span style={{ fontSize: 11.5, color: C.slate }}>
                    {fmtDate(item.fecha)} · {item.categoria || item.tipo}
                  </span>
                  {item.nota && <p style={{ margin: "4px 0 0", fontSize: 12, color: C.inkSoft }}>{item.nota}</p>}
                </div>
              </div>
              <div style={{ display: "flex", justifyContent: "flex-end", gap: 6, borderTop: `1px solid ${C.border}`, paddingTop: 8 }}>
                <IconBtn icon={Download} label="Descargar" onClick={() => onDownload(item)} />
                <IconBtn icon={Trash2} label="Eliminar" onClick={() => onDelete(item)} tone="danger" />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function InformesTab({ onNuevo }) {
  return (
    <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 14, padding: 20 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14, flexWrap: "wrap", gap: 10 }}>
        <div>
          <h4 className="kf-display" style={{ margin: 0, fontSize: 15, color: C.ink }}>
            Informes clínicos del paciente
          </h4>
          <p style={{ margin: 0, fontSize: 12.5, color: C.slate }}>
            Generá o exportá reportes oficiales para obra social o alta médica.
          </p>
        </div>
        <button
          type="button"
          onClick={onNuevo}
          className="kf-focus"
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            background: C.primary,
            color: "#fff",
            border: "none",
            padding: "8px 14px",
            borderRadius: 9,
            fontSize: 13,
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          <Plus size={14} /> Generar informe
        </button>
      </div>
      <p style={{ fontSize: 13, color: C.inkSoft, margin: 0 }}>
        Hacé clic en <b>&quot;Generar informe&quot;</b> para crear un documento médico listo para imprimir o guardar en PDF con los datos de este paciente.
      </p>
    </div>
  );
}

export function PatientDetail({
  currentUser,
  patient,
  onBack,
  evoluciones,
  archivos,
  estudios,
  turnos,
  facturas,
  pacientes,
  onUpdatePatient,
  onSaveEvolucion,
  onDeleteEvolucion,
  onSaveFactura,
  onDeleteFactura,
  onChangeTurnoEstado,
  onAddDocumento,
  onDeleteDocumento,
  onDownloadDocumento,
  pushToast,
  obrasSociales,
  onAddObraSocialPropia,
  patientConfig = DEFAULT_PATIENT_CONFIG,
}) {
  const visibleTabs = patientConfig.visibleTabs || DEFAULT_PATIENT_CONFIG.visibleTabs;
  const [tab, setTab] = useState(visibleTabs[0] || "Información General");
  const activeTab = visibleTabs.includes(tab) ? tab : visibleTabs[0] || "Información General";

  const [modalFactura, setModalFactura] = useState(null);
  const [modalDocumento, setModalDocumento] = useState(null);
  const [modalEditarPaciente, setModalEditarPaciente] = useState(false);
  const [modalEvolucion, setModalEvolucion] = useState(null);
  const [modalInformeLocal, setModalInformeLocal] = useState(false);

  return (
    <div className="kf-anim">
      <button
        type="button"
        onClick={onBack}
        className="kf-focus"
        style={{
          display: "flex",
          alignItems: "center",
          gap: 6,
          background: "none",
          border: "none",
          color: C.slate,
          cursor: "pointer",
          fontSize: 13.5,
          marginBottom: 12,
        }}
      >
        <ArrowLeft size={15} /> Volver a mis pacientes
      </button>

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20, flexWrap: "wrap", gap: 16 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: 14,
              background: patient.avatarColor,
              color: "#fff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontWeight: 700,
              fontSize: 19,
            }}
          >
            {patient.nombre[0]}
            {patient.apellido[0]}
          </div>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
              <h1 className="kf-display" style={{ fontSize: 21, fontWeight: 700, margin: 0, color: C.ink }}>
                {patient.nombre} {patient.apellido}
              </h1>
              <Badge estado={patient.estado}>{patient.estado}</Badge>
              <SesionesBadge
                realizadas={patient.sesionesRealizadas}
                autorizadas={patient.sesionesAutorizadas}
                vencimientoOrden={patient.vencimientoOrden}
              />
            </div>
            <p style={{ margin: "3px 0 0", fontSize: 13, color: C.slate }}>
              {patient.diagnostico || "Sin diagnóstico"} · {calcAge(patient.fechaNacimiento)} años · {patient.obraSocial} (N° {patient.numeroAfiliado || "-"})
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setModalEditarPaciente(true)}
          className="kf-focus"
          style={{
            display: "flex",
            alignItems: "center",
            gap: 7,
            padding: "8px 14px",
            borderRadius: 9,
            border: `1px solid ${C.border}`,
            background: C.surface,
            color: C.inkSoft,
            cursor: "pointer",
            fontSize: 13,
            fontWeight: 600,
          }}
        >
          <Pencil size={15} /> Editar datos
        </button>
      </div>

      <div style={{ display: "flex", gap: 4, borderBottom: `1px solid ${C.border}`, marginBottom: 22, overflowX: "auto", maxWidth: "100%" }}>
        {visibleTabs.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className="kf-focus"
            style={{
              padding: "10px 14px",
              background: "none",
              border: "none",
              cursor: "pointer",
              whiteSpace: "nowrap",
              fontSize: 13.5,
              fontWeight: 600,
              color: activeTab === t ? C.primary : C.slate,
              borderBottom: activeTab === t ? `2px solid ${C.primary}` : "2px solid transparent",
            }}
          >
            {t === "Turnos" ? "Turnos / Fechas" : t}
          </button>
        ))}
      </div>

      {activeTab === "Información General" && (
        <InfoGeneral
          p={patient}
          patientConfig={patientConfig}
          validTurnosCount={countValidTurnos(turnos)}
          onUpdatePatient={onUpdatePatient}
          pushToast={pushToast}
        />
      )}
      {activeTab === "Mapa de Dolor" && (
        <MapaDolorTab
          key={patient.id}
          patient={patient}
          onUpdatePatient={onUpdatePatient}
          pushToast={pushToast}
        />
      )}
      {activeTab === "Evoluciones" && (
        <EvolucionesTab
          evoluciones={evoluciones}
          onNueva={() => setModalEvolucion({ type: "crear" })}
          onEdit={(evo) => setModalEvolucion({ type: "editar", evo })}
          onDelete={(evoId) => onDeleteEvolucion(patient.id, evoId)}
        />
      )}
      {activeTab === "Turnos" && (
        <TurnosTabPaciente turnos={turnos} onChangeTurnoEstado={onChangeTurnoEstado} />
      )}
      {activeTab === "Facturación" && (
        <FacturacionTabPaciente
          facturas={facturas}
          onNueva={() => setModalFactura({ type: "crear" })}
          onEdit={(f) => setModalFactura({ type: "editar", factura: f })}
          onDelete={(f) => setModalFactura({ type: "eliminar", factura: f })}
        />
      )}
      {activeTab === "Archivos" && (
        <DocumentosGrid
          items={archivos}
          emptyText="Todavía no se subieron archivos generales para este paciente."
          icon={FolderOpen}
          iconColor={C.primary}
          newLabel="Subir archivo"
          onNuevo={() => setModalDocumento("archivo")}
          onDownload={onDownloadDocumento}
          onDelete={(doc) => onDeleteDocumento(patient.id, "archivo", doc)}
        />
      )}
      {activeTab === "Estudios" && (
        <DocumentosGrid
          items={estudios}
          emptyText="No hay estudios (radiografías, resonancias, etc.) cargados para este paciente."
          icon={ImageIcon}
          iconColor={C.blue}
          newLabel="Agregar estudio"
          onNuevo={() => setModalDocumento("estudio")}
          onDownload={onDownloadDocumento}
          onDelete={(doc) => onDeleteDocumento(patient.id, "estudio", doc)}
        />
      )}
      {activeTab === "Informes" && <InformesTab onNuevo={() => setModalInformeLocal(true)} />}

      {modalEditarPaciente && (
        <PatientFormModal
          initial={patient}
          obrasSociales={obrasSociales}
          onAddObraSocialPropia={onAddObraSocialPropia}
          patientConfig={patientConfig}
          onClose={() => setModalEditarPaciente(false)}
          onSave={async (updated) => {
            await onUpdatePatient(updated);
            setModalEditarPaciente(false);
          }}
        />
      )}

      {modalEvolucion && (
        <EvolucionFormModal
          initial={modalEvolucion.type === "editar" ? modalEvolucion.evo : null}
          patient={patient}
          onClose={() => setModalEvolucion(null)}
          onSave={async (evoData) => {
            await onSaveEvolucion(patient.id, evoData, modalEvolucion.type === "editar");
            setModalEvolucion(null);
          }}
        />
      )}

      {(modalFactura?.type === "crear" || modalFactura?.type === "editar") && (
        <FacturaFormModal
          initial={modalFactura.type === "editar" ? modalFactura.factura : null}
          pacientes={pacientes}
          turnos={turnos}
          defaultPatientId={patient.id}
          onClose={() => setModalFactura(null)}
          onSave={async (fData) => {
            await onSaveFactura(fData, modalFactura.type === "editar");
            setModalFactura(null);
          }}
        />
      )}

      {modalFactura?.type === "eliminar" && (
        <Modal title="Eliminar factura" onClose={() => setModalFactura(null)} width={400}>
          <p style={{ fontSize: 14, color: C.inkSoft, marginBottom: 20 }}>
            ¿Confirmás que querés eliminar la factura del mes <b>{modalFactura.factura.mes}</b> por <b>{fmtMoney(modalFactura.factura.importe)}</b>?
          </p>
          <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
            <button
              type="button"
              onClick={() => setModalFactura(null)}
              style={{ padding: "9px 16px", borderRadius: 9, border: `1px solid ${C.border}`, background: C.surface, cursor: "pointer", fontSize: 13.5 }}
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={async () => {
                await onDeleteFactura(modalFactura.factura.id);
                setModalFactura(null);
              }}
              style={{ padding: "9px 16px", borderRadius: 9, border: "none", background: C.coral, color: "#fff", cursor: "pointer", fontSize: 13.5, fontWeight: 600 }}
            >
              Eliminar
            </button>
          </div>
        </Modal>
      )}

      {modalDocumento && (
        <DocumentoFormModal
          tipo={modalDocumento}
          onClose={() => setModalDocumento(null)}
          onSave={async (doc) => {
            await onAddDocumento(patient.id, modalDocumento, doc);
            setModalDocumento(null);
          }}
        />
      )}

      {modalInformeLocal && (
        <Modal title={`Informe Clínico — ${patient.nombre} ${patient.apellido}`} onClose={() => setModalInformeLocal(false)} width={560}>
          <div
            className="printable-area"
            style={{ border: `1px solid ${C.border}`, borderRadius: 10, padding: 20, background: C.surfaceAlt, fontSize: 13.5, lineHeight: 1.7 }}
          >
            <p style={{ margin: 0, fontWeight: 700, fontSize: 16 }}>Informe para Obra Social / Alta Médica</p>
            <p style={{ margin: "2px 0 14px", color: C.slate, fontSize: 12.5 }}>
              Emitido el {fmtDate(getTodayISO())} por {currentUser.nombre} ({currentUser.matricula})
            </p>
            <p><b>Paciente:</b> {patient.nombre} {patient.apellido} — DNI {patient.dni || "-"}</p>
            <p><b>Obra social:</b> {patient.obraSocial} (N° {patient.numeroAfiliado || "-"})</p>
            <p><b>Diagnóstico:</b> {patient.diagnostico || "-"}</p>
            <p><b>Sesiones realizadas:</b> {patient.sesionesRealizadas}</p>
            <p style={{ color: C.slate, fontStyle: "italic", marginTop: 14, marginBottom: 0 }}>
              Documento médico generado desde Kinesys.
            </p>
          </div>
          <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 16 }} className="no-print">
            <button
              type="button"
              onClick={() => setModalInformeLocal(false)}
              style={{ padding: "9px 16px", borderRadius: 9, border: `1px solid ${C.border}`, background: C.surface, cursor: "pointer", fontSize: 13.5 }}
            >
              Cerrar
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
                border: "none",
                background: C.primary,
                color: "#fff",
                cursor: "pointer",
                fontSize: 13.5,
                fontWeight: 600,
              }}
            >
              <Download size={15} /> Exportar / Imprimir PDF
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
