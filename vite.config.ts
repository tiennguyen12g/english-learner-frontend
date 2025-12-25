import { defineConfig } from "vite";
import path from "path";
import fs from "fs";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    https: {
      key: fs.readFileSync('./certs/localhost+2-key.pem'),
      cert: fs.readFileSync('./certs/localhost+2.pem'),
    },
    port: 5190,
    host: true,   // binds 0.0.0.0
    proxy: {
      // Proxy /uploads requests to backend (via nginx on port 443)
      // This allows Vite dev server to serve static files from backend
      '/uploads': {
        target: process.env.VITE_API_BASE_URL || 'https://172.16.255.206:443',
        changeOrigin: true,
        secure: false, // Allow self-signed certificates
        rewrite: (path) => path, // Keep the path as-is
      },
    },
  },
  base: "/english-learner/",   // 👈 REQUIRED for GitHub Pages
  resolve: {
    alias: {
      // Force all packages to use the same React instance
      "react": path.resolve(__dirname, "./node_modules/react"),
      "react-dom": path.resolve(__dirname, "./node_modules/react-dom"),
      "@": path.resolve(__dirname, "./src"),
      "@components": path.resolve(__dirname, "./src/components"),
      "@ui": path.resolve(__dirname, "./src/components/ui"),
      "@pages": path.resolve(__dirname, "./src/pages"),
      "@hooks": path.resolve(__dirname, "./src/hooks"),
      "@apis": path.resolve(__dirname, "./src/apis"),
      "@utils": path.resolve(__dirname, "./src/utils"),
      "@types": path.resolve(__dirname, "./src/types"),
      "@config": path.resolve(__dirname, "./src/config"),
      "@state": path.resolve(__dirname, "./src/state"),
      "@styles": path.resolve(__dirname, "./src/styles"),
      "@assets": path.resolve(__dirname, "./src/assets"),
      "@layout": path.resolve(__dirname, "./src/layout"),
      "@i18n": path.resolve(__dirname, "./src/i18n"),
      "@playground": path.resolve(__dirname, "./src/playground"),
    },
  },
  optimizeDeps: {
    include: ["react", "react-dom"],
    force: true, // Force re-optimization
  },
});
