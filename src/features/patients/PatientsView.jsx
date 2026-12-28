import { lazy, Suspense, useMemo, useState } from "react";
import {
  CalendarPlus,
  ClipboardList,
  FilePlus2,
  FileSpreadsheet,
  Filter,
  MapPin,
  Pencil,
  Phone,
  Plus,
  Search,
  ShieldCheck,
  Stethoscope,
  Trash2,
  Users,
} from "lucide-react";
import { C, inputStyle } from "../../theme/tokens";
import { DEFAULT_PATIENT_CONFIG } from "../../data/patientConfig";
import { calcAge, estadoStyle, fmtDate, getTodayISO } from "../../utils/formatters";
import { Badge, EmptyPanel, Field, IconBtn, Modal } from "../../components/ui";
import { PatientFormModal } from "./PatientFormModal";
import { EvolucionFormModal } from "./EvolucionFormModal";
import { SesionesBadge } from "./SesionesControl";

const ImportPatientsModal = lazy(() =>
  import("./ImportPatientsModal").then((m) => ({ default: m.ImportPatientsModal }))
);

function TurnoRapidoModal({ patient, onClose, onSave }) {
  const [f, setF] = useState({ fecha: getTodayISO(), hora: "10:00", tipo: "Control" });
  return (
    <Modal title={`Nuevo turno — ${patient.nombre} ${patient.apellido}`} onClose={onClose} width={420}>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          await onSave(f);
        }}
      >
        <Field label="Fecha">
          <input type="date" style={inputStyle} value={f.fecha} onChange={(e) => setF({ ...f, fecha: e.target.value })} />
        </Field>
        <Field label="Hora">
          <input type="time" style={inputStyle} value={f.hora} onChange={(e) => setF({ ...f, hora: e.target.value })} />
        </Field>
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

function PatientRow({ p, onOpen, onEdit, onDelete, onNuevaEvolucion, onNuevoTurno }) {
  return (
    <div
      className="kf-anim kf-patient-row"
      style={{
        background: C.surface,
        border: `1px solid ${C.border}`,
        borderRadius: 13,
        padding: 16,
        display: "grid",
        gridTemplateColumns: "auto 1fr auto",
        gap: 16,
        alignItems: "center",
        borderLeft: `4px solid ${estadoStyle(p.estado).fg}`,
      }}
    >
      <div
        style={{
          width: 42,
          height: 42,
          borderRadius: 11,
          background: p.avatarColor,
          color: "#fff",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontWeight: 700,
          fontSize: 15,
          flexShrink: 0,
        }}
      >
        {p.nombre[0]}
        {p.apellido[0]}
      </div>

      <div style={{ minWidth: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 6 }}>
          <button
            type="button"
            onClick={() => onOpen(p.id)}
            className="kf-focus kf-display"
            style={{
              border: "none",
              background: "none",
              padding: 0,
              cursor: "pointer",
              fontSize: 15.5,
              fontWeight: 700,
              color: C.ink,
              textAlign: "left",
            }}
          >
            {p.nombre} {p.apellido}
          </button>
          <Badge estado={p.estado}>{p.estado}</Badge>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: "4px 16px", fontSize: 12.5, color: C.inkSoft, marginBottom: 8 }}>
          {p.fechaNacimiento && (
            <span>
              {calcAge(p.fechaNacimiento)} años · Nac. {fmtDate(p.fechaNacimiento)}
            </span>
          )}
          {p.dni && <span>DNI {p.dni}</span>}
          {p.telefono && (
            <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
              <Phone size={12} /> {p.telefono}
            </span>
          )}
          {p.domicilio && (
            <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
              <MapPin size={12} /> {p.domicilio}
            </span>
          )}
        </div>

        {p.diagnostico && (
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
            <Stethoscope size={13} color={C.slate} />
            <span style={{ fontSize: 13, color: C.ink, fontWeight: 500 }}>{p.diagnostico}</span>
          </div>
        )}

        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 10,
              background: C.primaryLight,
              borderRadius: 9,
              padding: "6px 12px",
              flexWrap: "wrap",
            }}
          >
            <ShieldCheck size={14} color={C.primaryDark} />
            <span style={{ fontSize: 12.5, fontWeight: 700, color: C.primaryDark }}>{p.obraSocial}</span>
            <span style={{ width: 1, height: 12, background: C.primarySoft }} />
            <span style={{ fontSize: 12.5, color: C.primaryDark }}>
              N° afiliado: <b>{p.numeroAfiliado || "-"}</b>
            </span>
          </div>
          <SesionesBadge
            realizadas={p.sesionesRealizadas}
            autorizadas={p.sesionesAutorizadas}
            vencimientoOrden={p.vencimientoOrden}
          />
        </div>
      </div>

      <div className="kf-patient-actions" style={{ display: "flex", flexDirection: "column", gap: 6, alignItems: "flex-end" }}>
        <div style={{ display: "flex", gap: 6 }}>
          <IconBtn icon={ClipboardList} label="Ver historia clínica" onClick={() => onOpen(p.id)} tone="primary" />
          <IconBtn icon={FilePlus2} label="Nueva evolución" onClick={() => onNuevaEvolucion(p)} />
          <IconBtn icon={CalendarPlus} label="Nuevo turno" onClick={() => onNuevoTurno(p)} />
          <IconBtn icon={Pencil} label="Editar paciente" onClick={() => onEdit(p)} />
          <IconBtn icon={Trash2} label="Eliminar" onClick={() => onDelete(p)} tone="danger" />
        </div>
      </div>
    </div>
  );
}

