import { supabase } from "../lib/supabase";
import { normalizePatientConfig } from "../data/patientConfig";

function mapProfile(row) {
  if (!row) return null;
  return {
    id: row.id,
    email: row.email,
    nombre: row.nombre,
    especialidad: row.especialidad,
    matricula: row.matricula,
    rol: row.rol,
    suscripcionActiva: row.suscripcion_activa,
    estadoSuscripcion: row.estado_suscripcion,
    vencimientoPago: row.vencimiento_pago || "-",
    montoMensual: row.monto_mensual ?? 25000,
    acceptedTermsAt: row.accepted_terms_at || null,
    createdAt: row.created_at,
  };
}

function mapPatient(row) {
  return {
    id: row.id,
    profesionalId: row.profesional_id,
    nombre: row.nombre,
    apellido: row.apellido,
    dni: row.dni || "",
    fechaNacimiento: row.fecha_nacimiento || "",
    telefono: row.telefono || "",
    domicilio: row.domicilio || "",
    diagnostico: row.diagnostico || "",
    medicoDerivante: row.medico_derivante || "",
    obraSocial: row.obra_social || "Particular",
    numeroAfiliado: row.numero_afiliado || "",
    estado: row.estado || "Activo",
    contactoEmergencia: row.contacto_emergencia || "",
    antecedentes: row.antecedentes || "",
    antecedentesExtra: Array.isArray(row.antecedentes_extra) ? row.antecedentes_extra : [],
    actividadFisica: row.actividad_fisica || "",
    medicaciones: row.medicaciones || "",
    observaciones: row.observaciones || "",
    customData: row.custom_data || {},
    mapaDolor: Array.isArray(row.mapa_dolor) ? row.mapa_dolor : [],
    ultimaSesion: row.ultima_sesion || "-",
    proximaSesion: row.proxima_sesion || "-",
    sesionesRealizadas: row.sesiones_realizadas ?? 0,
    sesionesAutorizadas: row.sesiones_autorizadas ?? 0,
    numeroAutorizacion: row.numero_autorizacion || "",
    vencimientoOrden: row.vencimiento_orden || "",
    avatarColor: row.avatar_color || "#0F6B5C",
  };
}

function mapEvolucion(row) {
  return {
    id: row.id,
    pacienteId: row.paciente_id,
    fecha: row.fecha,
    profesional: row.profesional_nombre,
    motivo: row.motivo || "",
    evaluacion: row.evaluacion || "",
    tratamiento: row.tratamiento || "",
    ejercicios: row.ejercicios || "",
    observaciones: row.observaciones || "",
    proximaIndicacion: row.proxima_indicacion || "",
  };
}

function mapTurno(row) {
  return {
    id: row.id,
    profesionalId: row.profesional_id,
    pacienteId: row.paciente_id,
    fecha: row.fecha,
    hora: row.hora,
    tipo: row.tipo,
    estado: row.estado,
    googleSynced: row.google_synced,
  };
}

function mapFactura(row) {
  return {
    id: row.id,
    profesionalId: row.profesional_id,
    pacienteId: row.paciente_id,
    mes: row.mes,
    sesiones: row.sesiones,
    valorSesion: row.valor_sesion ?? (row.sesiones > 0 ? Math.round((row.importe || 0) / row.sesiones) : 0),
    fechasSesiones: row.fechas_sesiones || "",
    importe: row.importe,
    estado: row.estado,
  };
}

function mapDoc(row) {
  return {
    id: row.id,
    pacienteId: row.paciente_id,
    kind: row.kind,
    titulo: row.titulo,
    categoria: row.categoria,
    fecha: row.fecha,
    nota: row.nota || "",
    fileName: row.file_name || row.titulo,
    storagePath: row.storage_path || null,
  };
}

