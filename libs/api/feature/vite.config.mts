/// <reference types='vitest' />
import { nxReadySignal } from "@nx/vite/plugins/nx-ready-signal.plugin";
import vue from "@vitejs/plugin-vue";
import Icons from "unplugin-icons/vite";
import { defineConfig } from "vite";

export default defineConfig(() => ({
  root: import.meta.dirname,
  cacheDir: "../../../node_modules/.vite/libs/api/feature",
  plugins: [
    vue(),
    nxReadySignal(),
    Icons({
      compiler: "vue3",
    }),
  ],
  // Uncomment this if you are using workers.
  // worker: {
  //  plugins: [],
  // },
  test: {
    name: "api",
    watch: false,
    globals: true,
    environment: "jsdom",
    setupFiles: ["test-setup.ts"],
    include: ["src/**/*.{test,spec}.{js,mjs,cjs,ts,mts,cts,jsx,tsx}"],
    reporters: ["default"],
    coverage: {
      reportsDirectory: "./test-output/vitest/coverage",
      provider: "v8" as const,
    },
  },
}));
