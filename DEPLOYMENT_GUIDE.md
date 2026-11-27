# BookBack v7.0 — Manual de Despliegue y Configuración Final ($0 Inicial)

Este documento describe paso a paso cómo dejar **BookBack** en producción en internet sobre infraestructura **$0 inicial** (**Supabase + Render + Cloudflare Pages**), manteniendo estrictamente la identidad visual oficial (**Deep Slate Navy `#0F172A`**, **Blanco Puro `#FFFFFF`**, **Reward Gold `#F59E0B`**), la arquitectura **3FN**, el enlace activo de **Klook** (`campaign_id=137`, `marker=740868`, `p=4110`, `trs=540934`) y la integración de **Bitrefill Personal API v2**.

---

## 1. En Supabase (Base de Datos, Google OAuth, RLS y URLs)

### 1.1 Verificar Migraciones SQL 3FN y Políticas RLS
Las 3 migraciones oficiales ya fueron ejecutadas contra tu proyecto `hohbhqdaaolaijsfddzn`:
- `database/migrations/001_initial_schema_3fn.sql` (11 tablas + enums 3FN)
- `database/migrations/002_rls_policies_and_rpc.sql` (RLS + trigger `on_auth_user_created` + RPC atómico `redeem_giftcard` con bloqueo `FOR UPDATE` + `get_recent_delivered_redemptions`)
- `database/migrations/003_seed_initial_data.sql` (Klook activo sin Hotellook, tasas iniciales, directorio de hoteles y catálogo Bitrefill con `'Hoteles y Viajes'` primero)

Si deseas re-verificar manualmente en el panel web:
1. Entra a **Supabase Dashboard** → tu proyecto `hohbhqdaaolaijsfddzn`.
2. Ve a **Database** → **Tables** y verifica que existan las 11 tablas (`profiles`, `ota_providers`, `hotels_directory`, `exchange_rates`, `affiliate_clicks`, `hotel_bookings`, `wallet_ledger`, `giftcard_catalog`, `giftcard_orders`, `search_cache`, `system_settings`).
3. Ve a **Authentication** → **Policies** y confirma que todas tengan el escudo **RLS Enabled** activo.

### 1.2 Copiar `NEXT_PUBLIC_SUPABASE_ANON_KEY` y `SUPABASE_SERVICE_ROLE_KEY`
1. En **Project Settings** ⚙️ → **API**:
   - Copia **anon public** y pégala en `NEXT_PUBLIC_SUPABASE_ANON_KEY` en `frontend/.env.local` y en Cloudflare Pages.
   - Copia **service_role secret** y pégala en `SUPABASE_SERVICE_ROLE_KEY` en `backend/.env` y en Render.