export const kinesysService = {
  // ---------------- AUTH & PROFILE ----------------
  async signIn(email, password) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    return data;
  },

  async signUp({ email, password, nombre, especialidad, matricula, acceptedTermsAt }) {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: window.location.origin,
        data: { nombre, especialidad, matricula, accepted_terms_at: acceptedTermsAt || new Date().toISOString() },
      },
    });
    if (error) throw error;
    return data;
  },

  async signOut() {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  },

  async resetPassword(email) {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: window.location.origin,
    });
    if (error) throw error;
  },

  //AGREGADO PARA LGIN 
  async updatePassword(newPassword) {
  const { error } = await supabase.auth.updateUser({ password: newPassword });
  if (error) throw error;
},
//FIN AGREGADO

  async fetchProfile(userId) {
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .maybeSingle();
    if (error) throw error;
    return mapProfile(data);
  },

  // ---------------- APP CONFIG GLOBAL ----------------
  async fetchAppConfig() {
    const { data, error } = await supabase
      .from("app_config")
      .select("*")
      .eq("id", "global")
      .maybeSingle();
    if (error) throw error;
    if (!data) {
      return {
        globalAnnouncement: "",
        obrasSocialesGlobales: ["OSDE", "Swiss Medical", "IOMA", "PAMI", "Galeno", "Particular"],
        patientConfig: normalizePatientConfig(null),
      };
    }
    return {
      globalAnnouncement: data.global_announcement || "",
      obrasSocialesGlobales: Array.isArray(data.obras_sociales_globales)
        ? data.obras_sociales_globales
        : [],
      patientConfig: normalizePatientConfig(data.patient_config),
    };
  },

  async updateAppConfig(patch) {
    const payload = { updated_at: new Date().toISOString() };
    if ("globalAnnouncement" in patch) payload.global_announcement = patch.globalAnnouncement;
    if ("obrasSocialesGlobales" in patch) payload.obras_sociales_globales = patch.obrasSocialesGlobales;
    if ("patientConfig" in patch) payload.patient_config = patch.patientConfig;

    const { error } = await supabase.from("app_config").update(payload).eq("id", "global");
    if (error) throw error;
  },

  // ---------------- SUPERADMIN ----------------
  async fetchAllProfessionals() {
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .neq("rol", "superadmin")
      .order("created_at", { ascending: false });
    if (error) throw error;
    return (data || []).map(mapProfile);
  },

  async updateProfessionalSubscription(userId, patch) {
    const payload = {};
    if ("suscripcionActiva" in patch) payload.suscripcion_activa = patch.suscripcionActiva;
    if ("estadoSuscripcion" in patch) payload.estado_suscripcion = patch.estadoSuscripcion;
    if ("vencimientoPago" in patch) payload.vencimiento_pago = patch.vencimientoPago === "-" ? null : patch.vencimientoPago;

    const { data, error } = await supabase
      .from("profiles")
      .update(payload)
      .eq("id", userId)
      .select()
      .single();
    if (error) throw error;
    return mapProfile(data);
  },

  async deleteProfessionalProfile(userId) {
    const { error } = await supabase.from("profiles").delete().eq("id", userId);
    if (error) throw error;
  },

  async fetchAuditLogs() {
    const { data, error } = await supabase
      .from("audit_logs")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(100);
    if (error) throw error;
    return (data || []).map((l) => ({
      id: l.id,
      fecha: new Date(l.created_at).toLocaleString("es-AR"),
      mensaje: l.mensaje,
    }));
  },

  async insertAuditLog(actorId, mensaje) {
    const { data, error } = await supabase
      .from("audit_logs")
      .insert({ actor_id: actorId, mensaje })
      .select()
      .single();
    if (error) throw error;
    return {
      id: data.id,
      fecha: new Date(data.created_at).toLocaleString("es-AR"),
      mensaje: data.mensaje,
    };
  },

  // ---------------- OBRAS SOCIALES PROPIAS ----------------
  async fetchOwnObrasSociales(profesionalId) {
    const { data, error } = await supabase
      .from("obras_sociales_propias")
      .select("nombre")
      .eq("profesional_id", profesionalId)
      .order("nombre", { ascending: true });
    if (error) throw error;
    return (data || []).map((r) => r.nombre);
  },

  async addOwnObraSocial(profesionalId, nombre) {
    const { error } = await supabase
      .from("obras_sociales_propias")
      .insert({ profesional_id: profesionalId, nombre });
    if (error && error.code !== "23505") throw error;
  },

  // ---------------- DATOS CLÍNICOS DEL PROFESIONAL ----------------
  async fetchClinicalBundle() {
    const [pacRes, evoRes, turRes, facRes, docRes] = await Promise.all([
      supabase.from("pacientes").select("*").order("created_at", { ascending: false }),
      supabase.from("evoluciones").select("*").order("fecha", { ascending: false }),
      supabase.from("turnos").select("*").order("fecha", { ascending: true }),
      supabase.from("facturas").select("*").order("mes", { ascending: false }),
      supabase.from("documentos_paciente").select("*").order("fecha", { ascending: false }),
    ]);

    if (pacRes.error) throw pacRes.error;
    if (evoRes.error) throw evoRes.error;
    if (turRes.error) throw turRes.error;
    if (facRes.error) throw facRes.error;
    if (docRes.error) throw docRes.error;

    const evoluciones = {};
    for (const r of evoRes.data || []) {
      const m = mapEvolucion(r);
      if (!evoluciones[m.pacienteId]) evoluciones[m.pacienteId] = [];
      evoluciones[m.pacienteId].push(m);
    }

    const archivos = {};
    const estudios = {};
    for (const r of docRes.data || []) {
      const d = mapDoc(r);
      const target = d.kind === "estudio" ? estudios : archivos;
      if (!target[d.pacienteId]) target[d.pacienteId] = [];
      target[d.pacienteId].push(d);
    }

    return {
      pacientes: (pacRes.data || []).map(mapPatient),
      evoluciones,
      turnos: (turRes.data || []).map(mapTurno),
      facturas: (facRes.data || []).map(mapFactura),
      archivos,
      estudios,
    };
  },

  async createPatient(profesionalId, p) {
    const { data, error } = await supabase
      .from("pacientes")
      .insert({
        profesional_id: profesionalId,
        nombre: p.nombre,
        apellido: p.apellido,
        dni: p.dni || "",
        fecha_nacimiento: p.fechaNacimiento || null,
        telefono: p.telefono || "",
        domicilio: p.domicilio || "",
        diagnostico: p.diagnostico || "",
        medico_derivante: p.medicoDerivante || "",
        obra_social: p.obraSocial || "Particular",
        numero_afiliado: p.numeroAfiliado || "",
        estado: p.estado || "Activo",
        contacto_emergencia: p.contactoEmergencia || "",
        antecedentes: p.antecedentes || "",
        antecedentes_extra: Array.isArray(p.antecedentesExtra) ? p.antecedentesExtra : [],
        actividad_fisica: p.actividadFisica || "",
        medicaciones: p.medicaciones || "",
        observaciones: p.observaciones || "",
        custom_data: p.customData || {},
        mapa_dolor: Array.isArray(p.mapaDolor) ? p.mapaDolor : [],
        sesiones_realizadas: Math.max(0, Number(p.sesionesRealizadas || 0)),
        sesiones_autorizadas: Math.max(0, Number(p.sesionesAutorizadas || 0)),
        numero_autorizacion: p.numeroAutorizacion || "",
        vencimiento_orden: p.vencimientoOrden || null,
        avatar_color: p.avatarColor || "#0F6B5C",
      })
      .select()
      .single();
    if (error) throw error;
    return mapPatient(data);
  },

  async updatePatient(p) {
    const { data, error } = await supabase
      .from("pacientes")
      .update({
        nombre: p.nombre,
        apellido: p.apellido,
        dni: p.dni || "",
        fecha_nacimiento: p.fechaNacimiento || null,
        telefono: p.telefono || "",
        domicilio: p.domicilio || "",
        diagnostico: p.diagnostico || "",
        medico_derivante: p.medicoDerivante || "",
        obra_social: p.obraSocial || "Particular",
        numero_afiliado: p.numeroAfiliado || "",
        estado: p.estado || "Activo",
        contacto_emergencia: p.contactoEmergencia || "",
        antecedentes: p.antecedentes || "",
        antecedentes_extra: Array.isArray(p.antecedentesExtra) ? p.antecedentesExtra : [],
        actividad_fisica: p.actividadFisica || "",
        medicaciones: p.medicaciones || "",
        observaciones: p.observaciones || "",
        custom_data: p.customData || {},
        mapa_dolor: Array.isArray(p.mapaDolor) ? p.mapaDolor : [],
        sesiones_realizadas: Math.max(0, Number(p.sesionesRealizadas || 0)),
        sesiones_autorizadas: Math.max(0, Number(p.sesionesAutorizadas || 0)),
        numero_autorizacion: p.numeroAutorizacion || "",
        vencimiento_orden: p.vencimientoOrden || null,
        ultima_sesion: p.ultimaSesion && p.ultimaSesion !== "-" ? p.ultimaSesion : null,
      })
      .eq("id", p.id)
      .select()
      .single();
    if (error) throw error;
    return mapPatient(data);
  },

  async deletePatient(id) {
    const { error } = await supabase.from("pacientes").delete().eq("id", id);
    if (error) throw error;
  },

  async createEvolucion(profesionalId, pacienteId, profesionalNombre, evo) {
    const { data, error } = await supabase
      .from("evoluciones")
      .insert({
        profesional_id: profesionalId,
        paciente_id: pacienteId,
        profesional_nombre: profesionalNombre,
        motivo: evo.motivo || "",
        evaluacion: evo.evaluacion || "",
        tratamiento: evo.tratamiento || "",
        ejercicios: evo.ejercicios || "",
        observaciones: evo.observaciones || "",
        proxima_indicacion: evo.proximaIndicacion || "",
      })
      .select()
      .single();
    if (error) throw error;
    return mapEvolucion(data);
  },

  async updateEvolucion(evo) {
    const { data, error } = await supabase
      .from("evoluciones")
      .update({
        motivo: evo.motivo || "",
        evaluacion: evo.evaluacion || "",
        tratamiento: evo.tratamiento || "",
        ejercicios: evo.ejercicios || "",
        observaciones: evo.observaciones || "",
        proxima_indicacion: evo.proximaIndicacion || "",
      })
      .eq("id", evo.id)
      .select()
      .single();
    if (error) throw error;
    return mapEvolucion(data);
  },

  async deleteEvolucion(id) {
    const { error } = await supabase.from("evoluciones").delete().eq("id", id);
    if (error) throw error;
  },

  async createTurno(profesionalId, t) {
    const { data, error } = await supabase
      .from("turnos")
      .insert({
        profesional_id: profesionalId,
        paciente_id: t.pacienteId,
        fecha: t.fecha,
        hora: t.hora,
        tipo: t.tipo || "Control",
        estado: t.estado || "Confirmado",
        google_synced: Boolean(t.googleSynced),
      })
      .select()
      .single();
    if (error) throw error;
    return mapTurno(data);
  },

  async updateTurnoEstado(id, estado) {
    const { data, error } = await supabase
      .from("turnos")
      .update({ estado })
      .eq("id", id)
      .select()
      .single();
    if (error) throw error;
    return mapTurno(data);
  },

  async updateTurno(t) {
    const { data, error } = await supabase
      .from("turnos")
      .update({
        paciente_id: t.pacienteId,
        fecha: t.fecha,
        hora: t.hora,
        tipo: t.tipo || "Control",
        estado: t.estado || "Confirmado",
      })
      .eq("id", t.id)
      .select()
      .single();
    if (error) throw error;
    return mapTurno(data);
  },

  async deleteTurno(id) {
    const { error } = await supabase.from("turnos").delete().eq("id", id);
    if (error) throw error;
  },

  async createFactura(profesionalId, f) {
    const sesiones = Math.max(0, Number(f.sesiones || 0));
    const valorSesion = Math.max(0, Number(f.valorSesion || 0));
    const importe = valorSesion > 0 ? sesiones * valorSesion : Math.max(0, Number(f.importe || 0));
    const { data, error } = await supabase
      .from("facturas")
      .insert({
        profesional_id: profesionalId,
        paciente_id: f.pacienteId,
        mes: f.mes,
        sesiones,
        valor_sesion: valorSesion,
        fechas_sesiones: f.fechasSesiones || "",
        importe,
        estado: f.estado || "Pendiente",
      })
      .select()
      .single();
    if (error) throw error;
    return mapFactura(data);
  },

  async updateFactura(f) {
    const sesiones = Math.max(0, Number(f.sesiones || 0));
    const valorSesion = Math.max(0, Number(f.valorSesion || 0));
    const importe = valorSesion > 0 ? sesiones * valorSesion : Math.max(0, Number(f.importe || 0));
    const { data, error } = await supabase
      .from("facturas")
      .update({
        mes: f.mes,
        sesiones,
        valor_sesion: valorSesion,
        fechas_sesiones: f.fechasSesiones || "",
        importe,
        estado: f.estado,
      })
      .eq("id", f.id)
      .select()
      .single();
    if (error) throw error;
    return mapFactura(data);
  },

  async deleteFactura(id) {
    const { error } = await supabase.from("facturas").delete().eq("id", id);
    if (error) throw error;
  },

  async uploadDocument(profesionalId, pacienteId, kind, doc) {
    let storagePath = null;
    if (doc.rawFile) {
      const safeName = doc.rawFile.name.replace(/[^a-zA-Z0-9._-]/g, "_");
      storagePath = `${profesionalId}/${pacienteId}/${Date.now()}_${safeName}`;
      const { error: upErr } = await supabase.storage
        .from("clinical-files")
        .upload(storagePath, doc.rawFile);
      if (upErr) throw upErr;
    }

    const { data, error } = await supabase
      .from("documentos_paciente")
      .insert({
        profesional_id: profesionalId,
        paciente_id: pacienteId,
        kind,
        titulo: doc.titulo,
        categoria: doc.categoria,
        fecha: doc.fecha,
        nota: doc.nota || "",
        file_name: doc.fileName || doc.titulo,
        storage_path: storagePath,
      })
      .select()
      .single();
    if (error) throw error;
    return mapDoc(data);
  },

  async deleteDocument(doc) {
    if (doc.storagePath) {
      await supabase.storage.from("clinical-files").remove([doc.storagePath]);
    }
    const { error } = await supabase.from("documentos_paciente").delete().eq("id", doc.id);
    if (error) throw error;
  },

  async getDocumentSignedUrl(storagePath) {
    const { data, error } = await supabase.storage
      .from("clinical-files")
      .createSignedUrl(storagePath, 120);
    if (error) throw error;
    return data.signedUrl;
  },
};
