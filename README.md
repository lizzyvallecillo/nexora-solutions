# NEXORA SOLUTIONS

Sitio web corporativo y panel de gestión para **NEXORA SOLUTIONS**, empresa tecnológica ficticia que ofrece soluciones digitales y soporte técnico.
Proyecto del **Parcial III · Traductores e Intérpretes II**.

| | |
|---|---|
| **Frontend** | HTML5, CSS3 y JavaScript (módulos ES, sin frameworks) |
| **Base de datos y autenticación** | Supabase (PostgreSQL + Auth + Storage + RLS + Edge Function) |
| **Código** | GitHub |
| **Publicación** | Vercel |

---

## 1. Páginas del sistema

| Archivo | Acceso | Qué hace |
|---|---|---|
| `index.html` | Público | Bienvenida, frase de valor, servicios destacados, por qué elegirnos, proceso y llamada a contactar |
| `servicios.html` | Público | Catálogo con tarjetas (imagen, nombre, descripción, detalles, precio y tiempo), filtro por categoría y búsqueda |
| `contacto.html` | Público | Ubicación, teléfono, correo y horario (**datos ficticios**) + formulario validado que se guarda en Supabase |
| `login.html` | Público | Inicio de sesión con validación, notificaciones estilizadas y redirección según el rol |
| `dashboard.html` | Empleado y Administrador | Agregar, consultar, editar, eliminar, publicar/ocultar y destacar servicios. Bandeja de mensajes de contacto |
| `usuarios.html` | **Solo Administrador** | Crear, consultar, editar (nombre, teléfono, rol, estado) y eliminar usuarios |

Redirección después del login:
- **Administrador** → `usuarios.html` (y puede ir a Servicios desde el menú)
- **Empleado** → `dashboard.html` (no ve ni puede abrir Usuarios)

> No se usa `alert()` ni `confirm()`: todo se muestra con notificaciones y ventanas propias.

---

## 2. Estructura de archivos

```
nexora-solutions/
├── index.html
├── servicios.html
├── contacto.html
├── login.html
├── dashboard.html
├── usuarios.html
├── vercel.json
├── README.md
├── assets/
│   ├── css/
│   │   ├── styles.css        ← estilos del sitio y componentes
│   │   └── panel.css         ← estilos del panel interno
│   ├── img/
│   │   ├── logo.svg          ← logotipo para fondo claro
│   │   ├── logo-claro.svg    ← logotipo para fondo oscuro
│   │   └── favicon.svg
│   └── js/
│       ├── config.js         ← ⚠ AQUÍ VAN TU URL Y ANON KEY
│       ├── supabase.js       ← cliente de Supabase
│       ├── ui.js             ← íconos, notificaciones, modales, validación
│       ├── layout.js         ← encabezado, pie y logotipo
│       ├── servicios-data.js ← lectura de servicios y tarjeta
│       ├── auth.js           ← sesión, perfil y protección de páginas
│       ├── panel.js          ← barra lateral del panel
│       ├── home.js · servicios.js · contacto.js · login.js
│       ├── dashboard.js      ← CRUD de servicios + mensajes
│       └── usuarios.js       ← CRUD de usuarios
└── supabase/
    ├── esquema.sql           ← tablas, RLS, triggers, storage y datos de ejemplo
    └── functions/admin-usuarios/index.ts ← Edge Function para crear usuarios
```

---

## 3. Instalación paso a paso

### Programas necesarios
- **Visual Studio Code** con la extensión **Live Server** (para probar en tu computadora)
- **Git** y una cuenta de **GitHub**
- Cuentas gratuitas en **Supabase** y **Vercel** (puedes entrar con tu GitHub)

### Paso 1 · Crear el proyecto en Supabase
1. Entra a <https://supabase.com> → **New project** → ponle `nexora-solutions`, elige una contraseña de base de datos y la región más cercana.
2. Espera a que termine de crearse.

### Paso 2 · Crear la base de datos
1. En Supabase abre **SQL Editor → New query**.
2. Copia todo el contenido de `supabase/esquema.sql`, pégalo y presiona **Run**.
3. Revisa en **Table Editor** que existan: `perfiles`, `servicios` (con 6 servicios) y `mensajes_contacto`.

### Paso 3 · Crear el primer Administrador
1. **Authentication → Users → Add user → Create new user**. Escribe correo y contraseña y marca **Auto Confirm User**.
2. En **SQL Editor** ejecuta (cambia el correo):
   ```sql
   update public.perfiles
      set rol = 'administrador', activo = true, nombre_completo = 'Administrador NEXORA'
    where correo = 'admin@nexora.test';
   ```

### Paso 4 · Desplegar la Edge Function (para crear usuarios desde el panel)
1. **Edge Functions → Deploy a new function → Via Editor**.
2. Nombre: `admin-usuarios`. Pega el contenido de `supabase/functions/admin-usuarios/index.ts` y presiona **Deploy**.
3. No tienes que configurar claves: Supabase le da a la función la `service_role` de forma segura en el servidor.

