import { C } from "../theme/tokens";
import { TODAY, addDays } from "../utils/formatters";

export const USUARIOS_INIT = [
  {
    id: "usr_admin",
    email: "admin@kinesys.app",
    pass: "admin123",
    nombre: "Administrador Kinesys",
    especialidad: "SuperAdmin SaaS",
    matricula: "SaaS-ROOT",
    rol: "superadmin",
    suscripcionActiva: true,
    estadoSuscripcion: "activa",
    vencimientoPago: "2030-12-31",
    montoMensual: 0,
  },
  {
    id: "usr_1",
    email: "pduarte@kinesys.app",
    pass: "123456",
    nombre: "Lic. Pablo Duarte",
    especialidad: "Kinesiólogo",
    matricula: "MP 44210",
    rol: "profesional",
    suscripcionActiva: true,
    estadoSuscripcion: "activa",
    vencimientoPago: addDays(TODAY, 30),
    montoMensual: 25000,
  },
  {
    id: "usr_2",
    email: "mgonzalez@kinesys.app",
    pass: "123456",
    nombre: "Lic. María González",
    especialidad: "Fisioterapeuta",
    matricula: "MP 88122",
    rol: "profesional",
    suscripcionActiva: false,
    estadoSuscripcion: "suspendida",
    vencimientoPago: addDays(TODAY, -5),
    montoMensual: 25000,
  },
];

export const OBRAS_SOCIALES_GLOBALES_INIT = [
  "OSDE",
  "Swiss Medical",
  "IOMA",
  "PAMI",
  "Galeno",
  "Sancor Salud",
  "Medifé",
  "Omint",
  "Particular",
];

export const OBRAS_SOCIALES_PROPIAS_INIT = {
  usr_1: ["OSECAC"],
};

export const PACIENTES_INIT = [
  {
    id: "p1",
    profesionalId: "usr_1",
    nombre: "Marina",
    apellido: "Ferreyra",
    dni: "34.221.980",
    fechaNacimiento: "1989-03-14",
    telefono: "291 455-1023",
    domicilio: "Av. Alem 1245, Bahía Blanca",
    diagnostico: "Lumbalgia crónica L4-L5",
    medicoDerivante: "Dr. Martín López (Traumatólogo)",
    obraSocial: "OSDE",
    numeroAfiliado: "0221459873",
    estado: "Activo",
    contactoEmergencia: "Julián Ferreyra (esposo) · 291 455-0099",
    antecedentes: "Sedentarismo laboral.",
    antecedentesExtra: [
      { id: "ant1", tipo: "Traumatológico", detalle: "Hernia de disco L4-L5 (2021), sin cirugía." },
    ],
    actividadFisica: "Caminatas 3 veces por semana (30 min), pilates 1 vez por semana.",
    medicaciones: "Ibuprofeno 400mg SOS",
    observaciones: "Responde bien a terapia manual + core.",
    ultimaSesion: addDays(TODAY, -3),
    proximaSesion: addDays(TODAY, 2),
    sesionesRealizadas: 8,
    sesionesAutorizadas: 10,
    numeroAutorizacion: "OSDE-88412",
    vencimientoOrden: addDays(TODAY, 25),
    avatarColor: C.primary,
  },
  {
    id: "p2",
    profesionalId: "usr_1",
    nombre: "Ricardo",
    apellido: "Nuñez",
    dni: "22.884.312",
    fechaNacimiento: "1968-11-02",
    telefono: "291 402-7781",
    domicilio: "San Martín 552, Bahía Blanca",
    diagnostico: "Post-quirúrgico rodilla (LCA)",
    medicoDerivante: "Dra. Carolina Paz (Traumatóloga)",
    obraSocial: "IOMA",
    numeroAfiliado: "IOMA-77213",
    estado: "Activo",
    contactoEmergencia: "Laura Nuñez (hija) · 291 402-1120",
    antecedentes: "Buena salud general.",
    antecedentesExtra: [
      { id: "ant2", tipo: "Quirúrgico", detalle: "Reconstrucción de LCA rodilla derecha (05/2026)." },
    ],
    actividadFisica: "Bicicleta fija 20 min diarios, en retorno progresivo a pádel.",
    medicaciones: "Meloxicam 15mg",
    observaciones: "Fase de fortalecimiento, buena adherencia.",
    ultimaSesion: addDays(TODAY, -1),
    proximaSesion: addDays(TODAY, 1),
    sesionesRealizadas: 4,
    sesionesAutorizadas: 10,
    numeroAutorizacion: "IOMA-55109",
    vencimientoOrden: addDays(TODAY, 18),
    avatarColor: C.blue,
  },
];

export const EVOLUCIONES_INIT = {
  p1: [
    {
      id: "e1",
      fecha: addDays(TODAY, -3),
      profesional: "Lic. Pablo Duarte",
      motivo: "Control de dolor lumbar",
      evaluacion: "Dolor 3/10, mejoró flexión lumbar",
      tratamiento: "Terapia manual + electroterapia (TENS)",
      ejercicios: "Puente glúteo 3x15, bird-dog 3x10",
      observaciones: "Buena tolerancia",
      proximaIndicacion: "Progresar carga en puente",
      adjuntos: [],
    },
  ],
};

export const ARCHIVOS_INIT = {
  p1: [
    {
      id: "a1",
      titulo: "Consentimiento informado.pdf",
      fecha: "2026-02-10",
      categoria: "Administrativo",
      nota: "Firmado en primera consulta",
    },
  ],
};

export const ESTUDIOS_INIT = {
  p1: [
    {
      id: "s1",
      titulo: "Resonancia Magnética Lumbar",
      fecha: "2026-03-04",
      tipo: "Resonancia",
      nota: "Muestra protrusión L4-L5 sin estenosis severa.",
    },
  ],
};

export const TURNOS_INIT = [
  {
    id: "t1",
    profesionalId: "usr_1",
    pacienteId: "p1",
    fecha: TODAY,
    hora: "08:30",
    estado: "Confirmado",
    tipo: "Rehabilitación",
    googleSynced: true,
  },
  {
    id: "t3",
    profesionalId: "usr_1",
    pacienteId: "p1",
    fecha: addDays(TODAY, -4),
    hora: "16:00",
    estado: "Realizado",
    tipo: "Rehabilitación",
    googleSynced: true,
  },
  {
    id: "t4",
    profesionalId: "usr_1",
    pacienteId: "p1",
    fecha: addDays(TODAY, -2),
    hora: "16:00",
    estado: "Ausente",
    tipo: "Control",
    googleSynced: true,
  },
  {
    id: "t2",
    profesionalId: "usr_1",
    pacienteId: "p2",
    fecha: addDays(TODAY, 1),
    hora: "10:00",
    estado: "Pendiente",
    tipo: "Fortalecimiento",
    googleSynced: true,
  },
];

export const FACTURAS_INIT = [
  {
    id: "f1",
    profesionalId: "usr_1",
    pacienteId: "p1",
    mes: TODAY.slice(0, 7),
    sesiones: 8,
    valorSesion: 12000,
    fechasSesiones: "",
    importe: 96000,
    estado: "Pendiente",
  },
];
