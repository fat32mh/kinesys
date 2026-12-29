// Supabase Edge Function: notify-account-events
// Recibe Database Webhooks de public.profiles (INSERT y UPDATE) y envía emails con Resend.
//
// Secrets requeridos en Supabase (Edge Functions -> Secrets):
// - RESEND_API_KEY : API key de Resend (re_...)
// - FROM_EMAIL     : Remitente verificado en tu dominio (ej: "Kinesys <hola@tudominio.com.ar>")
// - ADMIN_EMAIL    : Tu email de SuperAdmin (ej: "hernandez0mariana0@gmail.com")
// - APP_URL        : URL pública de tu app (ej: "https://tudominio.com.ar")
// - WEBHOOK_SECRET : Clave secreta propia que también pondrás en el header x-webhook-secret del Webhook

interface ProfileRecord {
  id: string;
  email: string;
  nombre: string;
  especialidad?: string;
  matricula?: string;
  rol: string;
  suscripcion_activa: boolean;
  estado_suscripcion?: string;
}

interface WebhookPayload {
  type: "INSERT" | "UPDATE" | "DELETE";
  table: string;
  schema: string;
  record: ProfileRecord | null;
  old_record: ProfileRecord | null;
}

function escapeHtml(value: unknown): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

async function sendResendEmail(params: {
  apiKey: string;
  from: string;
  to: string;
  subject: string;
  html: string;
}) {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${params.apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: params.from,
      to: [params.to],
      subject: params.subject,
      html: params.html,
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Resend error (${res.status}): ${errText}`);
  }
  return await res.json();
}

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { "Content-Type": "application/json" },
    });
  }

  // Verificación del secreto del webhook (evita llamadas externas no autorizadas)
  const expectedSecret = Deno.env.get("WEBHOOK_SECRET");
  if (expectedSecret) {
    const provided = req.headers.get("x-webhook-secret");
    if (provided !== expectedSecret) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { "Content-Type": "application/json" },
      });
    }
  }

  const resendApiKey = Deno.env.get("RESEND_API_KEY");
  const fromEmail = Deno.env.get("FROM_EMAIL") || "Kinesys <onboarding@resend.dev>";
  const adminEmail = Deno.env.get("ADMIN_EMAIL") || "hernandez0mariana0@gmail.com";
  const appUrl = (Deno.env.get("APP_URL") || "https://kinesys.app").replace(/\/$/, "");

  if (!resendApiKey) {
    return new Response(JSON.stringify({ error: "Missing RESEND_API_KEY secret" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }

  try {
    const payload = (await req.json()) as WebhookPayload;
    const rec = payload.record;
    const oldRec = payload.old_record;

    // 1) NUEVO PROFESIONAL REGISTRADO -> Avisar al SuperAdmin
    if (payload.type === "INSERT" && rec && rec.rol === "profesional") {
      const nombre = escapeHtml(rec.nombre || "Profesional");
      const email = escapeHtml(rec.email);
      const especialidad = escapeHtml(rec.especialidad || "Kinesiólogo/a");
      const matricula = escapeHtml(rec.matricula || "En trámite");

      await sendResendEmail({
        apiKey: resendApiKey,
        from: fromEmail,
        to: adminEmail,
        subject: `[Kinesys] Nueva solicitud de cuenta: ${rec.nombre || rec.email}`,
        html: `
          <div style="font-family: Inter, Arial, sans-serif; max-width: 560px; margin: 0 auto; color: #132420;">
            <div style="background: #0F6B5C; color: #ffffff; padding: 20px 24px; border-radius: 12px 12px 0 0;">
              <h2 style="margin: 0; font-size: 18px;">Nueva cuenta pendiente en Kinesys</h2>
            </div>
            <div style="border: 1px solid #E1E8E5; border-top: none; padding: 24px; border-radius: 0 0 12px 12px; background: #ffffff;">
              <p style="margin: 0 0 14px; font-size: 14px; color: #3F524D;">
                Se registró un nuevo profesional y quedó en espera de activación:
              </p>
              <table style="width: 100%; border-collapse: collapse; font-size: 14px; margin-bottom: 20px;">
                <tr><td style="padding: 6px 0; color: #6B7C77;"><b>Profesional:</b></td><td style="padding: 6px 0;">${nombre}</td></tr>
                <tr><td style="padding: 6px 0; color: #6B7C77;"><b>Email:</b></td><td style="padding: 6px 0;">${email}</td></tr>
                <tr><td style="padding: 6px 0; color: #6B7C77;"><b>Especialidad:</b></td><td style="padding: 6px 0;">${especialidad}</td></tr>
                <tr><td style="padding: 6px 0; color: #6B7C77;"><b>Matrícula:</b></td><td style="padding: 6px 0;">${matricula}</td></tr>
              </table>
              <a href="${escapeHtml(appUrl)}" style="display: inline-block; background: #0F6B5C; color: #ffffff; text-decoration: none; padding: 11px 18px; border-radius: 9px; font-weight: 600; font-size: 14px;">
                Ir al Panel SuperAdmin
              </a>
            </div>
          </div>
        `,
      });

      return new Response(JSON.stringify({ ok: true, event: "admin_notified" }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }

    // 2) CUENTA ACTIVADA POR SUPERADMIN -> Avisar al profesional
    if (
      payload.type === "UPDATE" &&
      rec &&
      oldRec &&
      rec.rol === "profesional" &&
      oldRec.suscripcion_activa === false &&
      rec.suscripcion_activa === true
    ) {
      const nombre = escapeHtml(rec.nombre || "Profesional");

      await sendResendEmail({
        apiKey: resendApiKey,
        from: fromEmail,
        to: rec.email,
        subject: "¡Tu cuenta en Kinesys ya está habilitada!",
        html: `
          <div style="font-family: Inter, Arial, sans-serif; max-width: 560px; margin: 0 auto; color: #132420;">
            <div style="background: #0F6B5C; color: #ffffff; padding: 20px 24px; border-radius: 12px 12px 0 0;">
              <h2 style="margin: 0; font-size: 18px;">¡Bienvenido/a a Kinesys!</h2>
            </div>
            <div style="border: 1px solid #E1E8E5; border-top: none; padding: 24px; border-radius: 0 0 12px 12px; background: #ffffff;">
              <p style="margin: 0 0 12px; font-size: 15px;">Hola <b>${nombre}</b>,</p>
              <p style="margin: 0 0 18px; font-size: 14px; color: #3F524D; line-height: 1.6;">
                Te avisamos que tu cuenta profesional en <b>Kinesys</b> ya fue activada. Podés ingresar ahora mismo con tu email y contraseña para comenzar a gestionar tus pacientes, turnos, mapa de dolor y facturación.
              </p>
              <a href="${escapeHtml(appUrl)}" style="display: inline-block; background: #0F6B5C; color: #ffffff; text-decoration: none; padding: 12px 20px; border-radius: 9px; font-weight: 600; font-size: 14px;">
                Ingresar a Kinesys
              </a>
              <p style="margin: 20px 0 0; font-size: 12.5px; color: #6B7C77;">
                Si necesitás ayuda para dar tus primeros pasos o importar tus pacientes desde Excel, respondé a este correo.
              </p>
            </div>
          </div>
        `,
      });

      return new Response(JSON.stringify({ ok: true, event: "user_activated_notified" }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ ok: true, ignored: true }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unexpected error";
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
});
