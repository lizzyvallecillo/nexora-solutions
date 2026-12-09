// =====================================================================
//  Cliente único de Supabase para toda la aplicación
// =====================================================================
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';
import { SUPABASE_URL, SUPABASE_ANON_KEY } from './config.js';

// true cuando ya se reemplazaron los valores de ejemplo en config.js
export const supabaseConfigurado =
  !SUPABASE_URL.includes('TU-PROYECTO') && !SUPABASE_ANON_KEY.startsWith('TU-');

export const supabase = supabaseConfigurado
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: { persistSession: true, autoRefreshToken: true, storageKey: 'nexora-sesion' },
    })
  : null;

/**
 * Cliente temporal SIN sesión persistente. Se usa solo como respaldo para
 * registrar un usuario nuevo sin cerrar la sesión del Administrador.
 */
export function crearClienteTemporal() {
  return createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false, storageKey: 'nexora-temporal' },
  });
}
