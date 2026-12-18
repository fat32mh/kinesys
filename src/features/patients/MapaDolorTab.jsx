import { useState } from "react";
import { C, inputStyle } from "../../theme/tokens";
import { Field } from "../../components/ui";

const CAPAS_MAPA = ["Músculos", "Articulaciones", "Dolor", "Neurológico", "Postura"];

const REGIONES_POR_VISTA = {
  Frontal: [
    "Cervical anterior",
    "Hombro derecho",
    "Hombro izquierdo",
    "Pectoral",
    "Codo / Antebrazo",
    "Muñeca / Mano",
    "Abdomen / Core",
    "Cadera",
    "Rodilla derecha",
    "Rodilla izquierda",
    "Tobillo / Pie",
  ],
  Posterior: [
    "Cervical posterior",
    "Trapecio derecho",
    "Trapecio izquierdo",
    "Escápula / Dorsal",
    "Lumbar L4-L5",
    "Sacroilíaca / Glúteo",
    "Isquiotibiales",
    "Gemelo / Tendón de Aquiles",
  ],
};

export function MapaDolorTab({ patient, pushToast }) {
  const [capaActiva, setCapaActiva] = useState(CAPAS_MAPA[0]);
  const [vista, setVista] = useState("Posterior");
  const [regionSeleccionada, setRegionSeleccionada] = useState("Trapecio derecho");
  const [registros, setRegistros] = useState({});
  const [intensidad, setIntensidad] = useState(5);
  const [tiposDolor, setTiposDolor] = useState(["Contractura"]);
  const [frecuencia, setFrecuencia] = useState("Constante");
  const [irradiacion, setIrradiacion] = useState("No");
  const [irradiacionHacia, setIrradiacionHacia] = useState("");
  const [observaciones, setObservaciones] = useState("");

  function toggleTipo(tipo) {
    setTiposDolor((prev) => (prev.includes(tipo) ? prev.filter((t) => t !== tipo) : [...prev, tipo]));
  }

  function handleSelectVista(v) {
    setVista(v);
    const first = REGIONES_POR_VISTA[v][0];
    setRegionSeleccionada(first);
  }

  function handleGuardarRegistro() {
    setRegistros((prev) => ({
      ...prev,
      [regionSeleccionada]: {
        capa: capaActiva,
        vista,
        intensidad,
        tiposDolor,
        frecuencia,
        irradiacion,
        irradiacionHacia,
        observaciones,
      },
    }));
    pushToast?.(`Registro guardado en ${regionSeleccionada} para ${patient.nombre}.`);
  }

  return (
    <div className="kf-anim" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
        <div style={{ display: "flex", gap: 6, background: C.surfaceAlt, padding: 4, borderRadius: 10, overflowX: "auto", maxWidth: "100%" }}>
          {CAPAS_MAPA.map((capa) => (
            <button
              key={capa}
              type="button"
              onClick={() => setCapaActiva(capa)}
              style={{
                padding: "6px 12px",
                border: "none",
                borderRadius: 8,
                cursor: "pointer",
                fontSize: 12.5,
                fontWeight: 600,
                whiteSpace: "nowrap",
                background: capaActiva === capa ? C.surface : "transparent",
                color: capaActiva === capa ? C.primary : C.slate,
                boxShadow: capaActiva === capa ? "0 2px 4px rgba(0,0,0,0.05)" : "none",
              }}
            >
              {capa}
            </button>
          ))}
        </div>
        <span style={{ fontSize: 12.5, color: C.slate }}>
          Zonas registradas: <b>{Object.keys(registros).length}</b>
        </span>
      </div>

      <div className="kf-grid-2col" style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: 18 }}>
        <div
          style={{
            background: C.surface,
            border: `1px solid ${C.border}`,
            borderRadius: 14,
            padding: 18,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            gap: 14,
            minHeight: 360,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
            <div style={{ display: "flex", gap: 6 }}>
              {["Frontal", "Posterior"].map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => handleSelectVista(v)}
                  style={{
                    padding: "5px 12px",
                    borderRadius: 7,
                    border: `1px solid ${C.border}`,
                    background: vista === v ? C.primary : C.surface,
                    color: vista === v ? "#fff" : C.inkSoft,
                    fontSize: 12,
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  Vista {v}
                </button>
              ))}
            </div>
            <span style={{ fontSize: 12, color: C.slate }}>Capa: <b>{capaActiva}</b></span>
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {REGIONES_POR_VISTA[vista].map((reg) => {
              const selected = regionSeleccionada === reg;
              const saved = registros[reg];
              return (
                <button
                  key={reg}
                  type="button"
                  onClick={() => setRegionSeleccionada(reg)}
                  style={{
                    padding: "8px 12px",
                    borderRadius: 9,
                    border: `1px solid ${selected ? C.primary : saved ? C.amber : C.border}`,
                    background: selected ? C.primaryLight : saved ? C.amberBg : C.surfaceAlt,
                    color: selected ? C.primaryDark : C.ink,
                    fontSize: 12.5,
                    fontWeight: selected || saved ? 600 : 500,
                    cursor: "pointer",
                  }}
                >
                  {reg} {saved ? `(${saved.intensidad}/10)` : ""}
                </button>
              );
            })}
          </div>

          <div
            style={{
              display: "flex",
              gap: 12,
              background: C.surfaceAlt,
              padding: "8px 12px",
              borderRadius: 8,
              fontSize: 11.5,
              color: C.inkSoft,
              flexWrap: "wrap",
            }}
          >
            <span>Escala EVA:</span>
            <span>1–2 Leve</span>
            <span>3–4 Moderado bajo</span>
            <span>5–6 Moderado</span>
            <span>7–8 Intenso</span>
            <span>9–10 Severo</span>
          </div>
        </div>

        <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 14, padding: 18, display: "flex", flexDirection: "column", gap: 12 }}>
          <h4 className="kf-display" style={{ margin: 0, fontSize: 15, color: C.ink }}>
            {regionSeleccionada}
          </h4>

          <div>
            <label style={{ fontSize: 12.5, fontWeight: 600, color: C.inkSoft, display: "block", marginBottom: 4 }}>
              Intensidad: <b style={{ color: C.primary }}>{intensidad}/10</b>
            </label>
            <input
              type="range"
              min="1"
              max="10"
              value={intensidad}
              onChange={(e) => setIntensidad(Number(e.target.value))}
              style={{ width: "100%", accentColor: C.primary }}
            />
          </div>

          <div>
            <label style={{ fontSize: 12.5, fontWeight: 600, color: C.inkSoft, display: "block", marginBottom: 4 }}>
              Tipo de dolor
            </label>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 4 }}>
              {["Contractura", "Inflamación", "Ardor", "Punzante", "Hormigueo", "Rigidez"].map((tipo) => (
                <label key={tipo} style={{ fontSize: 12, display: "flex", alignItems: "center", gap: 5, cursor: "pointer" }}>
                  <input type="checkbox" checked={tiposDolor.includes(tipo)} onChange={() => toggleTipo(tipo)} /> {tipo}
                </label>
              ))}
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            <Field label="Frecuencia">
              <select value={frecuencia} onChange={(e) => setFrecuencia(e.target.value)} style={inputStyle}>
                <option>Constante</option>
                <option>Intermitente</option>
              </select>
            </Field>
            <Field label="Irradiación">
              <select value={irradiacion} onChange={(e) => setIrradiacion(e.target.value)} style={inputStyle}>
                <option>No</option>
                <option>Sí</option>
              </select>
            </Field>
          </div>

          {irradiacion === "Sí" && (
            <Field label="Hacia dónde irradia">
              <input
                style={inputStyle}
                value={irradiacionHacia}
                onChange={(e) => setIrradiacionHacia(e.target.value)}
                placeholder="Ej: Brazo derecho"
              />
            </Field>
          )}

          <Field label="Observaciones">
            <textarea style={{ ...inputStyle, minHeight: 46 }} value={observaciones} onChange={(e) => setObservaciones(e.target.value)} />
          </Field>

          <button
            type="button"
            onClick={handleGuardarRegistro}
            style={{
              padding: "9px 14px",
              borderRadius: 9,
              border: "none",
              background: C.primary,
              color: "#fff",
              fontWeight: 600,
              fontSize: 13,
              cursor: "pointer",
            }}
          >
            Guardar zona en mapa
          </button>
        </div>
      </div>
    </div>
  );
}
