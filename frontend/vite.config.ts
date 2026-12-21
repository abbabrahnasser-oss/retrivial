import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Le proxy /api évite le CORS : le navigateur appelle l'origine courante,
// Vite transmet à http://localhost:8000 (configurable via VITE_PROXY_TARGET).
export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    port: 5173,
    strictPort: false,
    // Hôte du proxy de prévisualisation Arena (et tout hôte local de dev).
    allowedHosts: true,
    proxy: {
      "/api": {
        target: process.env.VITE_PROXY_TARGET || "http://localhost:8000",
        changeOrigin: true,
      },
    },
  },
});
