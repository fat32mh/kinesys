import { useRef, useState } from "react";
import { Eraser, Loader2, MapPin, Save, Trash2 } from "lucide-react";
import { C, inputStyle } from "../../theme/tokens";
import { Field } from "../../components/ui";

function getEvaStyle(intensidad) {
  if (intensidad <= 4) {
    return {
      fill: "#EAB308",
      text: "#132420",
      bg: "#FEF9C3",
      fg: "#854D0E",
      label: "Leve",
    };
  }
  if (intensidad <= 7) {
    return {
      fill: "#F97316",
      text: "#FFFFFF",
      bg: "#FFEDD5",
      fg: "#9A3412",
      label: "Moderado",
    };
  }
  return {
    fill: "#DC2626",
    text: "#FFFFFF",
    bg: "#FEE2E2",
    fg: "#991B1B",
    label: "Severo",
  };
}

function suggestZone(vista, x, y) {
  const isFrente = vista === "Frente";
  // En vista Frente la derecha anatómica está a la izquierda del SVG (x < 120)
  const lado = x < 108 ? (isFrente ? "derecho" : "izquierdo") : x > 132 ? (isFrente ? "izquierdo" : "derecho") : "";
  const suf = lado ? ` ${lado}` : "";

  if (y < 68) return isFrente ? "Cabeza / Cara" : "Cabeza / Occipital";
  if (y < 92) return isFrente ? "Cuello anterior" : "Cervical";
  if (y < 125) {
    if (x < 88 || x > 152) return `Hombro${suf}`;
    return isFrente ? "Clavícula / Pectoral superior" : `Trapecio${suf}`;
  }
  if (y < 185) {
    if (x < 78 || x > 162) return `Brazo / Codo${suf}`;
    return isFrente ? "Tórax / Pecho" : "Zona dorsal / Escápula";
  }
  if (y < 238) {
    if (x < 70 || x > 170) return `Antebrazo / Mano${suf}`;
    return isFrente ? "Abdomen / Core" : "Zona lumbar";
  }
  if (y < 285) {
    if (x < 68 || x > 172) return `Muñeca / Mano${suf}`;
    return isFrente ? `Cadera / Ingle${suf}` : `Glúteo / Sacroilíaca${suf}`;
  }
  if (y < 350) return isFrente ? `Muslo / Cuádriceps${suf}` : `Isquiotibial${suf}`;
  if (y < 385) return isFrente ? `Rodilla${suf}` : `Hueco poplíteo${suf}`;
  if (y < 442) return isFrente ? `Pierna / Tibia${suf}` : `Gemelo / Pantorrilla${suf}`;
  return `Tobillo / Pie${suf}`;
}

