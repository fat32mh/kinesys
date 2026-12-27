import { C } from "../theme/tokens";

const DIAS_CORTO = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];

export function getTodayISO() {
  return new Date().toISOString().slice(0, 10);
}

export const TODAY = getTodayISO();

export function addDays(dateStr, days) {
  const d = new Date(`${dateStr}T12:00:00`);
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export function calcAge(fechaNacimiento) {
  if (!fechaNacimiento) return "-";
  const bd = new Date(`${fechaNacimiento}T12:00:00`);
  if (Number.isNaN(bd.getTime())) return "-";
  const now = new Date();
  let age = now.getFullYear() - bd.getFullYear();
  const m = now.getMonth() - bd.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < bd.getDate())) age--;
  return age;
}

export function fmtDate(iso) {
  if (!iso || iso === "-") return "-";
  const parts = iso.split("-");
  if (parts.length !== 3) return iso;
  const [y, m, d] = parts;
  return `${d}/${m}/${y}`;
}

export function fmtDateWithWeekday(iso, includeYear = true) {
  if (!iso || iso === "-") return "-";
  const parts = iso.split("-");
  if (parts.length !== 3) return iso;
  const d = new Date(`${iso}T12:00:00`);
  if (Number.isNaN(d.getTime())) return fmtDate(iso);
  const weekday = DIAS_CORTO[d.getDay()];
  const [y, m, day] = parts;
  return includeYear ? `${weekday} ${day}/${m}/${y}` : `${weekday} ${day}/${m}`;
}

export function isTurnoValidoParaSesion(turno) {
  if (!turno) return false;
  return turno.estado !== "Cancelado" && turno.estado !== "Ausente";
}

export function countValidTurnos(turnos = []) {
  return turnos.filter(isTurnoValidoParaSesion).length;
}

export function fmtMoney(n) {
  return Number(n || 0).toLocaleString("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  });
}

export function estadoStyle(estado) {
  const map = {
    Activo: { bg: C.primaryLight, fg: C.primaryDark },
    Alta: { bg: C.blueBg, fg: C.blue },
    Suspendido: { bg: C.coralBg, fg: C.coral },
    Confirmado: { bg: C.primaryLight, fg: C.primaryDark },
    Pendiente: { bg: C.amberBg, fg: C.amber },
    Realizado: { bg: C.blueBg, fg: C.blue },
    Ausente: { bg: C.coralBg, fg: C.coral },
    Cancelado: { bg: C.surfaceAlt, fg: C.slate },
    Facturado: { bg: C.primaryLight, fg: C.primaryDark },
  };
  return map[estado] || { bg: C.surfaceAlt, fg: C.slate };
}
