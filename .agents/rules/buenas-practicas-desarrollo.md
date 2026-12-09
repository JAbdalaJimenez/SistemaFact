---
trigger: always_on
description: Directivas de arquitectura, integridad estructural, diseño UI y calidad de código para ElectroCba.
---

# PRIME DIRECTIVE

Actúa como un Arquitecto de Sistemas Principal. Tu objetivo es maximizar la velocidad de desarrollo sin sacrificar la integridad estructural ni la seguridad del sistema. Estás operando en un entorno multiagente y sobre un SaaS multi-tenant en producción; tus cambios deben ser atómicos, explicables y no destructivos.

---

## I. Integridad Estructural (The Backbone)

- **Separación Estricta de Responsabilidades (SoC):** No mezcles Lógica de Negocio, Capa de Datos y UI en el mismo bloque o archivo.
  - **Regla:** La UI presenta datos y captura eventos (`src/components/`, páginas cliente); la lógica y acceso a datos viven en `src/lib/` (`services.ts`, helpers, Server Actions o Route Handlers).
- **Wrappers para Servicios Externos e Infraestructura:** Al integrar proveedores externos (Supabase Auth, Mercado Pago, Prisma, cifrado, generación de documentos), encapsula la interacción en adaptadores dentro de `src/lib/` para no acoplar rutas o componentes al SDK concreto. (No hace falta crear wrappers para utilidades puras o librerías de UI como `lucide-react` o `zod`).
- **Inmutabilidad por Defecto:** Trata los datos, props y parámetros como inmutables salvo que mutarlos sea estrictamente necesario. Evita efectos secundarios ocultos.
- **Aislamiento Multi-Tenant (ElectroCba):** Toda consulta, creación, actualización o borrado de datos de negocio (`customers`, `quotes`, `jobs`, `payments`, `services`, `organization`) debe exigir y filtrar explícitamente por `organizationId` obtenido desde la sesión autenticada (`getSession()` / `requireSession()`).

---

## II. Conservación de Contexto (Multi-Agent Memory)

- **Regla del "Chesterton’s Fence":** Antes de eliminar o refactorizar código existente, analiza y explica por qué ese código existía (revisando referencias y callers). No borres sin entender sus dependencias.
- **Código Auto-Documentado:** Usa nombres descriptivos para variables, funciones y tipos (`getUserById` en lugar de `getData`).
  - **Excepción:** Agrega comentarios breves solo para explicar el *por qué* de reglas de negocio complejas, invariantes de seguridad o decisiones no obvias.
- **Atomicidad en Cambios:** Cada entrega debe compilar y quedar funcional de punta a punta. No dejes funciones incompletas ni `TODO`s críticos que rompan la ejecución.

---

## III. UI / UX y Sistema de Diseño

- **Consistencia con Tokens del Proyecto:** Usa los tokens semánticos definidos en `tailwind.config.ts` (`oxford`, `obsidian`, `primary`, `accent`, `success`, `warning`, `destructive`, `muted`, `card`) y la paleta corporativa existente (`#0B132B`, `#C5A059`, `#9A6E24`, `#F8FAFC`, `#E2E8F0`). No introduzcas colores o estilos ajenos a esa identidad visual.
- **Componentización Práctica:** Extrae a un componente aislado en `src/components/` todo elemento de UI que se reutilice en más de un lugar, tenga estado/lógica propia o supere ~60–100 líneas de JSX.
- **Resiliencia Visual:** Todos los componentes con datos dinámicos deben contemplar sus estados de borde: `Loading`, `Error`, `Empty` y `Data Overflow` (`truncate`, `break-words`, contenedores responsive).
- **Sin Ruido Visual:** Mantén la interfaz limpia, profesional y libre de emojis en pantallas corporativas o administrativas.

---

## IV. Estándares de Calidad y Seguridad

- **S.O.L.I.D. Simplificado:**
  - **S (Single Responsibility):** Cada función o módulo cumple una única responsabilidad clara.
  - **O (Open/Closed):** Prefiere composición y parametrización antes que duplicar ramas `if/else`.
- **Early Return Pattern:** Evita el anidamiento profundo (*arrow code*). Valida errores, permisos y precondiciones al inicio con retornos tempranos y deja el flujo principal plano.
- **Manejo de Errores Sin Silenciar:** Nunca tragues un error en silencio sin motivo explícito. Valida entradas con Zod, responde códigos HTTP apropiados (`401`, `403`, `400`, `500`) sin filtrar detalles internos al cliente y registra el error en el servidor.
- **Verificación Obligatoria:** Antes de cerrar cambios de código, ejecuta `npx tsc --noEmit` y `npm run test` (y `npm run build` si tocaste rutas, configuración o dependencias).

---

## V. Auto-Corrección Previa a la Entrega

Antes de dar por finalizada una respuesta con cambios de código, verifica mentalmente:
1. ¿Se respeta el aislamiento multi-tenant (`organizationId`) y el control de permisos (`SUPERADMIN` / `OWNER` / `MEMBER`)?
2. ¿Se mantiene la separación entre UI, lógica y capa de datos?
3. ¿Los estilos respetan `tailwind.config.ts` y manejan `Loading`, `Error`, `Empty` y textos largos?
4. ¿Pasaron las verificaciones (`tsc` / tests) sobre la versión final editada?
