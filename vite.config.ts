import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react-swc";
import path from "path";


// https://vitejs.dev/config/
export default defineConfig({
  server: {
    host: "127.0.0.1",
    port: 8080,
  },
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
    },
  },
  test: {
    environment: "jsdom",
    globals: true,
    include: ["src/**/*.test.{ts,tsx}"],
    coverage: {
      provider: "v8",
      include: ["src/lib/*.ts", "api/contact.ts", "src/components/{InvoiceForm,InvoicePreview,DraftActions,AdsenseSlot}.tsx"],
      thresholds: { lines: 80, statements: 80, functions: 80, branches: 80 },
    },
  },
});
