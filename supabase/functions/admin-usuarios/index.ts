// =====================================================================
//  NEXORA SOLUTIONS · Edge Function "admin-usuarios"
//  Crea usuarios nuevos desde el panel del Administrador.
//
//  Por qué existe: crear cuentas con la API de administración requiere la
//  clave service_role, que JAMÁS debe ir en el JavaScript del navegador.
//  Esta función corre en los servidores de Supabase, donde la clave está
//  disponible como variable de entorno segura.
//
//  Despliegue (opción sin instalar nada):
//    Supabase → Edge Functions → "Deploy a new function" → "Via Editor"
//    Nombre: admin-usuarios  → pega este archivo → Deploy.
// =====================================================================
import { createClient } from "jsr:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

const ROLES = ["administrador", "empleado"];

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "Método no permitido" }, 405);

  try {
    const url = Deno.env.get("SUPABASE_URL")!;
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    // 1) ¿Quién hace la petición? Se valida el token del usuario que llama.
    const clienteUsuario = createClient(url, anonKey, {
      global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } },
    });
    const { data: { user }, error: errUsuario } = await clienteUsuario.auth.getUser();
    if (errUsuario || !user) return json({ error: "Sesión no válida." }, 401);

    // 2) ¿Es Administrador activo? Se consulta con privilegios de servidor.
    const admin = createClient(url, serviceKey, { auth: { persistSession: false } });
    const { data: perfil } = await admin
      .from("perfiles").select("rol, activo").eq("id", user.id).single();
    if (!perfil || perfil.rol !== "administrador" || !perfil.activo) {
      return json({ error: "Solo un Administrador puede crear usuarios." }, 403);
    }

    // 3) Validar datos recibidos
    const body = await req.json();
    if (body.accion !== "crear") return json({ error: "Acción no soportada." }, 400);

    const correo = String(body.correo ?? "").trim().toLowerCase();
    const password = String(body.password ?? "");
    const nombre = String(body.nombre_completo ?? "").trim();
    const telefono = String(body.telefono ?? "").trim() || null;
    const rol = String(body.rol ?? "empleado");

    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(correo)) return json({ error: "Correo no válido." }, 400);
    if (password.length < 8) return json({ error: "La contraseña debe tener al menos 8 caracteres." }, 400);
    if (nombre.length < 3) return json({ error: "Escribe el nombre completo." }, 400);
    if (!ROLES.includes(rol)) return json({ error: "Rol no válido." }, 400);

    // 4) Crear la cuenta en Supabase Auth (ya confirmada)
    const { data: creado, error: errCrear } = await admin.auth.admin.createUser({
      email: correo,
      password,
      email_confirm: true,
      user_metadata: { nombre_completo: nombre },
    });
    if (errCrear) {
      const msg = /already|registered|exists/i.test(errCrear.message)
        ? "Ya existe una cuenta con ese correo."
        : errCrear.message;
      return json({ error: msg }, 400);
    }

    // 5) El trigger ya creó el perfil; aquí se asigna rol y se activa
    const { error: errPerfil } = await admin
      .from("perfiles")
      .update({ nombre_completo: nombre, telefono, rol, activo: true })
      .eq("id", creado.user.id);
    if (errPerfil) return json({ error: errPerfil.message }, 400);

    return json({ ok: true, id: creado.user.id });
  } catch (e) {
    return json({ error: e instanceof Error ? e.message : "Error inesperado." }, 500);
  }
});
