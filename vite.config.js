import { fileURLToPath, URL } from "node:url";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import react from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";
import { defineConfig } from "vite";

const COOP_HEADER = "same-origin-allow-popups";
const COOP_HEADERS = {
  "Cross-Origin-Opener-Policy": COOP_HEADER,
};

function coopPlugin() {
  const applyCoop = (_req, res, next) => {
    res.setHeader("Cross-Origin-Opener-Policy", COOP_HEADER);
    next();
  };
  return {
    name: "coop-headers",
    configureServer(server) {
      server.middlewares.use(applyCoop);
    },
    configurePreviewServer(server) {
      server.middlewares.use(applyCoop);
    },
  };
}

export default defineConfig({
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  server: {
    headers: COOP_HEADERS,
  },
  preview: {
    headers: COOP_HEADERS,
  },
  plugins: [
    coopPlugin(),
    tanstackStart({ srcDirectory: "src" }),
    react(),
    nitro({ preset: "vercel" }),
  ],
});
