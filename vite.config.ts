import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: { outDir: "build", assetsDir: "static" },
  base: "https://rravelli.github.io/videographer-website/",
});