function BodySilhouetteSvg({ vista, puntos, selectedId, onAddPoint, onSelectPoint }) {
  const svgRef = useRef(null);
  const isFrente = vista === "Frente";

  function handleBodyClick(e) {
    const svg = svgRef.current;
    if (!svg) return;
    let x;
    let y;
    const ctm = svg.getScreenCTM();
    if (ctm) {
      const pt = svg.createSVGPoint();
      pt.x = e.clientX;
      pt.y = e.clientY;
      const transformed = pt.matrixTransform(ctm.inverse());
      x = Math.round(transformed.x * 10) / 10;
      y = Math.round(transformed.y * 10) / 10;
    } else {
      const rect = svg.getBoundingClientRect();
      x = Math.round((((e.clientX - rect.left) / rect.width) * 240) * 10) / 10;
      y = Math.round((((e.clientY - rect.top) / rect.height) * 480) * 10) / 10;
    }
    onAddPoint(x, y);
  }

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 240 480"
      style={{
        width: "100%",
        maxWidth: 270,
        height: "auto",
        display: "block",
        margin: "0 auto",
        userSelect: "none",
      }}
      role="img"
      aria-label={`Silueta corporal vista ${vista}`}
    >
      {/* Etiquetas de orientación anatómica */}
      <text x="16" y="24" fontSize="11" fontWeight="700" fill={C.slate}>
        {isFrente ? "DER" : "IZQ"}
      </text>
      <text x="202" y="24" fontSize="11" fontWeight="700" fill={C.slate}>
        {isFrente ? "IZQ" : "DER"}
      </text>

      {/* Grupo interactivo de la silueta */}
      <g onClick={handleBodyClick} style={{ cursor: "crosshair" }}>
        {/* Cabeza */}
        <ellipse
          cx="120"
          cy="44"
          rx="20"
          ry="24"
          fill={C.surfaceAlt}
          stroke={C.borderStrong}
          strokeWidth="2"
        />

        {/* Cuerpo completo (cuello, hombros, brazos, torso, piernas, pies) */}
        <path
          d="
            M 109 66
            L 109 84
            C 96 86, 80 92, 72 104
            L 56 168
            L 44 234
            C 41 245, 48 256, 55 256
            C 60 256, 63 248, 65 236
            L 76 176
            L 85 132
            L 87 188
            C 87 212, 82 232, 82 256
            L 85 352
            L 82 440
            C 81 452, 72 458, 74 464
            C 76 470, 96 470, 102 462
            L 105 440
            L 111 356
            L 117 286
            L 120 278
            L 123 286
            L 129 356
            L 135 440
            L 138 462
            C 144 470, 164 470, 166 464
            C 168 458, 159 452, 158 440
            L 155 352
            L 158 256
            C 158 232, 153 212, 153 188
            L 155 132
            L 164 176
            L 175 236
            C 177 248, 180 256, 185 256
            C 192 256, 199 245, 196 234
            L 184 168
            L 168 104
            C 160 92, 144 86, 131 84
            L 131 66
            Z
          "
          fill={C.surfaceAlt}
          stroke={C.borderStrong}
          strokeWidth="2"
          strokeLinejoin="round"
        />

        {/* Guías anatómicas sutiles */}
        {isFrente ? (
          <g stroke={C.borderStrong} strokeWidth="1.2" fill="none" opacity="0.65">
            {/* Clavículas */}
            <path d="M 92 98 Q 106 104 120 102 Q 134 104 148 98" />
            {/* Esternón y línea media abdominal */}
            <line x1="120" y1="104" x2="120" y2="228" strokeDasharray="3 4" />
            {/* Pectorales */}
            <path d="M 92 134 Q 106 144 118 138" />
            <path d="M 148 134 Q 134 144 122 138" />
            {/* Pelvis / cadera */}
            <path d="M 88 242 Q 120 264 152 242" />
            {/* Rodillas */}
            <ellipse cx="98" cy="364" rx="7" ry="5" />
            <ellipse cx="142" cy="364" rx="7" ry="5" />
          </g>
        ) : (
          <g stroke={C.borderStrong} strokeWidth="1.2" fill="none" opacity="0.65">
            {/* Columna vertebral */}
            <line x1="120" y1="74" x2="120" y2="254" strokeDasharray="4 3" />
            {/* Escápulas */}
            <path d="M 92 114 Q 106 122 108 152 Q 96 156 90 138 Z" />
            <path d="M 148 114 Q 134 122 132 152 Q 144 156 150 138 Z" />
            {/* Zona lumbar / glúteos */}
            <path d="M 86 244 Q 103 272 120 260 Q 137 272 154 244" />
            {/* Pliegue poplíteo (detrás de rodillas) */}
            <path d="M 90 364 Q 98 360 106 364" />
            <path d="M 134 364 Q 142 360 150 364" />
          </g>
        )}
      </g>

      {/* Marcadores de dolor */}
      {puntos.map((pt) => {
        const eva = getEvaStyle(pt.intensidad);
        const isSelected = pt.id === selectedId;
        return (
          <g
            key={pt.id}
            transform={`translate(${pt.x}, ${pt.y})`}
            onClick={(e) => {
              e.stopPropagation();
              onSelectPoint(pt.id);
            }}
            style={{ cursor: "pointer" }}
          >
            {isSelected && (
              <circle
                r="16"
                fill="none"
                stroke={C.ink}
                strokeWidth="2"
                strokeDasharray="3 2"
                opacity="0.85"
              />
            )}
            <circle
              r="11.5"
              fill={eva.fill}
              stroke="#FFFFFF"
              strokeWidth="2"
            />
            <text
              textAnchor="middle"
              dominantBaseline="central"
              fontSize="10.5"
              fontWeight="800"
              fill={eva.text}
              style={{ pointerEvents: "none" }}
            >
              {pt.intensidad}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export function MapaDolorTab({ patient, onUpdatePatient, pushToast }) {
  const initialPuntos = Array.isArray(patient?.mapaDolor) ? patient.mapaDolor : [];
  const [vista, setVista] = useState("Frente");
  const [puntos, setPuntos] = useState(initialPuntos);
  const [selectedId, setSelectedId] = useState(initialPuntos[0]?.id || null);
  const [saving, setSaving] = useState(false);

  const puntosVistaActual = puntos.filter((p) => p.vista === vista);
  const selectedPoint = puntos.find((p) => p.id === selectedId) || null;

  function handleAddPoint(x, y) {
    const nuevo = {
      id: `pt_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      vista,
      x,
      y,
      zona: suggestZone(vista, x, y),
      intensidad: 5,
      observacion: "",
    };
    setPuntos((prev) => [...prev, nuevo]);
    setSelectedId(nuevo.id);
  }

  function handleUpdatePoint(id, patch) {
    setPuntos((prev) => prev.map((pt) => (pt.id === id ? { ...pt, ...patch } : pt)));
  }

  function handleDeletePoint(id) {
    setPuntos((prev) => {
      const next = prev.filter((pt) => pt.id !== id);
      if (selectedId === id) {
        setSelectedId(next[0]?.id || null);
      }
      return next;
    });
  }

  function handleClearAll() {
    if (puntos.length === 0) return;
    setPuntos([]);
    setSelectedId(null);
    pushToast?.("Mapa limpiado. Recordá guardar los cambios.");
  }

  function handleSelectFromList(pt) {
    if (pt.vista !== vista) {
      setVista(pt.vista);
    }
    setSelectedId(pt.id);
  }

  async function handleSaveMap() {
    if (!onUpdatePatient) return;
    setSaving(true);
    try {
      await onUpdatePatient({ ...patient, mapaDolor: puntos });
      pushToast?.("Mapa de dolor guardado correctamente.");
    } catch (err) {
      pushToast?.(err?.message || "Error al guardar el mapa de dolor.");
    } finally {
      setSaving(false);
    }
  }

  const evaSelected = selectedPoint ? getEvaStyle(selectedPoint.intensidad) : null;

  return (
    <div className="kf-anim" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div className="kf-grid-2col" style={{ display: "grid", gridTemplateColumns: "1fr 1.15fr", gap: 18, alignItems: "start" }}>
        {/* Panel Izquierdo: Silueta corporal interactiva */}
        <div
          style={{
            background: C.surface,
            border: `1px solid ${C.border}`,
            borderRadius: 14,
            padding: 18,
            display: "flex",
            flexDirection: "column",
            gap: 14,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
            <div style={{ display: "flex", gap: 4, background: C.surfaceAlt, padding: 4, borderRadius: 10 }}>
              {[
                { id: "Frente", label: "Frente (Anterior)" },
                { id: "Espalda", label: "Espalda (Posterior)" },
              ].map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setVista(v.id)}
                  className="kf-focus"
                  style={{
                    padding: "6px 12px",
                    borderRadius: 8,
                    border: "none",
                    cursor: "pointer",
                    fontSize: 12.5,
                    fontWeight: 600,
                    background: vista === v.id ? C.primary : "transparent",
                    color: vista === v.id ? "#fff" : C.inkSoft,
                  }}
                >
                  {v.label}
                </button>
              ))}
            </div>
            <span style={{ fontSize: 12, color: C.slate }}>
              {puntosVistaActual.length} {puntosVistaActual.length === 1 ? "punto" : "puntos"}
            </span>
          </div>

          <p style={{ margin: 0, fontSize: 12.5, color: C.slate, textAlign: "center" }}>
            Hacé clic sobre la silueta para marcar una zona de dolor o tocá un punto existente para editarlo.
          </p>

          <BodySilhouetteSvg
            vista={vista}
            puntos={puntosVistaActual}
            selectedId={selectedId}
            onAddPoint={handleAddPoint}
            onSelectPoint={setSelectedId}
          />

          {/* Leyenda escala EVA */}
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              gap: 12,
              background: C.surfaceAlt,
              padding: "8px 12px",
              borderRadius: 9,
              fontSize: 12,
              color: C.inkSoft,
              flexWrap: "wrap",
            }}
          >
            <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
              <span style={{ width: 10, height: 10, borderRadius: 99, background: "#EAB308" }} />
              1–4 Leve
            </span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
              <span style={{ width: 10, height: 10, borderRadius: 99, background: "#F97316" }} />
              5–7 Moderado
            </span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
              <span style={{ width: 10, height: 10, borderRadius: 99, background: "#DC2626" }} />
              8–10 Severo
            </span>
          </div>
        </div>

        {/* Panel Derecho: Acciones, Editor del punto seleccionado y Lista de zonas */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {/* Acciones principales */}
          <div
            style={{
              background: C.surface,
              border: `1px solid ${C.border}`,
              borderRadius: 14,
              padding: 16,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 10,
            }}
          >
            <div>
              <h4 className="kf-display" style={{ margin: 0, fontSize: 15, color: C.ink }}>
                Mapa de Dolor Clínico
              </h4>
              <p style={{ margin: "2px 0 0", fontSize: 12.5, color: C.slate }}>
                Total marcado: <b>{puntos.length}</b> {puntos.length === 1 ? "zona" : "zonas"}
              </p>
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <button
                type="button"
                onClick={handleClearAll}
                disabled={puntos.length === 0 || saving}
                className="kf-focus"
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "8px 12px",
                  borderRadius: 9,
                  border: `1px solid ${C.border}`,
                  background: C.surface,
                  color: puntos.length === 0 ? C.slate : C.coral,
                  cursor: puntos.length === 0 || saving ? "not-allowed" : "pointer",
                  fontSize: 13,
                  fontWeight: 600,
                }}
              >
                <Eraser size={14} /> Limpiar
              </button>
              <button
                type="button"
                onClick={handleSaveMap}
                disabled={saving}
                className="kf-focus"
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "8px 14px",
                  borderRadius: 9,
                  border: "none",
                  background: C.primary,
                  color: "#fff",
                  cursor: saving ? "wait" : "pointer",
                  fontSize: 13,
                  fontWeight: 600,
                }}
              >
                {saving ? <Loader2 size={14} /> : <Save size={14} />}
                {saving ? "Guardando..." : "Guardar mapa"}
              </button>
            </div>
          </div>

          {/* Editor del punto seleccionado */}
          <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 14, padding: 18 }}>
            {selectedPoint ? (
              <>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14, gap: 8, flexWrap: "wrap" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span
                      style={{
                        width: 26,
                        height: 26,
                        borderRadius: 99,
                        background: evaSelected.fill,
                        color: evaSelected.text,
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontWeight: 800,
                        fontSize: 12,
                      }}
                    >
                      {selectedPoint.intensidad}
                    </span>
                    <div>
                      <h4 className="kf-display" style={{ margin: 0, fontSize: 14.5, color: C.ink }}>
                        Editar zona seleccionada
                      </h4>
                      <span style={{ fontSize: 11.5, color: C.slate }}>
                        Vista: <b>{selectedPoint.vista}</b> · EVA {evaSelected.label}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeletePoint(selectedPoint.id)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 5,
                      padding: "6px 10px",
                      borderRadius: 8,
                      border: `1px solid ${C.coralBg}`,
                      background: C.coralBg,
                      color: C.coral,
                      fontSize: 12,
                      fontWeight: 600,
                      cursor: "pointer",
                    }}
                  >
                    <Trash2 size={13} /> Eliminar punto
                  </button>
                </div>

                <Field label="Zona anatómica">
                  <input
                    style={inputStyle}
                    value={selectedPoint.zona}
                    onChange={(e) => handleUpdatePoint(selectedPoint.id, { zona: e.target.value })}
                    placeholder="Ej: Trapecio derecho, Lumbar L4-L5..."
                  />
                </Field>

                <div style={{ marginBottom: 14 }}>
                  <label style={{ fontSize: 12.5, fontWeight: 600, color: C.inkSoft, display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                    <span>Intensidad EVA (1 a 10)</span>
                    <span
                      style={{
                        background: evaSelected.bg,
                        color: evaSelected.fg,
                        padding: "1px 8px",
                        borderRadius: 99,
                        fontSize: 12,
                        fontWeight: 700,
                      }}
                    >
                      {selectedPoint.intensidad}/10 · {evaSelected.label}
                    </span>
                  </label>
                  <input
                    type="range"
                    min="1"
                    max="10"
                    value={selectedPoint.intensidad}
                    onChange={(e) => handleUpdatePoint(selectedPoint.id, { intensidad: Number(e.target.value) })}
                    style={{ width: "100%", accentColor: evaSelected.fill }}
                  />
                </div>

                <Field label="Observación clínica">
                  <textarea
                    style={{ ...inputStyle, minHeight: 68 }}
                    value={selectedPoint.observacion}
                    onChange={(e) => handleUpdatePoint(selectedPoint.id, { observacion: e.target.value })}
                    placeholder="Ej: Dolor punzante a la palpación, contractura, irradia hacia brazo..."
                  />
                </Field>
              </>
            ) : (
              <div style={{ textAlign: "center", padding: "18px 8px", color: C.slate }}>
                <MapPin size={24} style={{ marginBottom: 6, opacity: 0.7 }} />
                <p style={{ margin: 0, fontSize: 13.5 }}>
                  Hacé clic en la silueta para agregar un punto de dolor o seleccioná uno de la lista.
                </p>
              </div>
            )}
          </div>

          {/* Lista de todas las zonas marcadas */}
          <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 14, padding: 18 }}>
            <h4 className="kf-display" style={{ margin: "0 0 12px", fontSize: 14.5, color: C.ink }}>
              Zonas marcadas ({puntos.length})
            </h4>
            {puntos.length === 0 ? (
              <p style={{ margin: 0, fontSize: 13, color: C.slate }}>Todavía no hay zonas marcadas para este paciente.</p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {puntos.map((pt) => {
                  const eva = getEvaStyle(pt.intensidad);
                  const active = pt.id === selectedId;
                  return (
                    <div
                      key={pt.id}
                      onClick={() => handleSelectFromList(pt)}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 10,
                        padding: "9px 12px",
                        borderRadius: 10,
                        border: `1px solid ${active ? C.primary : C.border}`,
                        background: active ? C.primaryLight : C.surfaceAlt,
                        cursor: "pointer",
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
                        <span
                          style={{
                            width: 24,
                            height: 24,
                            borderRadius: 99,
                            background: eva.fill,
                            color: eva.text,
                            display: "inline-flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontSize: 11.5,
                            fontWeight: 800,
                            flexShrink: 0,
                          }}
                        >
                          {pt.intensidad}
                        </span>
                        <div style={{ minWidth: 0 }}>
                          <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                            <span style={{ fontSize: 13, fontWeight: 600, color: C.ink }}>
                              {pt.zona || "Zona sin nombre"}
                            </span>
                            <span
                              style={{
                                fontSize: 11,
                                fontWeight: 600,
                                padding: "1px 6px",
                                borderRadius: 6,
                                background: C.surface,
                                color: C.slate,
                                border: `1px solid ${C.border}`,
                              }}
                            >
                              {pt.vista}
                            </span>
                          </div>
                          {pt.observacion && (
                            <p
                              style={{
                                margin: "2px 0 0",
                                fontSize: 12,
                                color: C.inkSoft,
                                whiteSpace: "nowrap",
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                                maxWidth: 260,
                              }}
                            >
                              {pt.observacion}
                            </p>
                          )}
                        </div>
                      </div>
                      <button
                        type="button"
                        title="Eliminar zona"
                        aria-label="Eliminar zona"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeletePoint(pt.id);
                        }}
                        style={{
                          border: "none",
                          background: "none",
                          color: C.coral,
                          cursor: "pointer",
                          padding: 4,
                          display: "flex",
                          flexShrink: 0,
                        }}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
