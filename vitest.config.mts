import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";

/**
 * Configuración de pruebas.
 *
 * Por qué Vitest y no el runner nativo de Node: Node 26 ejecuta TypeScript sin
 * dependencias, pero exige escribir la extensión en cada import (`./types.ts`).
 * Eso obligaría a cambiar el código de la aplicación para acomodar a las
 * pruebas. Vitest resuelve los especificadores igual que el bundler de
 * Next.js, incluido el alias `@/`.
 *
 * Por qué `.mts` y no `.ts`: el paquete no declara `"type": "module"`, así que
 * un `vitest.config.ts` se cargaría como CommonJS, `import.meta.url` quedaría
 * `undefined` y el alias se rompería en silencio.
 *
 * Las pruebas cubren el dominio: lógica pura, sin navegador ni red.
 */
export default defineConfig({
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  test: {
    include: ["tests/**/*.test.ts"],
    environment: "node",
  },
});
