# ParrillaGo

ParrillaGo es una aplicación web construida con Astro, React y Firebase para gestionar una parrilla o restaurante. La app incluye autenticación, onboarding de una nueva parrilla, panel administrativo y gestión de eventos.

## 🧩 Qué hace el proyecto

- Login y registro de usuarios con Firebase Auth.
- Recuperación de contraseña.
- Onboarding para crear una nueva organización/parrilla.
- Dashboard de parrilla con navegación y panel principal.
- Gestión de eventos: lista de eventos, creación, edición y detalle.
- Integración con Firebase Firestore y Cloud Storage.
- Uso de UI basada en componentes de Astro + React y Tailwind CSS.

## 🗂️ Estructura principal

- `astro.config.mjs` - configuración de Astro, integraciones y variables de entorno.
- `src/pages/` - rutas públicas y del dashboard.
- `src/layouts/` - layouts para autenticación y dashboard.
- `src/components/` - componentes UI y formularios.
- `src/lib/` - lógica de Firebase, utilidades y tipos.
- `public/` - archivos estáticos.

## 🧪 Tecnologías usadas

- Astro
- React
- Firebase (`firebase` y `firebase-admin`)
- Tailwind CSS v4
- Vite
- Zustand
- Radix UI
- Lucide React

## 🔧 Configuración local

1. Instala dependencias:

```bash
npm install
```

2. Crea un archivo `.env` en la raíz con tus credenciales de Firebase. Ejemplo:

```env
PUBLIC_FIREBASE_API_KEY=tu_api_key
PUBLIC_FIREBASE_AUTH_DOMAIN=tu_auth_domain
PUBLIC_FIREBASE_PROJECT_ID=tu_project_id
PUBLIC_FIREBASE_STORAGE_BUCKET=tu_storage_bucket
PUBLIC_FIREBASE_MESSAGING_SENDER_ID=tu_messaging_sender_id
PUBLIC_FIREBASE_APP_ID=tu_app_id
PUBLIC_FIREBASE_MEASUREMENT_ID=tu_measurement_id

FIREBASE_ADMIN_PROJECT_ID=tu_project_id
FIREBASE_ADMIN_CLIENT_EMAIL=tu_client_email
FIREBASE_ADMIN_PRIVATE_KEY=tu_private_key
```

> Para que la app funcione completamente, necesitas usar valores reales de Firebase.

## 🚀 Scripts disponibles

- `npm run dev` - inicia el servidor de desarrollo en `http://localhost:4321`.
- `npm run build` - construye el proyecto para producción en `./dist/`.
- `npm run preview` - previsualiza el build localmente.
- `npm run astro -- --help` - ver ayuda de Astro.

## 📌 Ruta principal y páginas clave

- `/` - página principal de la app.
- `/login` - iniciar sesión.
- `/register` - crear cuenta.
- `/forgot-password` - recuperar contraseña.
- `/onboarding` - configurar la parrilla.
- `/dashboard` - panel principal.
- `/dashboard/eventos` - lista de eventos.
- `/dashboard/eventos/nuevo` - crear nuevo evento.
- `/dashboard/eventos/[id]` - detalle del evento.

## 📝 Notas

- El proyecto ya compila correctamente.
- Si no tienes Firebase configurado, el build seguirá funcionando con variables `optional`, pero algunas funciones de la app no estarán activas.
- El diseño está orientado a una gestión de restaurante/parrilla moderna.
