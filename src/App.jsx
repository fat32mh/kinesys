import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { isSupabaseConfigured, supabase } from "./lib/supabase";
import { kinesysService } from "./services/kinesysService";
import { DEFAULT_PATIENT_CONFIG } from "./data/patientConfig";
import {
  ARCHIVOS_INIT,
  ESTUDIOS_INIT,
  EVOLUCIONES_INIT,
  FACTURAS_INIT,
  OBRAS_SOCIALES_GLOBALES_INIT,
  OBRAS_SOCIALES_PROPIAS_INIT,
  PACIENTES_INIT,
  TURNOS_INIT,
  USUARIOS_INIT,
} from "./data/mockData";
import { C, inputStyle } from "./theme/tokens";
import { Field, Modal, Toast } from "./components/ui";
import { getTodayISO, isTurnoValidoParaSesion } from "./utils/formatters";
import { FontStyles } from "./components/FontStyles";
import { Shell } from "./components/Shell";
//import { Toast } from "./components/ui";
import { LandingPage } from "./features/public/LandingPage";
import { LoginScreen } from "./features/auth/LoginScreen";
import { SubscriptionLockScreen } from "./features/auth/SubscriptionLockScreen";
import { Dashboard } from "./features/dashboard/Dashboard";
import { PatientsView } from "./features/patients/PatientsView";

const AdminView = lazy(() =>
  import("./features/admin/AdminView").then((m) => ({ default: m.AdminView }))
);
const PatientDetail = lazy(() =>
  import("./features/patients/PatientDetail").then((m) => ({ default: m.PatientDetail }))
);
const TurnosView = lazy(() =>
  import("./features/turnos/TurnosView").then((m) => ({ default: m.TurnosView }))
);
const FacturacionView = lazy(() =>
  import("./features/facturacion/FacturacionView").then((m) => ({ default: m.FacturacionView }))
);
const InformesView = lazy(() =>
  import("./features/informes/InformesView").then((m) => ({ default: m.InformesView }))
);

