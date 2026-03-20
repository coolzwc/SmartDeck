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
        includeAssets: ["favicon.svg"],
        manifest: {
          name: "SmartDeck",
          short_name: "SmartDeck",
          description: "题库记忆与费曼学习",
          theme_color: "#16171d",
          background_color: "#16171d",
          display: "standalone",
          start_url: `${base}index.html`,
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
