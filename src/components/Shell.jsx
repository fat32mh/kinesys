import { useMemo, useState } from "react";
import {
  Activity,
  Bell,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  FileText,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Menu,
  MessageCircle,
  Receipt,
  Shield,
  Users,
  X,
} from "lucide-react";
import { C } from "../theme/tokens";

const SUPPORT_WHATSAPP_NUMBER =
  (import.meta.env.VITE_SUPPORT_WHATSAPP || "549TU_NUMERO").replace(/\D/g, "") || "549TU_NUMERO";

export function Shell({ section, setSection, currentUser, onLogout, globalAnnouncement, children }) {
  const [collapsed, setCollapsed] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const isAdmin = currentUser?.rol === "superadmin";

  const whatsappSupportUrl = useMemo(() => {
    const who = currentUser?.nombre
      ? `${currentUser.nombre}${currentUser.email ? ` (${currentUser.email})` : ""}`
      : currentUser?.email || "profesional";
    const text = `Hola! Soy ${who} y necesito ayuda con Kinesys.`;
    return `https://wa.me/${SUPPORT_WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
  }, [currentUser]);

  const navItems = useMemo(() => {
    if (isAdmin) {
      return [{ id: "admin", label: "Panel SuperAdmin", icon: Shield }];
    }
    return [
      { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
      { id: "patients", label: "Mis pacientes", icon: Users },
      { id: "turnos", label: "Turnos", icon: CalendarDays },
      { id: "facturacion", label: "Facturación", icon: Receipt },
      { id: "informes", label: "Informes", icon: FileText },
    ];
  }, [isAdmin]);

  function handleNavigate(id) {
    setSection(id);
    setDrawerOpen(false);
  }

  return (
    <div className="kf-body" style={{ display: "flex", minHeight: "100vh", width: "100%", background: C.bg, position: "relative" }}>
      <aside
        className="kf-desktop-sidebar"
        style={{
          width: collapsed ? 72 : 232,
          background: C.surface,
          borderRight: `1px solid ${C.border}`,
          display: "flex",
          flexDirection: "column",
          transition: "width .18s",
          flexShrink: 0,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "20px 18px", borderBottom: `1px solid ${C.border}` }}>
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: 9,
              background: isAdmin ? C.purple : C.primary,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <Activity size={17} color="#fff" />
          </div>
          {!collapsed && <span className="kf-display" style={{ fontSize: 17, fontWeight: 700, color: C.ink }}>Kinesys</span>}
        </div>

        <nav style={{ flex: 1, padding: 12 }}>
          {navItems.map((n) => {
            const active = section === n.id;
            return (
              <button
                key={n.id}
                type="button"
                onClick={() => handleNavigate(n.id)}
                className="kf-focus"
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 11,
                  width: "100%",
                  padding: "10px 12px",
                  borderRadius: 10,
                  border: "none",
                  marginBottom: 3,
                  cursor: "pointer",
                  background: active ? (isAdmin ? C.purpleBg : C.primaryLight) : "transparent",
                  color: active ? (isAdmin ? C.purple : C.primaryDark) : C.inkSoft,
                  fontWeight: active ? 600 : 500,
                  fontSize: 14,
                  transition: "background .15s",
                }}
              >
                <n.icon size={18} strokeWidth={2} />
                {!collapsed && n.label}
              </button>
            );
          })}
        </nav>

        <div style={{ padding: 12, borderTop: `1px solid ${C.border}` }}>
          <button
            type="button"
            onClick={() => setCollapsed(!collapsed)}
            className="kf-focus"
            style={{
              display: "flex",
              alignItems: "center",
              gap: 11,
              width: "100%",
              padding: "9px 12px",
              borderRadius: 10,
              border: "none",
              background: "transparent",
              color: C.slate,
              cursor: "pointer",
              fontSize: 13,
              marginBottom: 4,
            }}
          >
            {collapsed ? <ChevronRight size={17} /> : <ChevronLeft size={17} />}
            {!collapsed && "Contraer"}
          </button>
          {!isAdmin && (
            <a
              href={whatsappSupportUrl}
              target="_blank"
              rel="noopener noreferrer"
              title="Soporte por WhatsApp"
              className="kf-focus"
              style={{
                display: "flex",
                alignItems: "center",
                gap: 11,
                width: "100%",
                padding: "9px 12px",
                borderRadius: 10,
                background: C.primaryLight,
                color: C.primaryDark,
                textDecoration: "none",
                fontSize: 13,
                fontWeight: 600,
                marginBottom: 4,
              }}
            >
              <MessageCircle size={17} />
              {!collapsed && "Soporte por WhatsApp"}
            </a>
          )}
          <button
            type="button"
            onClick={onLogout}
            className="kf-focus"
            style={{
              display: "flex",
              alignItems: "center",
              gap: 11,
              width: "100%",
              padding: "9px 12px",
              borderRadius: 10,
              border: "none",
              background: "transparent",
              color: C.coral,
              cursor: "pointer",
              fontSize: 13.5,
              fontWeight: 500,
            }}
          >
            <LogOut size={17} />
            {!collapsed && "Cerrar sesión"}
          </button>
        </div>
      </aside>

      {drawerOpen && (
        <div
          className="kf-mobile-drawer"
          style={{ position: "fixed", inset: 0, background: "rgba(19,36,32,0.45)", zIndex: 70, display: "flex" }}
          onClick={() => setDrawerOpen(false)}
        >
          <aside
            onClick={(e) => e.stopPropagation()}
            style={{
              width: 260,
              maxWidth: "82vw",
              background: C.surface,
              height: "100%",
              display: "flex",
              flexDirection: "column",
              padding: 16,
              boxShadow: "0 12px 40px rgba(0,0,0,0.2)",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <div style={{ width: 30, height: 30, borderRadius: 8, background: isAdmin ? C.purple : C.primary, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Activity size={16} color="#fff" />
                </div>
                <span className="kf-display" style={{ fontSize: 16, fontWeight: 700, color: C.ink }}>Kinesys</span>
              </div>
              <button type="button" onClick={() => setDrawerOpen(false)} style={{ border: "none", background: "none", cursor: "pointer", color: C.slate }}>
                <X size={20} />
              </button>
            </div>

            <nav style={{ flex: 1 }}>
              {navItems.map((n) => {
                const active = section === n.id;
                return (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => handleNavigate(n.id)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 11,
                      width: "100%",
                      padding: "11px 12px",
                      borderRadius: 10,
                      border: "none",
                      marginBottom: 4,
                      cursor: "pointer",
                      background: active ? (isAdmin ? C.purpleBg : C.primaryLight) : "transparent",
                      color: active ? (isAdmin ? C.purple : C.primaryDark) : C.inkSoft,
                      fontWeight: active ? 600 : 500,
                      fontSize: 14,
                    }}
                  >
                    <n.icon size={18} />
                    {n.label}
                  </button>
                );
              })}
            </nav>

            {!isAdmin && (
              <a
                href={whatsappSupportUrl}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  width: "100%",
                  padding: "10px 12px",
                  borderRadius: 10,
                  background: C.primaryLight,
                  color: C.primaryDark,
                  textDecoration: "none",
                  fontSize: 13.5,
                  fontWeight: 600,
                  marginBottom: 8,
                }}
              >
                <MessageCircle size={17} /> Soporte por WhatsApp
              </a>
            )}

            <button
              type="button"
              onClick={onLogout}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                width: "100%",
                padding: "10px 12px",
                borderRadius: 10,
                border: "none",
                background: C.coralBg,
                color: C.coral,
                cursor: "pointer",
                fontSize: 13.5,
                fontWeight: 600,
              }}
            >
              <LogOut size={17} /> Cerrar sesión
            </button>
          </aside>
        </div>
      )}

      <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
        <header
          style={{
            height: 62,
            borderBottom: `1px solid ${C.border}`,
            background: C.surface,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "0 16px",
            flexShrink: 0,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <button
              type="button"
              className="kf-mobile-header-btn"
              onClick={() => setDrawerOpen(true)}
              style={{ border: "none", background: "none", color: C.ink, cursor: "pointer", padding: 4 }}
              aria-label="Abrir menú"
            >
              <Menu size={22} />
            </button>
            <p style={{ margin: 0, fontSize: 12.5, color: C.slate }}>
              {new Date().toLocaleDateString("es-AR", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
            </p>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <button type="button" className="kf-focus" style={{ position: "relative", background: "none", border: "none", cursor: "pointer", color: C.inkSoft }}>
              <Bell size={19} />
              <span style={{ position: "absolute", top: -2, right: -2, width: 7, height: 7, borderRadius: 99, background: C.coral }} />
            </button>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <div
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 99,
                  background: isAdmin ? C.purple : C.primary,
                  color: "#fff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 13,
                  fontWeight: 700,
                }}
              >
                {currentUser?.nombre ? currentUser.nombre.slice(0, 2).toUpperCase() : "US"}
              </div>
              <div style={{ lineHeight: 1.2 }} className="kf-desktop-sidebar">
                <p style={{ margin: 0, fontSize: 13.5, fontWeight: 600, color: C.ink }}>{currentUser?.nombre}</p>
                <p style={{ margin: 0, fontSize: 11.5, color: C.slate }}>
                  {currentUser?.especialidad} · {currentUser?.matricula}
                </p>
              </div>
            </div>
          </div>
        </header>

        {globalAnnouncement && (
          <div
            style={{
              background: C.blueBg,
              color: C.blue,
              padding: "8px 20px",
              fontSize: 12.5,
              fontWeight: 600,
              display: "flex",
              alignItems: "center",
              gap: 8,
              borderBottom: `1px solid ${C.border}`,
            }}
          >
            <Megaphone size={15} /> <span><b>Aviso Kinesys:</b> {globalAnnouncement}</span>
          </div>
        )}

        <main className="kf-main-content" style={{ flex: 1, overflowY: "auto", padding: 28 }}>
          {children}
        </main>

        {!isAdmin && (
          <nav
            className="kf-bottom-nav"
            style={{
              display: "none",
              position: "fixed",
              bottom: 0,
              left: 0,
              right: 0,
              background: C.surface,
              borderTop: `1px solid ${C.border}`,
              justifyContent: "space-around",
              padding: "6px 4px",
              zIndex: 40,
            }}
          >
            {navItems.map((n) => {
              const active = section === n.id;
              return (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => handleNavigate(n.id)}
                  style={{
                    border: "none",
                    background: "none",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: 2,
                    color: active ? C.primary : C.slate,
                    fontSize: 10.5,
                    fontWeight: active ? 700 : 500,
                    cursor: "pointer",
                    padding: "4px 6px",
                  }}
                >
                  <n.icon size={18} />
                  <span>{n.label === "Mis pacientes" ? "Pacientes" : n.label}</span>
                </button>
              );
            })}
          </nav>
        )}
      </div>
    </div>
  );
}
