import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    allowedHosts: true,
    host: true,
    port: 8081,
  },
  build: {
    // Emit ES2019 instead of the very latest syntax. It costs nothing
    // meaningful in size but avoids transpiling/polyfilling down for older
    // browsers, which cuts parse + execute time on low-end devices.
    target: "es2019",
    cssTarget: "chrome90",
    // Surface oversized assets instead of silently shipping them.
    chunkSizeWarningLimit: 400,
    reportCompressedSize: true,
    rollupOptions: {
      output: {
        // Keep the long-lived vendor code in its own chunk. Dependencies like
        // react/framer-motion change far less often than page code, so this
        // lets the browser keep caching them across deploys and makes them
        // load in parallel with the route chunk.
        manualChunks(id) {
          if (!id.includes("node_modules")) return;
          if (id.includes("framer-motion") || id.includes("motion-dom") || id.includes("motion-utils"))
            return "motion";
          if (id.includes("react-router")) return "router";
          if (
            id.includes("react-dom") ||
            id.includes("react-placeholder") ||
            id.includes("/react/") ||
            id.includes("scheduler")
          )
            return "react-vendor";
        },
        // Friendly, cacheable filenames (hashed contents still bust the cache).
        chunkFileNames: "assets/[name]-[hash].js",
        entryFileNames: "assets/[name]-[hash].js",
        assetFileNames: "assets/[name]-[hash][extname]",
      },
    },
  },
});
