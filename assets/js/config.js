// =====================================================================
//  CONFIGURACIÓN DE SUPABASE
//  Copia estos dos valores desde: Supabase → Project Settings → API
//    · Project URL           → SUPABASE_URL
//    · anon / public key     → SUPABASE_ANON_KEY  (o "Publishable key")
//
//  ✅ La clave "anon" SÍ puede ir en el navegador: está protegida por RLS.
//  ❌ NUNCA pegues aquí la clave "service_role" / "secret".
// =====================================================================
export const SUPABASE_URL = 'https://witelvflieeexxnrkimo.supabase.co/rest/v1/1';
export const SUPABASE_ANON_KEY = 'sb_publishable_rnSYi80EQcxgyFd0HloZBQ_q2ioJ-7Q';

// Nombre de la Edge Function que crea usuarios (supabase/functions/admin-usuarios)
export const FUNCION_USUARIOS = 'admin-usuarios';

// Bucket de Storage para imágenes de servicios
export const BUCKET_IMAGENES = 'servicios';