export function PatientsView({
  pacientes,
  onCreatePatient,
  onImportPatients,
  onUpdatePatient,
  onDeletePatient,
  obrasSociales,
  onAddObraSocialPropia,
  patientConfig = DEFAULT_PATIENT_CONFIG,
  openPatient,
  onAddEvolucion,
  onNuevoTurnoPaciente,
}) {
  const [query, setQuery] = useState("");
  const [filtroOS, setFiltroOS] = useState("Todas");
  const [filtroEstado, setFiltroEstado] = useState("Todos");
  const [showFilters, setShowFilters] = useState(false);
  const [modal, setModal] = useState(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return pacientes.filter((p) => {
      const matchQ =
        !q ||
        [p.nombre, p.apellido, p.dni, p.telefono, p.obraSocial, p.numeroAfiliado]
          .join(" ")
          .toLowerCase()
          .includes(q);
      const matchOS = filtroOS === "Todas" || p.obraSocial === filtroOS;
      const matchEstado = filtroEstado === "Todos" || p.estado === filtroEstado;
      return matchQ && matchOS && matchEstado;
    });
  }, [pacientes, query, filtroOS, filtroEstado]);

  return (
    <div className="kf-anim">
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 4, flexWrap: "wrap", gap: 10 }}>
        <div>
          <h1 className="kf-display" style={{ fontSize: 22, fontWeight: 700, color: C.ink, margin: "0 0 3px" }}>
            Mis pacientes
          </h1>
          <p style={{ color: C.slate, fontSize: 13.5, margin: 0 }}>
            {filtered.length} de {pacientes.length} pacientes registrados
          </p>
        </div>

        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button
            type="button"
            onClick={() => setModal({ type: "importar" })}
            className="kf-focus"
            style={{
              display: "flex",
              alignItems: "center",
              gap: 7,
              background: C.surface,
              color: C.primaryDark,
              border: `1px solid ${C.border}`,
              padding: "10px 14px",
              borderRadius: 10,
              fontWeight: 600,
              fontSize: 13.5,
              cursor: "pointer",
            }}
          >
            <FileSpreadsheet size={16} color={C.primary} /> Importar Excel / CSV
          </button>

          <button
            type="button"
            onClick={() => setModal({ type: "nuevo" })}
            className="kf-focus"
            style={{
              display: "flex",
              alignItems: "center",
              gap: 7,
              background: C.primary,
              color: "#fff",
              border: "none",
              padding: "10px 16px",
              borderRadius: 10,
              fontWeight: 600,
              fontSize: 13.5,
              cursor: "pointer",
            }}
          >
            <Plus size={16} /> Nuevo paciente
          </button>
        </div>
      </div>

      <div style={{ display: "flex", gap: 10, margin: "18px 0 14px", flexWrap: "wrap" }}>
        <div style={{ position: "relative", flex: 1, minWidth: 200 }}>
          <Search size={16} style={{ position: "absolute", left: 12, top: 11, color: C.slate }} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar por nombre, apellido, DNI, teléfono..."
            className="kf-focus"
            style={{ ...inputStyle, paddingLeft: 36 }}
          />
        </div>
        <button
          type="button"
          onClick={() => setShowFilters(!showFilters)}
          className="kf-focus"
          style={{
            display: "flex",
            alignItems: "center",
            gap: 7,
            padding: "9px 14px",
            borderRadius: 9,
            border: `1px solid ${C.border}`,
            background: showFilters ? C.primaryLight : C.surface,
            color: showFilters ? C.primaryDark : C.inkSoft,
            cursor: "pointer",
            fontSize: 13.5,
            fontWeight: 500,
          }}
        >
          <Filter size={15} /> Filtros
        </button>
      </div>

      {showFilters && (
        <div className="kf-anim" style={{ display: "flex", gap: 10, marginBottom: 16, flexWrap: "wrap" }}>
          <select value={filtroOS} onChange={(e) => setFiltroOS(e.target.value)} className="kf-focus" style={{ ...inputStyle, width: "100%", maxWidth: 180 }}>
            <option>Todas</option>
            {obrasSociales.map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
          <select value={filtroEstado} onChange={(e) => setFiltroEstado(e.target.value)} className="kf-focus" style={{ ...inputStyle, width: "100%", maxWidth: 160 }}>
            <option>Todos</option>
            <option>Activo</option>
            <option>Alta</option>
            <option>Suspendido</option>
          </select>
        </div>
      )}

      {filtered.length === 0 ? (
        <EmptyPanel icon={Users} text="No se encontraron pacientes con esos criterios." />
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {filtered.map((p) => (
            <PatientRow
              key={p.id}
              p={p}
              onOpen={openPatient}
              onEdit={(pt) => setModal({ type: "editar", patient: pt })}
              onDelete={(pt) => setModal({ type: "eliminar", patient: pt })}
              onNuevaEvolucion={(pt) => setModal({ type: "evolucion", patient: pt })}
              onNuevoTurno={(pt) => setModal({ type: "turno", patient: pt })}
            />
          ))}
        </div>
      )}

      {modal?.type === "eliminar" && (
        <Modal title="Eliminar paciente" onClose={() => setModal(null)} width={420}>
          <p style={{ fontSize: 14, color: C.inkSoft, marginBottom: 20 }}>
            ¿Confirmás que querés eliminar a <b>{modal.patient.nombre} {modal.patient.apellido}</b>? Esta acción no se puede deshacer.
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
                await onDeletePatient(modal.patient);
                setModal(null);
              }}
              style={{ padding: "9px 16px", borderRadius: 9, border: "none", background: C.coral, color: "#fff", cursor: "pointer", fontSize: 13.5, fontWeight: 600 }}
            >
              Eliminar
            </button>
          </div>
        </Modal>
      )}

      {(modal?.type === "editar" || modal?.type === "nuevo") && (
        <PatientFormModal
          initial={modal.type === "editar" ? modal.patient : null}
          obrasSociales={obrasSociales}
          onAddObraSocialPropia={onAddObraSocialPropia}
          patientConfig={patientConfig}
          onClose={() => setModal(null)}
          onSave={async (data) => {
            if (modal.type === "editar") {
              await onUpdatePatient(data);
            } else {
              await onCreatePatient(data);
            }
            setModal(null);
          }}
        />
      )}

      {modal?.type === "evolucion" && (
        <EvolucionFormModal
          patient={modal.patient}
          onClose={() => setModal(null)}
          onSave={async (evoData) => {
            await onAddEvolucion(modal.patient.id, evoData, false);
            setModal(null);
          }}
        />
      )}

      {modal?.type === "turno" && (
        <TurnoRapidoModal
          patient={modal.patient}
          onClose={() => setModal(null)}
          onSave={async (turnoData) => {
            await onNuevoTurnoPaciente(modal.patient, turnoData);
            setModal(null);
          }}
        />
      )}

      {modal?.type === "importar" && (
        <Suspense
          fallback={
            <Modal title="Cargando importador..." onClose={() => setModal(null)} width={420}>
              <p style={{ margin: 0, fontSize: 13.5, color: C.slate }}>
                Preparando herramienta de importación Excel / CSV...
              </p>
            </Modal>
          }
        >
          <ImportPatientsModal
            obrasSociales={obrasSociales}
            patientConfig={patientConfig}
            onClose={() => setModal(null)}
            onConfirmImport={onImportPatients}
          />
        </Suspense>
      )}
    </div>
  );
}
