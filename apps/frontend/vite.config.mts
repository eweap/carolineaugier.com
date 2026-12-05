/// <reference types='vitest' />
import { nxReadySignal } from "@nx/vite/plugins/nx-ready-signal.plugin";
import tailwindcss from "@tailwindcss/vite";
import vue from "@vitejs/plugin-vue";
import Icons from "unplugin-icons/vite";
import { defineConfig } from "vite";

export default defineConfig(() => ({
  root: import.meta.dirname,
  envDir: "../../",
  envPrefix: "SHOPIFY_",
  cacheDir: "../../node_modules/.vite/apps/carolineaugier.com",
  server: {
    port: 4200,
    host: "localhost",
    allowedHosts: ["overcook-salaried-routine.ngrok-free.dev"],
  },
  preview: {
    port: 4300,
    host: "localhost",
  },
  plugins: [
    vue(),
    nxReadySignal(),
    tailwindcss(),
    Icons({
      compiler: "vue3",
    }),
  ],
  // Uncomment this if you are using workers.
  // worker: {
  //  plugins: [],
  // },
  build: {
    outDir: "./dist",
    emptyOutDir: true,
    reportCompressedSize: true,
    commonjsOptions: {
      transformMixedEsModules: true,
    },
  },
  test: {
    name: "@carolineaugier/carolineaugier.com",
    watch: false,
    globals: true,
    environment: "jsdom",
    include: ["{src,tests}/**/*.{test,spec}.{js,mjs,cjs,ts,mts,cts,jsx,tsx}"],
    reporters: ["default"],
    coverage: {
      reportsDirectory: "./test-output/vitest/coverage",
      provider: "v8" as const,
    },
  },
}));
