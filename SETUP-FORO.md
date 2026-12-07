# Foro de Tronx: puesta en marcha

El foro usa Supabase (base de datos, cuentas y archivos) e inicio de sesión con Google. Hacen falta unos 20 minutos, una sola vez.

## Estado actual
- Proyecto de Supabase creado (`gnbeklvclgamlqwhtbbp`, región us-east-1) y `supabase/foro.sql` ya aplicado: pasos 1 y 4 hechos.
- `www/js/foro-config.js` ya apunta a ese proyecto con su clave pública (`anon`).
- **Pendiente: pasos 2 y 3** (activar Google y permitir el regreso a la app). Se hacen en los paneles de Google y de Supabase con tu cuenta.
- La dirección de retorno de Google para ese proyecto es: `https://gnbeklvclgamlqwhtbbp.supabase.co/auth/v1/callback`

## 1. Crear el proyecto de Supabase
1. Entrá a https://supabase.com, creá una cuenta y un proyecto nuevo (el plan gratis alcanza para empezar).
2. En **SQL Editor** pegá todo `supabase/foro.sql` y tocá **Run**. Crea las tablas, las reglas de seguridad, los límites de publicación, los reportes y el almacenamiento de imágenes.

## 2. Activar Google
1. En Google Cloud Console (https://console.cloud.google.com) creá un proyecto y, en **APIs y servicios > Credenciales**, un **ID de cliente OAuth** de tipo **Aplicación web**.
2. En **URI de redireccionamiento autorizados** agregá la que muestra Supabase en **Authentication > Providers > Google** (termina en `/auth/v1/callback`).
3. Copiá el ID de cliente y el secreto en esa misma pantalla de Supabase y activá el proveedor.

## 3. Permitir el regreso a la app
En Supabase, **Authentication > URL Configuration > Redirect URLs**, agregá:

    com.tronx.notas://foro-auth

(Si vas a probar desde un navegador, agregá también la dirección donde abrís la app.)

## 4. Conectar la app
Abrí `www/js/foro-config.js` y completá:

    window.TRONX_FORO = { url: "https://TU-PROYECTO.supabase.co", key: "TU_CLAVE_ANON" };

Los dos datos están en **Project Settings > API**. Usá la clave **anon** (o *publishable*): es pública por diseño. **Nunca** pegues la clave `service_role`.

## 5. Compilar
Con Codemagic como siempre. El build ya incluye el enlace de retorno y el plugin del navegador (`@capacitor/browser`). Hay que instalar el APK nuevo: el foro no funciona en un APK anterior.

## Moderación
- Con 3 reportes de personas distintas, una publicación o comentario se oculta solo.
- Para revisar: **Table Editor > posts** (o comments), filtrá `hidden = true` y `reports_count`. Si estaba bien, poné `hidden = false`; si no, borrá la fila.
- Para suspender una cuenta: en `profiles`, poné `banned = true`.
- Límites automáticos: 10 publicaciones y 40 comentarios por hora por persona.

## Privacidad y tiendas
- Se muestra un apodo aleatorio (editable), nunca el nombre ni el correo de Google.
- Las notas con PIN no se pueden publicar. De una nota solo se sube el texto que la persona ve y confirma, sin imágenes.
- Las fotos se achican y se vuelven a codificar, lo que quita la ubicación y otros datos ocultos.
- Cada persona puede borrar sus publicaciones y su cuenta desde Foro > Mi cuenta (Google Play lo exige).
- Reportar y bloquear están en cada publicación y comentario (Google Play lo exige para contenido de usuarios).
- Si publicás en Google Play, hace falta una política de privacidad que mencione el foro y los datos que guarda (cuenta de Google, apodo y publicaciones).