> Si no despliegas la función, el panel usa un método de respaldo (registro normal). En ese caso ve a
> **Authentication → Sign In / Providers → Email** y desactiva **Confirm email**, o el nuevo usuario tendrá que confirmar su correo.

### Paso 5 · Conectar el frontend
1. En Supabase: **Project Settings → API** (o **API Keys**). Copia **Project URL** y la **anon / publishable key**.
2. Pégalas en `assets/js/config.js`:
   ```js
   export const SUPABASE_URL = 'https://abcdxyz.supabase.co';
   export const SUPABASE_ANON_KEY = 'eyJhbGciOi...';
   ```
3. ❌ **Nunca** pegues la `service_role` / `secret key` en el proyecto.

### Paso 6 · Probar en tu computadora
Abre la carpeta en VS Code → clic derecho en `index.html` → **Open with Live Server**.
(Los módulos de JavaScript no funcionan abriendo el archivo con doble clic; necesitan un servidor.)

### Paso 7 · Subir a GitHub
```bash
git init
git add .
git commit -m "Primera versión de NEXORA SOLUTIONS"
git branch -M main
git remote add origin https://github.com/TU-USUARIO/nexora-solutions.git
git push -u origin main
```
Haz commits pequeños y descriptivos para que el historial muestre el avance del equipo.

### Paso 8 · Publicar en Vercel
1. <https://vercel.com> → **Add New → Project** → importa el repositorio.
2. Framework Preset: **Other**. Sin comando de build. **Deploy**.
3. Cada `git push` vuelve a publicar automáticamente.
4. **Dominio:** en *Settings → Domains* puedes cambiar el subdominio (por ejemplo `nexora-solutions-equipo1.vercel.app`) según lo indique el ingeniero.
5. En Supabase → **Authentication → URL Configuration**, coloca la URL de Vercel en **Site URL**.

---

## 4. Base de datos

| Tabla | Descripción |
|---|---|
| `perfiles` | 1 a 1 con `auth.users`. Nombre, correo, teléfono, **rol** (`administrador` / `empleado`) y si está **activo**. **No guarda contraseñas.** |
| `servicios` | Catálogo: título, categoría, descripción, detalles (lista), precio desde, duración, ícono, imagen, destacado, publicado, auditoría |
| `mensajes_contacto` | Mensajes enviados desde `contacto.html` |
| Storage `servicios` | Imágenes subidas desde el panel (JPG/PNG/WEBP, máx. 2 MB) |

## 5. Seguridad (ocultar botones NO es suficiente)

| Operación | Anónimo | Empleado | Administrador |
|---|:-:|:-:|:-:|
| Ver servicios publicados | ✅ | ✅ | ✅ |
| Crear / editar / eliminar servicios | ❌ | ✅ | ✅ |
| Enviar mensaje de contacto | ✅ | ✅ | ✅ |
| Leer / atender mensajes | ❌ | ✅ | ✅ |
| Ver todos los perfiles | ❌ | ❌ (solo el suyo) | ✅ |
| Cambiar rol / activar usuarios | ❌ | ❌ | ✅ |
| Crear usuarios (Edge Function) | ❌ | ❌ | ✅ |
| Eliminar usuarios (`admin_eliminar_usuario`) | ❌ | ❌ | ✅ |

- **RLS activado** en todas las tablas; las reglas usan `es_admin()` y `es_personal()`.
- Todo usuario nuevo nace como **empleado inactivo**: nadie puede darse a sí mismo el rol de administrador.
- Un administrador **no puede quitarse su rol, desactivarse ni eliminarse** (evita quedarse sin administradores).
- La `service_role` solo existe dentro de la Edge Function, en el servidor.
- Todo texto mostrado en pantalla se escapa para evitar inyección de HTML.

### Cómo comprobar los roles (para la presentación)
1. Entra como Empleado y escribe `usuarios.html` en la barra de direcciones → te regresa al panel con “Acceso denegado”.
2. Como Empleado, abre la consola del navegador (F12) y ejecuta una eliminación de usuario: la base de datos responde *“Solo un Administrador puede eliminar usuarios”*.

---

## 6. Diseño

- **Paleta:** azul noche `#14243A` (principal) · dorado `#C6A15B` (botones y acentos) · blanco cálido `#F7F7F4` (fondos) · plateado `#AAB7C4` (bordes y apoyo).
- **Tipografía:** Manrope (títulos) e Inter (texto), desde Google Fonts.
- **Logotipo:** una “N” geométrica formada por nodos conectados; funciona sobre fondo claro y oscuro.
- **Adaptable** a celular, tableta y computadora. Animaciones discretas que respetan “reducir movimiento”.
- **Fotografías:** se cargan desde Unsplash (licencia libre) en tamaño optimizado. Si una no carga, se muestra un fondo de marca.

## 7. Datos ficticios
Ubicación, teléfonos, correos (`@nexora.test`), cifras y precios son **de ejemplo** y deben reemplazarse por los datos finales.