### 1.3 Activar Google OAuth Básico ($0, sin verificación costosa)
1. Abre [Google Cloud Console](https://console.cloud.google.com/) y crea un proyecto nuevo (`BookBack-Auth`).
2. Ve a **APIs & Services** → **OAuth consent screen**:
   - Tipo: **External**.
   - App name: `BookBack`.
   - Scopes: agrega **únicamente** los 3 scopes básicos gratuitos (`openid`, `email`, `profile`). No agregues scopes sensibles.
3. Ve a **APIs & Services** → **Credentials** → **Create Credentials** → **OAuth client ID**:
   - Application type: **Web application**.
   - Authorized JavaScript origins: `https://tu-dominio.pages.dev` y `http://localhost:3000`.
   - Authorized redirect URIs: `https://hohbhqdaaolaijsfddzn.supabase.co/auth/v1/callback`.
4. Copia el **Client ID** y **Client Secret**.
5. En **Supabase Dashboard** → **Authentication** → **Providers** → **Google**:
   - Activa el switch **Enable Sign in with Google**.
   - Pega **Client ID** y **Client Secret** y guarda.
6. En **Authentication** → **URL Configuration**:
   - **Site URL:** `https://tu-dominio.pages.dev` (o tu dominio personalizado).
   - **Redirect URLs:** agrega `http://localhost:3000/**` y `https://tu-dominio.pages.dev/**`.

---

## 2. En Render (Backend Python FastAPI + Workers cada 6h/12h)

1. Sube este repositorio a GitHub (`main`).
2. Entra a [https://dashboard.render.com/](https://dashboard.render.com/) → **New +** → **Web Service** (o **Blueprint** apuntando a `backend/render.yaml`).
3. Configura:
   - **Root Directory:** `backend`
   - **Runtime:** `Python 3`
   - **Build Command:** `pip install -r requirements.txt`
   - **Start Command:** `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
   - **Instance Type:** `Free ($0/mes, 750h/mes)`
4. En **Environment** → **Environment Variables**, pega:
   - `DATABASE_URL` = `postgresql://postgres.hohbhqdaaolaijsfddzn:Nico1013107207*@aws-1-us-west-2.pooler.supabase.com:6543/postgres?pgbouncer=true`
   - `DIRECT_URL` = `postgresql://postgres.hohbhqdaaolaijsfddzn:Nico1013107207*@aws-1-us-west-2.pooler.supabase.com:5432/postgres`
   - `SUPABASE_URL` = `https://hohbhqdaaolaijsfddzn.supabase.co`
   - `SUPABASE_ANON_KEY` = *(tu anon key)*
   - `SUPABASE_SERVICE_ROLE_KEY` = *(tu service role key)*
   - `TRAVELPAYOUTS_API_TOKEN` = `20edd46b41709d49ff6cef01f81d6d30`
   - `TRAVELPAYOUTS_MARKER` = `740868`
   - `TRAVELPAYOUTS_TRS` = `540934`
   - `BITREFILL_API_TOKEN` = *(tu token de Bitrefill cuando actives producción)*
   - `BITREFILL_ENV` = `sandbox` *(cámbialo a `production` al activar saldo real en Bitrefill)*
   - `FRONTEND_ORIGIN` = `https://tu-dominio.pages.dev`
5. **Cómo evitar suspensión por inactividad en Render Free ($0):**
   - Crea una cuenta gratuita en [cron-job.org](https://cron-job.org/) o UptimeRobot.
   - Configura un ping HTTP `GET` cada **14 minutos** a `https://tu-servicio.onrender.com/health`. Esto mantiene el backend FastAPI y sus workers (`APScheduler` cada 6h para Travelpayouts y cada 12h para Frankfurter) activos sin costo.

---

## 3. En Cloudflare Pages (Frontend Next.js + Detección `CF-IPCountry`)

1. Entra a [https://dash.cloudflare.com/](https://dash.cloudflare.com/) → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
2. Selecciona tu repositorio y configura:
   - **Root directory:** `frontend`
   - **Framework preset:** `Next.js` (o comando de build `npx @cloudflare/next-on-pages`)
   - **Build output directory:** `.vercel/output/static` (cuando uses `@cloudflare/next-on-pages`)
   - **Compatibility flag:** `nodejs_compat` en **Settings → Functions → Compatibility Flags** (necesario para Prisma / Postgres driver en Edge/Node compat).
3. En **Settings → Environment variables** (Production y Preview), pega:
   - `DATABASE_URL` = `postgresql://postgres.hohbhqdaaolaijsfddzn:Nico1013107207*@aws-1-us-west-2.pooler.supabase.com:6543/postgres?pgbouncer=true`
   - `DIRECT_URL` = `postgresql://postgres.hohbhqdaaolaijsfddzn:Nico1013107207*@aws-1-us-west-2.pooler.supabase.com:5432/postgres`
   - `NEXT_PUBLIC_SUPABASE_URL` = `https://hohbhqdaaolaijsfddzn.supabase.co`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = *(tu anon key)*
   - `TRAVELPAYOUTS_API_TOKEN` = `20edd46b41709d49ff6cef01f81d6d30`
   - `BITREFILL_API_TOKEN` = *(tu token de Bitrefill)*
   - `BITREFILL_ENV` = `sandbox`
   - `NEXT_PUBLIC_API_BASE_URL` = `https://tu-servicio.onrender.com`
4. **Detección automática de país (`CF-IPCountry`):**
   - Cloudflare Pages inyecta automáticamente la cabecera `CF-IPCountry` en cada petición entrante. El endpoint `frontend/src/app/api/bootstrap/route.ts` ya la lee y preselecciona automáticamente el mercado (`en-US`, `zh-CN`, `ja-JP`, `en-GB`, `pt-BR` o `es-CO`) y su moneda visual.

---

## 4. Checklist de Pruebas Finales

1. **Identidad Visual y Paleta:** Verifica que la navbar, botones de búsqueda y Footer usen Deep Slate Navy (`#0F172A`), tarjetas limpias en Blanco (`#FFFFFF`) y botones/píldoras de recompensa en Reward Gold (`#F59E0B`), sin rastros de verde turquesa.
2. **Registro con Google OAuth / Email:** Abre **Perfil**, acepta el checkbox legal *Clickwrap*, verifica que se cree la fila en `profiles` en Supabase y prueba activar/desactivar `marketing_opt_in`.
3. **Búsqueda de Grupo de 20 Personas:** En el buscador superior ingresa `16` Adultos y `4` Niños (`20` huéspedes). Confirma que aparece el **Aviso Preventivo** sugiriendo `7 habitaciones`, ajusta las habitaciones y verifica que no se inventa stock falso.
4. **Clic Real en Klook:** Haz clic en **Ir a Reservar** en una fila de **Klook**. Verifica el modal puente de 2s (`Activando rastreo de recompensa...`), que se inserte un registro en `affiliate_clicks` y que la URL generada preserve `campaign_id=137`, `marker=740868`, `p=4110`, `trs=540934` y `sub_id=BookBack_<click_id>`.
5. **Simulación de Conciliación 65/35:** En **Mi Billetera**, haz clic en **Simular Reserva Grupo ($600 / $39 Comisión)** → verifica en Supabase (`hotel_bookings` y `wallet_ledger`) que se asignaron `$13.65 USD` (35%) al usuario, `$7.80 USD` (20%) al Fondo Cloud y `$17.55 USD` (45%) a Utilidad Neta. Luego pulsa **Validar Check-out y Liberar Saldo** y verifica que pase de **Pendiente** a **Disponible**.
6. **Canje Atómico de Gift Card y Prueba Social Real:** En la tienda (**Hoteles y Viajes** primero), canjea una Gift Card de `$10 USD` (ej. Airbnb o Klook). Confirma que la función RPC `redeem_giftcard` (`FOR UPDATE`) descuente los `$10 USD`, muestre el código con el botón **Copiar Código** y active la píldora discreta de Prueba Social real (`Nic*** canjeó una Gift Card de $10 USD`).
