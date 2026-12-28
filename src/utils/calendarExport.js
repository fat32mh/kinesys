// Utilidades para exportar turnos a Google Calendar (1 evento por link o múltiples vía archivo .ics RFC 5545)

function pad2(n) {
  return String(n).padStart(2, "0");
}

function addMinutesToTime(fechaISO, horaStr, minutesToAdd = 45) {
  const [y, m, d] = (fechaISO || "").split("-").map(Number);
  const [hh, mm] = (horaStr || "09:00").split(":").map(Number);
  const start = new Date(y, (m || 1) - 1, d || 1, hh || 9, mm || 0, 0);
  const end = new Date(start.getTime() + minutesToAdd * 60000);
  return { start, end };
}

function toIcsLocalStamp(date) {
  return (
    `${date.getFullYear()}${pad2(date.getMonth() + 1)}${pad2(date.getDate())}` +
    `T${pad2(date.getHours())}${pad2(date.getMinutes())}00`
  );
}

function toIcsUtcStamp(date = new Date()) {
  return (
    `${date.getUTCFullYear()}${pad2(date.getUTCMonth() + 1)}${pad2(date.getUTCDate())}` +
    `T${pad2(date.getUTCHours())}${pad2(date.getUTCMinutes())}${pad2(date.getUTCSeconds())}Z`
  );
}

function escapeIcsText(str) {
  return String(str || "")
    .replace(/\\/g, "\\\\")
    .replace(/\r?\n/g, "\\n")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;");
}

export function buildGoogleCalendarEventUrl(turno, paciente) {
  const { start, end } = addMinutesToTime(turno.fecha, turno.hora, 45);
  const nombre = paciente ? `${paciente.nombre} ${paciente.apellido}` : "Paciente";
  const title = `Kinesiología: ${nombre} (${turno.tipo || "Sesión"})`;
  const detailsParts = [
    `Paciente: ${nombre}`,
    paciente?.obraSocial ? `Obra social: ${paciente.obraSocial}` : "",
    paciente?.diagnostico ? `Diagnóstico: ${paciente.diagnostico}` : "",
    `Tipo: ${turno.tipo || "Sesión"}`,
    `Estado: ${turno.estado || "Confirmado"}`,
    "Agendado desde Kinesys",
  ].filter(Boolean);

  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: title,
    dates: `${toIcsLocalStamp(start)}/${toIcsLocalStamp(end)}`,
    details: detailsParts.join("\n"),
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function buildTurnosIcs(turnos, pacientes) {
  const dtstamp = toIcsUtcStamp(new Date());
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Kinesys//Agenda Kinesiologia//ES",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "X-WR-CALNAME:Turnos Kinesys",
  ];

  for (const t of turnos) {
    if (!t.fecha) continue;
    const p = pacientes.find((x) => x.id === t.pacienteId);
    const nombre = p ? `${p.nombre} ${p.apellido}` : "Paciente";
    const { start, end } = addMinutesToTime(t.fecha, t.hora, 45);
    const summary = `Kinesiología: ${nombre} (${t.tipo || "Sesión"})`;
    const details = [
      `Paciente: ${nombre}`,
      p?.obraSocial ? `Obra social: ${p.obraSocial}` : "",
      p?.diagnostico ? `Diagnóstico: ${p.diagnostico}` : "",
      `Tipo: ${t.tipo || "Sesión"}`,
      `Estado: ${t.estado || "Confirmado"}`,
      "Sincronizado desde Kinesys",
    ]
      .filter(Boolean)
      .join("\n");

    lines.push(
      "BEGIN:VEVENT",
      `UID:kinesys-turno-${t.id}@kinesys.app`,
      `DTSTAMP:${dtstamp}`,
      `DTSTART:${toIcsLocalStamp(start)}`,
      `DTEND:${toIcsLocalStamp(end)}`,
      `SUMMARY:${escapeIcsText(summary)}`,
      `DESCRIPTION:${escapeIcsText(details)}`,
      "END:VEVENT"
    );
  }

  lines.push("END:VCALENDAR");
  return `${lines.join("\r\n")}\r\n`;
}

export function downloadTurnosIcs(turnos, pacientes, filename = "turnos-kinesys.ics") {
  const icsContent = buildTurnosIcs(turnos, pacientes);
  const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
