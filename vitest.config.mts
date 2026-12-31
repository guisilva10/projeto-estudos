import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: { tsconfigPaths: true },
  // Os testes de scripts/ usam node:test e rodam fora do Vitest.
  test: { environment: "node", include: ["src/**/*.test.{ts,tsx}"] },
});
