# Soporte Vivo

Sistema de gestión de tickets de soporte técnico con IA local.

Una aplicación Next.js (App Router) donde los usuarios pueden describir problemas en lenguaje natural. La IA (a través de Ollama) estructura el reporte automáticamente (título, descripción técnica, prioridad, categoría y sugerencias). Los técnicos pueden gestionar los tickets desde un dashboard protegido.

## Características principales

- Formulario público con análisis por IA (fallback si Ollama no está disponible)
- Usuarios anónimos (normales) vs. técnicos autenticados con roles
- Dashboard para técnicos: lista de tickets, detalle, comentarios públicos/internos, cambio de estado
- Vista pública de estado de ticket (solo comentarios no internos)
- Autenticación con NextAuth (Credentials) + middleware + defense in depth
- SQLite (Prisma + better-sqlite3) para desarrollo rápido
- Soporte para Docker (standalone + compose)

## Usuarios de prueba

Después de correr el seed:

- **Técnico (acceso al dashboard):**
  - Email: `admin@soportevivo.local`
  - Contraseña: `admin123`
  - Rol: TECHNICIAN

- **Usuario normal:**
  - Email: `usuario@soportevivo.local`
  - Rol: USER (no tiene contraseña, se usa automáticamente al crear tickets desde el formulario público)

## Cómo correr el proyecto localmente

```bash
cd ~/Documentos/Version1

# Instalar dependencias (si es necesario)
npm install

# Preparar base de datos y usuarios de prueba
npx prisma db push
npx tsx prisma/seed.ts

# (Opcional pero recomendado para la IA completa)
# ollama pull llama3.1
# ollama serve

npm run dev
```

Abre [http://localhost:3000](http://localhost:3000)

- Como usuario normal: describe un problema en la página principal.
- Como técnico: ve a `/login`, ingresa las credenciales y gestiona los tickets.

## Estructura relevante

- `src/app/page.tsx` → Formulario público + análisis IA
- `src/app/login/page.tsx` → Login para técnicos
- `src/app/dashboard/*` → Dashboard protegido para técnicos
- `src/actions/` → Server actions (tickets, auth, dashboard, ai)
- `src/auth.ts` + `middleware.ts` → Autenticación y protección de rutas
- `prisma/schema.prisma` + `prisma/seed.ts` → Modelo de datos y datos iniciales

## Notas importantes

- La IA usa Ollama local (modelo por defecto `llama3.1`). Si no está disponible, el sistema usa un fallback básico pero funcional.
- `dev.db` está ignorado en `.gitignore` (no se commitea).
- El proyecto usa Next.js 16 + React 19 + Turbopack.

## Cambios y correcciones realizadas

Este repositorio documenta el trabajo de estabilización y endurecimiento del proyecto:

- Agregado `middleware.ts` estándar (protección de `/dashboard`) + defense-in-depth en el layout del dashboard.
- Corregido el formulario de login (el componente `Input` de @base-ui/react no enviaba correctamente los datos del form; se reemplazó por `<input>` nativos).
- Agregados usuarios de prueba predecibles con `prisma/seed.ts` (técnico + usuario normal).
- Corregida condición de carrera en la creación de tickets (ahora usa `upsert` para el usuario normal).
- Corregidos problemas de Next.js 16 con `params` dinámicos (await en rutas `/ticket/[id]` y `/dashboard/ticket/[id]`).
- Agregado enlace de seguimiento público después de crear un ticket.
- Corregido refresco de UI en el detalle del ticket después de agregar comentarios o cambiar estado.
- Mejorado `.gitignore` (dev.db, .env*, etc.).
- Varios fixes menores de imports, tipos y flujos.

El objetivo principal fue dejar el sistema funcional y seguro para pruebas (incluyendo escenarios de ciberseguridad / autorización).

## Stack

- Next.js 16 (App Router, Turbopack)
- React 19 + TypeScript
- NextAuth v5 (beta) + Credentials
- Prisma + better-sqlite3
- Tailwind + componentes UI (base-ui + custom)
- Ollama (IA local)
- Docker support (standalone build)

## Licencia

Privado por ahora (proyecto personal de aprendizaje).

---

> Proyecto originalmente generado con create-next-app y luego extendido + estabilizado significativamente.
=======
# Version1-tickets

Sistema de tickets para soporte técnico.

## Estructura
- `src/`: Código principal
- `tickets/`: Plantillas y ejemplos de tickets
- `docs/`: Documentación

## Cómo usar
... (a completar)
>>>>>>> 98175cde8c4f7147cb3e59873f34c97fb1457529
