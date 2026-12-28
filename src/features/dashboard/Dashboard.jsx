import {
  CalendarDays,
  CircleDollarSign,
  ClipboardList,
  Clock,
  FileText,
  Receipt,
  TrendingUp,
  Users,
} from "lucide-react";
import { C } from "../../theme/tokens";
import { addDays, fmtDate, fmtMoney, isTurnoValidoParaSesion, TODAY } from "../../utils/formatters";
import { Badge, MiniBars, StatCard } from "../../components/ui";

export function Dashboard({ currentUser, pacientes, turnos, facturas, evolucionesCount, setSection, openPatient }) {
  const activos = pacientes.filter((p) => p.estado === "Activo").length;
  const turnosHoy = turnos
    .filter((t) => t.fecha === TODAY)
    .sort((a, b) => a.hora.localeCompare(b.hora));
  const confirmadosHoy = turnosHoy.filter((t) => t.estado === "Confirmado").length;
  const pendientesHoy = turnosHoy.filter((t) => t.estado === "Pendiente").length;
  const proximos = turnos
    .filter((t) => t.fecha > TODAY)
    .sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora))
    .slice(0, 4);
  const pendFactura = facturas.filter((f) => f.estado === "Pendiente");
  const montoPendiente = pendFactura.reduce((s, f) => s + f.importe, 0);

  const todayDate = new Date(`${TODAY}T12:00:00`);
  const dayOfWeek = todayDate.getDay();
  const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  const weekLabels = ["L", "M", "X", "J", "V", "S", "D"];
  const week = weekLabels.map((label, idx) => {
    const iso = addDays(TODAY, mondayOffset + idx);
    const v = turnos.filter((t) => t.fecha === iso && isTurnoValidoParaSesion(t)).length;
    return { label, v };
  });
  const totalSemana = week.reduce((acc, d) => acc + d.v, 0);

  const firstName = currentUser?.nombre?.split(" ")[1] || currentUser?.nombre || "Profesional";

  return (
    <div className="kf-anim">
      <div style={{ marginBottom: 22 }}>
        <h1 className="kf-display" style={{ fontSize: 23, fontWeight: 700, color: C.ink, margin: "0 0 4px" }}>
          Hola, {firstName}
        </h1>
        <p style={{ color: C.slate, fontSize: 14, margin: 0 }}>Resumen de tu consultorio para hoy.</p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 14, marginBottom: 20 }}>
        <StatCard icon={Users} label="Pacientes totales" value={pacientes.length} sub={`${activos} activos`} tone="primary" />
        <StatCard
          icon={CalendarDays}
          label="Turnos de hoy"
          value={turnosHoy.length}
          sub={`${confirmadosHoy} confirmados · ${pendientesHoy} pendientes`}
          tone="blue"
        />
        <StatCard icon={ClipboardList} label="Evoluciones cargadas" value={evolucionesCount} sub="en historia clínica" tone="primary" />
        <StatCard
          icon={CircleDollarSign}
          label="Facturación pendiente"
          value={fmtMoney(montoPendiente)}
          sub={`${pendFactura.length} registros`}
          tone="amber"
        />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1.3fr 1fr", gap: 16 }} className="kf-grid-2col">
        <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 14, padding: 20 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14, flexWrap: "wrap", gap: 8 }}>
            <h3 className="kf-display" style={{ fontSize: 15.5, fontWeight: 600, margin: 0, color: C.ink }}>
              Sesiones esta semana
            </h3>
            <span style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 12.5, color: C.primary, fontWeight: 600 }}>
              <TrendingUp size={14} /> {totalSemana} {totalSemana === 1 ? "sesión" : "sesiones"} esta semana
            </span>
          </div>
          <MiniBars data={week} />

          <h3 className="kf-display" style={{ fontSize: 15.5, fontWeight: 600, margin: "22px 0 10px", color: C.ink }}>
            Turnos de hoy
          </h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {turnosHoy.length === 0 && <p style={{ color: C.slate, fontSize: 13.5, margin: 0 }}>No hay turnos agendados para hoy.</p>}
            {turnosHoy.map((t) => {
              const p = pacientes.find((x) => x.id === t.pacienteId);
              if (!p) return null;
              return (
                <div
                  key={t.id}
                  onClick={() => openPatient(p.id)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "10px 12px",
                    border: `1px solid ${C.border}`,
                    borderRadius: 10,
                    cursor: "pointer",
                    gap: 8,
                    flexWrap: "wrap",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <span style={{ fontSize: 13, fontWeight: 700, color: C.primary, width: 48 }}>{t.hora}</span>
                    <span style={{ fontSize: 13.5, fontWeight: 600, color: C.ink }}>
                      {p.nombre} {p.apellido}
                    </span>
                    <span style={{ fontSize: 12.5, color: C.slate }}>· {t.tipo}</span>
                  </div>
                  <Badge estado={t.estado}>{t.estado}</Badge>
                </div>
              );
            })}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 14, padding: 20 }}>
            <h3 className="kf-display" style={{ fontSize: 15.5, fontWeight: 600, margin: "0 0 12px", color: C.ink }}>
              Próximas sesiones
            </h3>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {proximos.length === 0 && <p style={{ color: C.slate, fontSize: 13, margin: 0 }}>Sin próximas sesiones agendadas.</p>}
              {proximos.map((t) => {
                const p = pacientes.find((x) => x.id === t.pacienteId);
                if (!p) return null;
                return (
                  <div key={t.id} onClick={() => openPatient(p.id)} style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }}>
                    <div
                      style={{
                        width: 30,
                        height: 30,
                        borderRadius: 8,
                        background: C.surfaceAlt,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: C.slate,
                        flexShrink: 0,
                      }}
                    >
                      <Clock size={14} />
                    </div>
                    <div style={{ lineHeight: 1.3 }}>
                      <p style={{ margin: 0, fontSize: 13.5, fontWeight: 600, color: C.ink }}>
                        {p.nombre} {p.apellido}
                      </p>
                      <p style={{ margin: 0, fontSize: 12, color: C.slate }}>
                        {fmtDate(t.fecha)} · {t.hora}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 14, padding: 20 }}>
            <h3 className="kf-display" style={{ fontSize: 15.5, fontWeight: 600, margin: "0 0 12px", color: C.ink }}>
              Accesos rápidos
            </h3>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {[
                { icon: Users, label: "Ver mis pacientes", action: () => setSection("patients") },
                { icon: CalendarDays, label: "Ver agenda de turnos", action: () => setSection("turnos") },
                { icon: Receipt, label: "Revisar facturación pendiente", action: () => setSection("facturacion") },
                { icon: FileText, label: "Generar un informe", action: () => setSection("informes") },
              ].map((a, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={a.action}
                  className="kf-focus"
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    padding: "9px 10px",
                    borderRadius: 9,
                    border: `1px solid ${C.border}`,
                    background: C.surface,
                    cursor: "pointer",
                    fontSize: 13.5,
                    color: C.inkSoft,
                    fontWeight: 500,
                    textAlign: "left",
                  }}
                >
                  <a.icon size={15} color={C.primary} /> {a.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
