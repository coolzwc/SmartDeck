import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const base = env.VITE_BASE || "/";

  return {
    base,
    plugins: [
      react(),
      tailwindcss(),
      VitePWA({
        registerType: "prompt",
        includeAssets: ["favicon.svg", "pwa-192x192.png", "pwa-512x512.png"],
        manifest: {
          name: "SmartDeck",
          short_name: "SmartDeck",
          description: "题库记忆与费曼学习",
          lang: "zh-CN",
          theme_color: "#16171d",
          background_color: "#16171d",
          display: "standalone",
          start_url: `${base}index.html`,
          icons: [
            {
              src: "pwa-192x192.png",
              sizes: "192x192",
              type: "image/png",
            },
            {
              src: "pwa-512x512.png",
              sizes: "512x512",
              type: "image/png",
            },
            {
              src: "pwa-512x512.png",
              sizes: "512x512",
              type: "image/png",
              purpose: "maskable",
            },
          ],
        },
        workbox: {
          globPatterns: ["**/*.{js,css,html,ico,png,svg,woff2,webmanifest}"],
          globIgnores: ["**/decks/**"],
          runtimeCaching: [
            {
              urlPattern: ({ url }) =>
                url.pathname.includes("/decks/") &&
                url.pathname.endsWith(".json"),
              handler: "NetworkFirst",
              options: {
                cacheName: "decks-json",
                expiration: { maxEntries: 32, maxAgeSeconds: 300 },
                networkTimeoutSeconds: 10,
              },
            },
          ],
        },
      }),
    ],
  };
});