export default function App() {
  //agregue yo estas 3 
  const [showResetModal, setShowResetModal] = useState(false);
const [newPassword, setNewPassword] = useState("");
const [resetSaving, setResetSaving] = useState(false);

  const [sessionMode, setSessionMode] = useState(isSupabaseConfigured ? "supabase" : "demo");
  const [authLoading, setAuthLoading] = useState(isSupabaseConfigured);
  const [vistaPublica, setVistaPublica] = useState("landing"); // "landing" | "login"

  const [usuarios, setUsuarios] = useState(USUARIOS_INIT);
  const [currentUser, setCurrentUser] = useState(null);
  const [section, setSection] = useState("dashboard");
  const [selectedPatientId, setSelectedPatientId] = useState(null);

  const [obrasSocialesGlobales, setObrasSocialesGlobales] = useState(OBRAS_SOCIALES_GLOBALES_INIT);
  const [obrasSocialesPropias, setObrasSocialesPropias] = useState(OBRAS_SOCIALES_PROPIAS_INIT);
  const [patientConfig, setPatientConfig] = useState(DEFAULT_PATIENT_CONFIG);

  const [pacientes, setPacientes] = useState(PACIENTES_INIT);
  const [evoluciones, setEvoluciones] = useState(EVOLUCIONES_INIT);
  const [archivos, setArchivos] = useState(ARCHIVOS_INIT);
  const [estudios, setEstudios] = useState(ESTUDIOS_INIT);
  const [turnos, setTurnos] = useState(TURNOS_INIT);
  const [facturas, setFacturas] = useState(FACTURAS_INIT);

  const [auditLogs, setAuditLogs] = useState([
    { fecha: "Inicio", mensaje: "Sistema SaaS inicializado." },
  ]);
  const [globalAnnouncement, setGlobalAnnouncement] = useState(
    "Mantenimiento de servidor programado para el sábado a las 23:00hs."
  );
  const [toast, setToast] = useState("");

  const pushToast = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2600);
  }, []);

  function addLocalAuditLog(mensaje) {
    setAuditLogs((prev) => [{ fecha: new Date().toLocaleString("es-AR"), mensaje }, ...prev]);
  }

  const loadSupabaseWorkspace = useCallback(async (authUser) => {
    const [profile, cfg] = await Promise.all([
      kinesysService.fetchProfile(authUser.id),
      kinesysService.fetchAppConfig(),
    ]);

    if (!profile) {
      await kinesysService.signOut();
      setCurrentUser(null);
      setSelectedPatientId(null);
      throw new Error("Tu cuenta no tiene un perfil activo. Contactá a la administración.");
    }

    setGlobalAnnouncement(cfg.globalAnnouncement);
    setObrasSocialesGlobales(cfg.obrasSocialesGlobales);
    setPatientConfig(cfg.patientConfig);
    setCurrentUser(profile);

    if (profile.rol === "superadmin") {
      const [profs, logs] = await Promise.all([
        kinesysService.fetchAllProfessionals(),
        kinesysService.fetchAuditLogs(),
      ]);
      setUsuarios(profs);
      setAuditLogs(logs);
      setSection("admin");
      return;
    }

    setSection("dashboard");
    if (!profile.suscripcionActiva) return;

    const [ownOS, bundle] = await Promise.all([
      kinesysService.fetchOwnObrasSociales(profile.id),
      kinesysService.fetchClinicalBundle(),
    ]);
    setObrasSocialesPropias({ [profile.id]: ownOS });
    setPacientes(bundle.pacientes);
    setEvoluciones(bundle.evoluciones);
    setTurnos(bundle.turnos);
    setFacturas(bundle.facturas);
    setArchivos(bundle.archivos);
    setEstudios(bundle.estudios);
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      return;
    }
    let mounted = true;
    supabase.auth.getSession().then(async ({ data }) => {
      try {
        if (data?.session?.user && mounted) {
          setSessionMode("supabase");
          await loadSupabaseWorkspace(data.session.user);
        }
      } catch (err) {
        if (mounted) pushToast(err.message || "Error al cargar perfil.");
      } finally {
        if (mounted) setAuthLoading(false);
      }
    });

   const { data: sub } = supabase.auth.onAuthStateChange(async (event, session) => {
  if (!mounted) return;
  if (event === "PASSWORD_RECOVERY") {
    setShowResetModal(true); // <--- muestra el modal para poner la nueva contraseña
    return;
  }
  if (event === "SIGNED_OUT") {
    setCurrentUser(null);
    setSelectedPatientId(null);
  } else if (event === "SIGNED_IN" && session?.user) {
    setSessionMode("supabase");
    try {
      await loadSupabaseWorkspace(session.user);
    } catch (err) {
      pushToast(err.message || "Error al cargar sesión.");
    }
  }
});

    return () => {
      mounted = false;
      sub?.subscription?.unsubscribe();
    };
  }, [loadSupabaseWorkspace, pushToast]);

  // ---------------- AUTH HANDLERS ----------------
  async function handleLogin({ email, pass }) {
    if (isSupabaseConfigured) {
      setSessionMode("supabase");
      await kinesysService.signIn(email, pass);
      return;
    }

    const user = usuarios.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (!user) throw new Error("Usuario no encontrado.");
    if (user.pass !== pass) throw new Error("Contraseña incorrecta.");
    setSessionMode("demo");
    setCurrentUser(user);
    setSelectedPatientId(null);
    setSection(user.rol === "superadmin" ? "admin" : "dashboard");
  }

  async function handleRegister({ email, pass, nombre, especialidad, matricula, acceptedTermsAt }) {
    if (isSupabaseConfigured) {
      setSessionMode("supabase");
      const res = await kinesysService.signUp({
        email,
        password: pass,
        nombre,
        especialidad,
        matricula,
        acceptedTermsAt,
      });
      if (!res.session) {
        return { needsEmailConfirmation: true };
      }
      return { needsEmailConfirmation: false };
    }

    const existe = usuarios.some((u) => u.email.toLowerCase() === email.toLowerCase());
    if (existe) throw new Error("El correo ya se encuentra registrado.");
    const nuevo = {
      id: `usr_${Date.now()}`,
      email,
      pass,
      nombre,
      especialidad,
      matricula,
      rol: "profesional",
      suscripcionActiva: false,
      estadoSuscripcion: "pendiente",
      vencimientoPago: "-",
      montoMensual: 25000,
      acceptedTermsAt: acceptedTermsAt || new Date().toISOString(),
    };
    setUsuarios((prev) => [...prev, nuevo]);
    addLocalAuditLog(`Nuevo profesional registrado (en espera): ${nuevo.nombre} (${nuevo.email})`);
    setSessionMode("demo");
    setCurrentUser(nuevo);
    return { needsEmailConfirmation: false };
  }

  async function handleResetPassword(email) {
  if (isSupabaseConfigured) {
    await kinesysService.resetPassword(email);
    pushToast(`Si el correo ${email} está registrado, te enviamos un enlace de recuperación.`);
    return;
  }
  const existe = usuarios.some((u) => u.email.toLowerCase() === email.toLowerCase());
  if (!existe) throw new Error("No existe una cuenta registrada con ese email.");
  pushToast(`Se envió un correo de recuperación a ${email}`);
}

  function handleEnterDemoProfesional() {
    setSessionMode("demo");
    setUsuarios(USUARIOS_INIT);
    setPacientes(PACIENTES_INIT);
    setEvoluciones(EVOLUCIONES_INIT);
    setTurnos(TURNOS_INIT);
    setFacturas(FACTURAS_INIT);
    setArchivos(ARCHIVOS_INIT);
    setEstudios(ESTUDIOS_INIT);
    setObrasSocialesGlobales(OBRAS_SOCIALES_GLOBALES_INIT);
    setObrasSocialesPropias(OBRAS_SOCIALES_PROPIAS_INIT);
    const demoPro = USUARIOS_INIT.find((u) => u.id === "usr_1");
    setCurrentUser(demoPro);
    setSelectedPatientId(null);
    setSection("dashboard");
    pushToast("Ingresaste al modo Demo Clínico.");
  }

  function handleEnterDemoAdmin() {
    setSessionMode("demo");
    const demoAdm = USUARIOS_INIT.find((u) => u.rol === "superadmin");
    setCurrentUser(demoAdm);
    setSelectedPatientId(null);
    setSection("admin");
  }

  async function handleLogout() {
    if (sessionMode === "supabase" && isSupabaseConfigured) {
      await kinesysService.signOut();
    }
    setCurrentUser(null);
    setSelectedPatientId(null);
    setVistaPublica("landing");
  }

  async function handleRefreshLockStatus() {
    if (sessionMode === "supabase" && isSupabaseConfigured && currentUser) {
      try {
        const { data } = await supabase.auth.getUser();
        if (data?.user) {
          await loadSupabaseWorkspace(data.user);
          pushToast("Estado verificado.");
        }
      } catch (err) {
        pushToast(err.message || "No se pudo verificar.");
      }
    } else if (currentUser) {
      const updated = usuarios.find((u) => u.id === currentUser.id);
      if (updated) setCurrentUser(updated);
      pushToast(updated?.suscripcionActiva ? "¡Cuenta activada!" : "Tu cuenta sigue en espera de activación.");
    }
  }

  // ---------------- ADMIN HANDLERS ----------------
  async function handleToggleEstadoUsuario(u) {
    const nuevoEstado = !u.suscripcionActiva;
    const estadoSuscripcion = nuevoEstado ? "activa" : "suspendida";
    const msg = `Admin ${nuevoEstado ? "activó" : "suspendió"} la cuenta de ${u.nombre}`;

    if (sessionMode === "supabase") {
      const updated = await kinesysService.updateProfessionalSubscription(u.id, {
        suscripcionActiva: nuevoEstado,
        estadoSuscripcion,
      });
      setUsuarios((prev) => prev.map((x) => (x.id === u.id ? updated : x)));
      const log = await kinesysService.insertAuditLog(currentUser.id, msg);
      setAuditLogs((prev) => [log, ...prev]);
    } else {
      setUsuarios((prev) =>
        prev.map((x) =>
          x.id === u.id ? { ...x, suscripcionActiva: nuevoEstado, estadoSuscripcion } : x
        )
      );
      addLocalAuditLog(msg);
    }
    pushToast(`Cuenta de ${u.nombre} ${nuevoEstado ? "activada" : "suspendida"}.`);
  }

  async function handleExtend30DaysUsuario(u, nuevoVenc) {
    const msg = `Admin extendió 30 días a ${u.nombre} (hasta ${nuevoVenc})`;
    if (sessionMode === "supabase") {
      const updated = await kinesysService.updateProfessionalSubscription(u.id, {
        suscripcionActiva: true,
        estadoSuscripcion: "activa",
        vencimientoPago: nuevoVenc,
      });
      setUsuarios((prev) => prev.map((x) => (x.id === u.id ? updated : x)));
      const log = await kinesysService.insertAuditLog(currentUser.id, msg);
      setAuditLogs((prev) => [log, ...prev]);
    } else {
      setUsuarios((prev) =>
        prev.map((x) =>
          x.id === u.id
            ? { ...x, suscripcionActiva: true, estadoSuscripcion: "activa", vencimientoPago: nuevoVenc }
            : x
        )
      );
      addLocalAuditLog(msg);
    }
    pushToast(`Suscripción extendida hasta ${nuevoVenc}.`);
  }

  async function handleDeleteUsuario(u) {
    const msg = `Admin eliminó la cuenta de ${u.nombre}`;
    if (sessionMode === "supabase") {
      await kinesysService.deleteProfessionalProfile(u.id);
      setUsuarios((prev) => prev.filter((x) => x.id !== u.id));
      const log = await kinesysService.insertAuditLog(currentUser.id, msg);
      setAuditLogs((prev) => [log, ...prev]);
    } else {
      setUsuarios((prev) => prev.filter((x) => x.id !== u.id));
      addLocalAuditLog(msg);
    }
    pushToast(`Usuario ${u.nombre} eliminado.`);
  }

  async function handleSaveGlobalAnnouncement(texto) {
    if (sessionMode === "supabase") {
      await kinesysService.updateAppConfig({ globalAnnouncement: texto });
      const log = await kinesysService.insertAuditLog(currentUser.id, `Anuncio global actualizado`);
      setAuditLogs((prev) => [log, ...prev]);
    } else {
      addLocalAuditLog(`Admin actualizó el anuncio global`);
    }
    setGlobalAnnouncement(texto);
    pushToast("Anuncio global actualizado.");
  }

  async function handleAddGlobalOS(clean) {
    if (obrasSocialesGlobales.some((o) => o.toLowerCase() === clean.toLowerCase())) {
      pushToast("La obra social ya existe en la lista base.");
      return;
    }
    const next = [...obrasSocialesGlobales, clean];
    if (sessionMode === "supabase") {
      await kinesysService.updateAppConfig({ obrasSocialesGlobales: next });
      const log = await kinesysService.insertAuditLog(currentUser.id, `Obra social global agregada: ${clean}`);
      setAuditLogs((prev) => [log, ...prev]);
    } else {
      addLocalAuditLog(`Admin agregó la obra social global: ${clean}`);
    }
    setObrasSocialesGlobales(next);
    pushToast("Obra social base agregada.");
  }

  async function handleRemoveGlobalOS(os) {
    const next = obrasSocialesGlobales.filter((x) => x !== os);
    if (sessionMode === "supabase") {
      await kinesysService.updateAppConfig({ obrasSocialesGlobales: next });
      const log = await kinesysService.insertAuditLog(currentUser.id, `Obra social global quitada: ${os}`);
      setAuditLogs((prev) => [log, ...prev]);
    } else {
      addLocalAuditLog(`Admin quitó la obra social global: ${os}`);
    }
    setObrasSocialesGlobales(next);
    pushToast(`"${os}" eliminada del catálogo base.`);
  }

  async function handleSavePatientConfig(nextCfg) {
    if (sessionMode === "supabase") {
      await kinesysService.updateAppConfig({ patientConfig: nextCfg });
      const log = await kinesysService.insertAuditLog(currentUser.id, `Configuración del perfil de pacientes actualizada`);
      setAuditLogs((prev) => [log, ...prev]);
    } else {
      addLocalAuditLog("Admin actualizó configuración del perfil de pacientes");
    }
    setPatientConfig(nextCfg);
    pushToast("Perfil de pacientes actualizado para todos los profesionales.");
  }

  // ---------------- OBRAS SOCIALES + CLÍNICA ----------------
  const misObrasSociales = useMemo(() => {
    if (!currentUser || currentUser.rol === "superadmin") return obrasSocialesGlobales;
    const propias = obrasSocialesPropias[currentUser.id] || [];
    return Array.from(new Set([...obrasSocialesGlobales, ...propias]));
  }, [currentUser, obrasSocialesGlobales, obrasSocialesPropias]);

  async function handleAddObraSocialPropia(nombreOS) {
    if (!currentUser) return;
    const clean = nombreOS.trim();
    if (!clean) return;
    if (misObrasSociales.some((o) => o.toLowerCase() === clean.toLowerCase())) return;
    if (sessionMode === "supabase") {
      await kinesysService.addOwnObraSocial(currentUser.id, clean);
    }
    setObrasSocialesPropias((prev) => ({
      ...prev,
      [currentUser.id]: [...(prev[currentUser.id] || []), clean],
    }));
    pushToast(`Obra social "${clean}" agregada a tu consultorio.`);
  }

  const misPacientes = useMemo(() => {
    if (!currentUser || currentUser.rol === "superadmin") return [];
    return pacientes.filter((p) => p.profesionalId === currentUser.id);
  }, [pacientes, currentUser]);

  const misTurnos = useMemo(() => {
    if (!currentUser || currentUser.rol === "superadmin") return [];
    return turnos.filter((t) => t.profesionalId === currentUser.id);
  }, [turnos, currentUser]);

  const misFacturas = useMemo(() => {
    if (!currentUser || currentUser.rol === "superadmin") return [];
    return facturas.filter((f) => f.profesionalId === currentUser.id);
  }, [facturas, currentUser]);

  const misEvolucionesCount = useMemo(() => {
    return misPacientes.reduce((total, p) => total + (evoluciones[p.id]?.length || 0), 0);
  }, [misPacientes, evoluciones]);

  async function handleCreatePatient(data) {
    if (sessionMode === "supabase") {
      const created = await kinesysService.createPatient(currentUser.id, { ...data, avatarColor: C.primary });
      setPacientes((prev) => [created, ...prev]);
    } else {
      setPacientes((prev) => [
        {
          ...data,
          profesionalId: currentUser.id,
          id: `p${Date.now()}`,
          sesionesRealizadas: Math.max(0, Number(data.sesionesRealizadas || 0)),
          sesionesAutorizadas: Math.max(0, Number(data.sesionesAutorizadas || 0)),
          ultimaSesion: "-",
          proximaSesion: "-",
          avatarColor: C.primary,
        },
        ...prev,
      ]);
    }
    pushToast("Paciente creado con éxito.");
  }

  async function handleImportPatients(lista) {
    if (!Array.isArray(lista) || lista.length === 0) return;
    const colores = [C.primary, C.blue, C.amber, C.purple];
    if (sessionMode === "supabase") {
      const creados = [];
      for (let i = 0; i < lista.length; i++) {
        const created = await kinesysService.createPatient(currentUser.id, {
          ...lista[i],
          avatarColor: colores[i % colores.length],
        });
        creados.push(created);
      }
      setPacientes((prev) => [...creados, ...prev]);
    } else {
      const nuevos = lista.map((item, idx) => ({
        ...item,
        profesionalId: currentUser.id,
        id: `p${Date.now()}_${idx}`,
        sesionesRealizadas: Math.max(0, Number(item.sesionesRealizadas || 0)),
        sesionesAutorizadas: Math.max(0, Number(item.sesionesAutorizadas || 0)),
        ultimaSesion: "-",
        proximaSesion: "-",
        avatarColor: colores[idx % colores.length],
      }));
      setPacientes((prev) => [...nuevos, ...prev]);
    }
    pushToast(
      `Se ${lista.length === 1 ? "importó 1 paciente" : `importaron ${lista.length} pacientes`} con éxito.`
    );
  }

  async function handleUpdatePatient(updated) {
    if (sessionMode === "supabase") {
      const saved = await kinesysService.updatePatient(updated);
      setPacientes((prev) => prev.map((x) => (x.id === saved.id ? saved : x)));
    } else {
      setPacientes((prev) => prev.map((x) => (x.id === updated.id ? updated : x)));
    }
    pushToast("Datos del paciente actualizados.");
  }

  async function handleDeletePatient(p) {
    if (sessionMode === "supabase") {
      await kinesysService.deletePatient(p.id);
    }
    setPacientes((prev) => prev.filter((x) => x.id !== p.id));
    pushToast(`Paciente ${p.nombre} ${p.apellido} eliminado.`);
  }

  async function handleSaveEvolucion(patientId, evoData, isEdit) {
    if (isEdit) {
      if (sessionMode === "supabase") {
        const saved = await kinesysService.updateEvolucion(evoData);
        setEvoluciones((prev) => ({
          ...prev,
          [patientId]: (prev[patientId] || []).map((e) => (e.id === saved.id ? saved : e)),
        }));
      } else {
        setEvoluciones((prev) => ({
          ...prev,
          [patientId]: (prev[patientId] || []).map((e) => (e.id === evoData.id ? evoData : e)),
        }));
      }
      pushToast("Evolución modificada.");
      return;
    }

    if (sessionMode === "supabase") {
      const created = await kinesysService.createEvolucion(currentUser.id, patientId, currentUser.nombre, evoData);
      setEvoluciones((prev) => ({ ...prev, [patientId]: [created, ...(prev[patientId] || [])] }));
    } else {
      const nuevaEvo = {
        id: `e${Date.now()}`,
        fecha: getTodayISO(),
        profesional: currentUser.nombre,
        ...evoData,
      };
      setEvoluciones((prev) => ({ ...prev, [patientId]: [nuevaEvo, ...(prev[patientId] || [])] }));
    }
    pushToast("Evolución guardada con éxito.");
  }

  async function handleDeleteEvolucion(patientId, evoId) {
    if (sessionMode === "supabase") {
      await kinesysService.deleteEvolucion(evoId);
    }
    setEvoluciones((prev) => ({
      ...prev,
      [patientId]: (prev[patientId] || []).filter((e) => e.id !== evoId),
    }));
    pushToast("Evolución eliminada.");
  }

  async function adjustPatientSessionsCount(pacienteId, delta) {
    if (!pacienteId || !delta) return;
    const target = pacientes.find((p) => p.id === pacienteId);
    if (!target) return;
    const nextCount = Math.max(0, Number(target.sesionesRealizadas || 0) + delta);
    const updated = { ...target, sesionesRealizadas: nextCount };
    if (sessionMode === "supabase") {
      try {
        const saved = await kinesysService.updatePatient(updated);
        setPacientes((prev) => prev.map((x) => (x.id === saved.id ? saved : x)));
      } catch {
        setPacientes((prev) => prev.map((x) => (x.id === updated.id ? updated : x)));
      }
    } else {
      setPacientes((prev) => prev.map((x) => (x.id === updated.id ? updated : x)));
    }
  }

  async function handleCreateTurno(tData) {
    const estadoInicial = tData.estado || "Confirmado";
    if (sessionMode === "supabase") {
      const created = await kinesysService.createTurno(currentUser.id, {
        ...tData,
        estado: estadoInicial,
        googleSynced: false,
      });
      setTurnos((prev) => [...prev, created]);
    } else {
      setTurnos((prev) => [
        ...prev,
        {
          id: `t${Date.now()}`,
          profesionalId: currentUser.id,
          estado: estadoInicial,
          googleSynced: false,
          ...tData,
        },
      ]);
    }
    if (isTurnoValidoParaSesion({ estado: estadoInicial })) {
      await adjustPatientSessionsCount(tData.pacienteId, 1);
    }
    pushToast("Turno agendado.");
  }

  async function handleUpdateTurno(updated) {
    const prevTurno = turnos.find((t) => t.id === updated.id);
    if (sessionMode === "supabase") {
      const saved = await kinesysService.updateTurno(updated);
      setTurnos((prev) => prev.map((t) => (t.id === saved.id ? saved : t)));
    } else {
      setTurnos((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
    }
    if (prevTurno) {
      const eraValido = isTurnoValidoParaSesion(prevTurno);
      const esValido = isTurnoValidoParaSesion(updated);
      if (prevTurno.pacienteId === updated.pacienteId) {
        if (eraValido && !esValido) await adjustPatientSessionsCount(updated.pacienteId, -1);
        else if (!eraValido && esValido) await adjustPatientSessionsCount(updated.pacienteId, 1);
      } else {
        if (eraValido) await adjustPatientSessionsCount(prevTurno.pacienteId, -1);
        if (esValido) await adjustPatientSessionsCount(updated.pacienteId, 1);
      }
    }
    pushToast("Turno actualizado.");
  }

  async function handleDeleteTurno(turno) {
    if (sessionMode === "supabase") {
      await kinesysService.deleteTurno(turno.id);
    }
    setTurnos((prev) => prev.filter((t) => t.id !== turno.id));
    if (isTurnoValidoParaSesion(turno)) {
      await adjustPatientSessionsCount(turno.pacienteId, -1);
    }
    pushToast("Turno eliminado.");
  }

  async function handleChangeTurnoEstado(id, nuevoEstado) {
    const prevTurno = turnos.find((t) => t.id === id);
    if (sessionMode === "supabase") {
      await kinesysService.updateTurnoEstado(id, nuevoEstado);
    }
    setTurnos((prev) => prev.map((t) => (t.id === id ? { ...t, estado: nuevoEstado } : t)));

    if (prevTurno) {
      const eraValido = isTurnoValidoParaSesion(prevTurno);
      const esValido = isTurnoValidoParaSesion({ estado: nuevoEstado });
      if (eraValido && !esValido) {
        await adjustPatientSessionsCount(prevTurno.pacienteId, -1);
      } else if (!eraValido && esValido) {
        await adjustPatientSessionsCount(prevTurno.pacienteId, 1);
      }
    }
    pushToast(`Turno marcado como ${nuevoEstado}.`);
  }
  async function handleUpdateRecoveredPassword(e) {
  e.preventDefault();
  if (newPassword.length < 6) {
    pushToast("La contraseña debe tener al menos 6 caracteres.");
    return;
  }
  setResetSaving(true);
  try {
    await kinesysService.updatePassword(newPassword);
    setShowResetModal(false);
    setNewPassword("");
    if (!currentUser) {
      setVistaPublica("login");
    }
    pushToast("Contraseña actualizada con éxito. Ya podés iniciar sesión.");
  } catch (err) {
    pushToast(err.message || "Error al actualizar la contraseña.");
  } finally {
    setResetSaving(false);
  }
}

  async function handleSaveFactura(data, isEdit) {
    if (isEdit) {
      if (sessionMode === "supabase") {
        const saved = await kinesysService.updateFactura(data);
        setFacturas((prev) => prev.map((f) => (f.id === saved.id ? saved : f)));
      } else {
        setFacturas((prev) => prev.map((f) => (f.id === data.id ? data : f)));
      }
      pushToast("Factura actualizada.");
      return;
    }

    if (sessionMode === "supabase") {
      const created = await kinesysService.createFactura(currentUser.id, data);
      setFacturas((prev) => [created, ...prev]);
    } else {
      setFacturas((prev) => [...prev, { ...data, profesionalId: currentUser.id, id: `f${Date.now()}` }]);
    }
    pushToast("Factura agregada con éxito.");
  }

  async function handleMarcarFacturado(f) {
    const updated = { ...f, estado: "Facturado" };
    if (sessionMode === "supabase") {
      await kinesysService.updateFactura(updated);
    }
    setFacturas((prev) => prev.map((x) => (x.id === f.id ? updated : x)));
    pushToast("Factura marcada como facturada.");
  }

  async function handleDeleteFactura(id) {
    if (sessionMode === "supabase") {
      await kinesysService.deleteFactura(id);
    }
    setFacturas((prev) => prev.filter((f) => f.id !== id));
    pushToast("Factura eliminada.");
  }

  async function handleAddDocumento(patientId, kind, doc) {
    if (sessionMode === "supabase") {
      const created = await kinesysService.uploadDocument(currentUser.id, patientId, kind, doc);
      const setter = kind === "estudio" ? setEstudios : setArchivos;
      setter((prev) => ({ ...prev, [patientId]: [created, ...(prev[patientId] || [])] }));
    } else {
      const setter = kind === "estudio" ? setEstudios : setArchivos;
      setter((prev) => ({
        ...prev,
        [patientId]: [
          ...(prev[patientId] || []),
          {
            id: `${kind[0]}${Date.now()}`,
            titulo: doc.titulo,
            fecha: doc.fecha,
            categoria: doc.categoria,
            tipo: doc.categoria,
            nota: doc.nota,
            fileName: doc.fileName,
            fileUrl: doc.fileUrl,
          },
        ],
      }));
    }
    pushToast(kind === "estudio" ? "Estudio médico cargado." : "Archivo adjuntado.");
  }

  async function handleDeleteDocumento(patientId, kind, doc) {
    if (sessionMode === "supabase") {
      await kinesysService.deleteDocument(doc);
    }
    const setter = kind === "estudio" ? setEstudios : setArchivos;
    setter((prev) => ({
      ...prev,
      [patientId]: (prev[patientId] || []).filter((x) => x.id !== doc.id),
    }));
    pushToast(kind === "estudio" ? "Estudio eliminado." : "Archivo eliminado.");
  }

  async function handleDownloadDocumento(item) {
    if (sessionMode === "supabase" && item.storagePath) {
      const url = await kinesysService.getDocumentSignedUrl(item.storagePath);
      window.open(url, "_blank", "noopener,noreferrer");
      return;
    }
    if (item.fileUrl) {
      const a = document.createElement("a");
      a.href = item.fileUrl;
      a.download = item.fileName || item.titulo;
      a.click();
      return;
    }
    pushToast(`"${item.titulo}" es un registro demo (subí un archivo real para descargarlo).`);
  }

  // ---------------- RENDER ----------------
  if (authLoading) {
    return (
      <>
        <FontStyles />
        <div className="kf-body" style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", color: C.slate }}>
          Cargando Kinesys...
        </div>
      </>
    );
  }

  const resetPasswordModal = showResetModal ? (
    <Modal title="Nueva contraseña" onClose={() => setShowResetModal(false)} width={400}>
      <form onSubmit={handleUpdateRecoveredPassword}>
        <Field label="Ingresá tu nueva contraseña *">
          <input
            type="password"
            required
            minLength={6}
            style={inputStyle}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="Mínimo 6 caracteres"
          />
        </Field>
        <button
          type="submit"
          disabled={resetSaving}
          style={{
            width: "100%",
            padding: "10px 0",
            borderRadius: 9,
            border: "none",
            background: C.primary,
            color: "#fff",
            fontWeight: 600,
            cursor: resetSaving ? "wait" : "pointer",
            marginTop: 8,
          }}
        >
          {resetSaving ? "Guardando..." : "Guardar contraseña"}
        </button>
      </form>
    </Modal>
  ) : null;

  if (!currentUser) {
    return (
      <>
        <FontStyles />
        {vistaPublica === "landing" ? (
          <LandingPage
            onGoToLogin={() => setVistaPublica("login")}
            onGoToRegister={() => setVistaPublica("register")}
            onEnterDemoProfesional={handleEnterDemoProfesional}
          />
        ) : (
          <LoginScreen
            key={vistaPublica}
            initialMode={vistaPublica === "register" ? "register" : "login"}
            isSupabaseConfigured={isSupabaseConfigured}
            onLogin={handleLogin}
            onRegister={handleRegister}
            onResetPassword={handleResetPassword}
            onEnterDemoProfesional={handleEnterDemoProfesional}
            onEnterDemoAdmin={handleEnterDemoAdmin}
            onBackToLanding={() => setVistaPublica("landing")}
          />
        )}
        {resetPasswordModal}
        <Toast message={toast} />
      </>
    );
  }

  if (!currentUser.suscripcionActiva && currentUser.rol !== "superadmin") {
    return (
      <>
        <FontStyles />
        <SubscriptionLockScreen
          user={currentUser}
          onRefreshStatus={handleRefreshLockStatus}
          onLogout={handleLogout}
        />
        {resetPasswordModal}
        <Toast message={toast} />
      </>
    );
  }

  const patient = misPacientes.find((p) => p.id === selectedPatientId);

  return (
    <>
      <FontStyles />
      <Shell
        section={section === "patientDetail" ? "patients" : section}
        setSection={setSection}
        currentUser={currentUser}
        onLogout={handleLogout}
        globalAnnouncement={globalAnnouncement}
      >
        <Suspense fallback={<div style={{ padding: 24, color: C.slate, fontSize: 13.5 }}>Cargando...</div>}>
        {section === "admin" && currentUser.rol === "superadmin" && (
          <AdminView
            usuarios={usuarios}
            onToggleEstadoUsuario={handleToggleEstadoUsuario}
            onExtend30DaysUsuario={handleExtend30DaysUsuario}
            onDeleteUsuario={handleDeleteUsuario}
            auditLogs={auditLogs}
            globalAnnouncement={globalAnnouncement}
            onSaveGlobalAnnouncement={handleSaveGlobalAnnouncement}
            obrasSocialesGlobales={obrasSocialesGlobales}
            onAddGlobalOS={handleAddGlobalOS}
            onRemoveGlobalOS={handleRemoveGlobalOS}
            patientConfig={patientConfig}
            onSavePatientConfig={handleSavePatientConfig}
          />
        )}

        {section === "dashboard" && currentUser.rol !== "superadmin" && (
          <Dashboard
            currentUser={currentUser}
            pacientes={misPacientes}
            turnos={misTurnos}
            facturas={misFacturas}
            evolucionesCount={misEvolucionesCount}
            setSection={setSection}
            openPatient={(id) => {
              setSelectedPatientId(id);
              setSection("patientDetail");
            }}
          />
        )}

        {section === "patients" && currentUser.rol !== "superadmin" && (
          <PatientsView
            pacientes={misPacientes}
            onCreatePatient={handleCreatePatient}
            onImportPatients={handleImportPatients}
            onUpdatePatient={handleUpdatePatient}
            onDeletePatient={handleDeletePatient}
            obrasSociales={misObrasSociales}
            onAddObraSocialPropia={handleAddObraSocialPropia}
            patientConfig={patientConfig}
            openPatient={(id) => {
              setSelectedPatientId(id);
              setSection("patientDetail");
            }}
            onAddEvolucion={handleSaveEvolucion}
            onNuevoTurnoPaciente={(p, turnoData) =>
              handleCreateTurno({
                pacienteId: p.id,
                fecha: turnoData?.fecha || getTodayISO(),
                hora: turnoData?.hora || "10:00",
                tipo: turnoData?.tipo || "Control",
              })
            }
          />
        )}

        {section === "patientDetail" && patient && currentUser.rol !== "superadmin" && (
          <PatientDetail
            currentUser={currentUser}
            patient={patient}
            onBack={() => setSection("patients")}
            evoluciones={evoluciones[patient.id] || []}
            archivos={archivos[patient.id] || []}
            estudios={estudios[patient.id] || []}
            turnos={misTurnos.filter((t) => t.pacienteId === patient.id)}
            facturas={misFacturas.filter((f) => f.pacienteId === patient.id)}
            pacientes={misPacientes}
            onUpdatePatient={handleUpdatePatient}
            onSaveEvolucion={handleSaveEvolucion}
            onDeleteEvolucion={handleDeleteEvolucion}
            onSaveFactura={handleSaveFactura}
            onDeleteFactura={handleDeleteFactura}
            onChangeTurnoEstado={handleChangeTurnoEstado}
            onAddDocumento={handleAddDocumento}
            onDeleteDocumento={handleDeleteDocumento}
            onDownloadDocumento={handleDownloadDocumento}
            pushToast={pushToast}
            obrasSociales={misObrasSociales}
            onAddObraSocialPropia={handleAddObraSocialPropia}
            patientConfig={patientConfig}
          />
        )}

        {section === "turnos" && currentUser.rol !== "superadmin" && (
          <TurnosView
            pacientes={misPacientes}
            turnos={misTurnos}
            onCreateTurno={handleCreateTurno}
            onUpdateTurno={handleUpdateTurno}
            onDeleteTurno={handleDeleteTurno}
            onChangeTurnoEstado={handleChangeTurnoEstado}
          />
        )}

        {section === "facturacion" && currentUser.rol !== "superadmin" && (
          <FacturacionView
            pacientes={misPacientes}
            turnos={misTurnos}
            facturas={misFacturas}
            obrasSociales={misObrasSociales}
            onSaveFactura={handleSaveFactura}
            onDeleteFactura={handleDeleteFactura}
            onMarcarFacturado={handleMarcarFacturado}
          />
        )}

        {section === "informes" && currentUser.rol !== "superadmin" && (
          <InformesView
            currentUser={currentUser}
            pacientes={misPacientes}
            evoluciones={evoluciones}
            pushToast={pushToast}
          />
        )}
        </Suspense>
      </Shell>
      {resetPasswordModal}
      <Toast message={toast} />
    </>
  );
}
