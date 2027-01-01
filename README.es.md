# LifeOS
[English](README.md) · [Plan](PLAN.md) · [Hoja de ruta](ROADMAP.md)

Organizador personal con planificación por reglas. Versión de desarrollo con demo funcional. La autenticación alojada y el aislamiento en producción siguen pendientes de verificación.

![Panel real de la demo](public/dashboard.webp)

## Entrenamientos y ChatGPT
En Calendario puedes filtrar la semana por entrenamientos o tocar un día. En Inicio → Ver mi día puedes marcar actividades completadas. Para importar un plan desde el móvil abre Calendario → ChatGPT y copia las instrucciones. Pega la respuesta, revisa y confirma. Para habilitar MCP en tu propio despliegue aplica supabase/migrations/20261229000100_calendar_connector.sql después de la migración de correo verificado. Consulta la [guía de conexión](docs/integrations.md#chatgpt-calendar).

## Instalación
1. Instala Node 24 y ejecuta `npm ci` en la raíz del proyecto.
2. Ejecuta `npm run dev` y abre http://localhost:3000. La demo guarda datos ficticios en IndexedDB y se reinicia al borrar los datos del sitio. No introduzcas información sensible.
3. Pulsa Crear y escribe «Leer mañana a las 18:00». Revisa la interpretación. Usa Organizar mi día para previsualizar huecos y Ctrl/Cmd+K para buscar.
4. Para cuentas aplica supabase/001.sql, supabase/002.sql, supabase/003.sql y supabase/migrations/20261227224240_verified_email_accounts.sql en orden en un proyecto nuevo. Crea un cliente OAuth web en Google con la URL de retorno de Supabase. Activa el correo con confirmación y, opcionalmente, Google en Auth y autoriza http://localhost:3000/access.
5. Copia .env.example a .env.local. Define NEXT_PUBLIC_SUPABASE_URL y NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY. NEXT_PUBLIC_CONTACT y NEXT_PUBLIC_REPOSITORY_URL son opcionales. Guarda el secreto de Google solo en Supabase. Reinicia y entra desde /about.

## Funciones y límites
Panel, configuración guiada, tareas, bandeja, tablero, hábitos, objetivos, proyectos, notas Markdown con historial, enfoque, seis vistas del calendario, series editables, rutinas con temporizador, 25 plantillas y copias JSON e intercambio CSV, ICS y Markdown. Estudios, diario, actividad y finanzas ofrecen registros básicos. Faltan colaboración, verificación del borrado de cuenta, archivos privados, sincronización externa, automatizaciones, administración e informes avanzados. La edición privada sin conexión y la traducción completa están pendientes.

[Arquitectura](docs/architecture.md) con Next.js, React, TypeScript, CSS, Zod y Supabase. [Planificador](docs/planning-engine.md) por reglas. Ejecuta `npm run check`, `npm test`, `npm run build`, `npx playwright install chromium` y `npm run e2e`. Sirve la compilación con `npm start`. Consulta [pruebas](docs/testing.md), [despliegue en Vercel](docs/deployment.md) y [contribuciones](CONTRIBUTING.md).

Se propone Apache-2.0 por su permiso de reutilización comercial y concesión de patentes con conservación de avisos. El propietario aún no ha autorizado una licencia.
