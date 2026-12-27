export const ALL_PATIENT_TABS = [
  "Información General",
  "Mapa de Dolor",
  "Evoluciones",
  "Turnos",
  "Facturación",
  "Archivos",
  "Estudios",
  "Informes",
];

export const CONFIGURABLE_PATIENT_FIELDS = [
  { key: "dni", label: "DNI" },
  { key: "fechaNacimiento", label: "Fecha de nacimiento" },
  { key: "telefono", label: "Teléfono" },
  { key: "domicilio", label: "Domicilio" },
  { key: "numeroAfiliado", label: "N° de afiliado" },
  { key: "diagnostico", label: "Diagnóstico" },
  { key: "medicoDerivante", label: "Médico derivante" },
  { key: "medicaciones", label: "Medicaciones" },
  { key: "contactoEmergencia", label: "Contacto de emergencia" },
  { key: "antecedentes", label: "Antecedentes" },
  { key: "actividadFisica", label: "Actividad física" },
  { key: "observaciones", label: "Observaciones" },
];

export const DEFAULT_PATIENT_CONFIG = {
  visibleTabs: [...ALL_PATIENT_TABS],
  hiddenFields: [],
  customFields: [],
};

export function normalizePatientConfig(cfg) {
  if (!cfg || typeof cfg !== "object") return DEFAULT_PATIENT_CONFIG;
  return {
    visibleTabs:
      Array.isArray(cfg.visibleTabs) && cfg.visibleTabs.length > 0
        ? cfg.visibleTabs
        : [...ALL_PATIENT_TABS],
    hiddenFields: Array.isArray(cfg.hiddenFields) ? cfg.hiddenFields : [],
    customFields: Array.isArray(cfg.customFields) ? cfg.customFields : [],
  };
}
