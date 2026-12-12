import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["icon.svg"],
      manifest: {
        name: "gharibe — غریبه",
        short_name: "gharibe",
        description: "Talk to someone new. Meet random people from around the world.",
        theme_color: "#FAF5EB",
        background_color: "#FAF5EB",
        display: "standalone",
        icons: [
          { src: "icon.svg", sizes: "192x192", type: "image/svg+xml" },
          { src: "icon.svg", sizes: "512x512", type: "image/svg+xml" },
        ],
      },
    }),
  ],
  server: { port: 5173 },
});
