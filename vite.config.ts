import { defineConfig } from "vite";

export default defineConfig({
  root: "src",
  base: "/dwf-m5-desafio-piedra-papel-tijera-pablo-arce/",
  build: {
    outDir: "../dist",
    emptyOutDir: true,
  },
});