import { defineConfig } from "vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import tsconfigPaths from "vite-tsconfig-paths";

export default defineConfig({
  plugins: [
    tanstackStart({
      server: {
        preset: process.env.VERCEL ? "vercel" : undefined,
      },
    }),
    viteReact(),
    tailwindcss(),
    tsconfigPaths(),
  ],
  ssr: {
    noExternal: process.env.VERCEL ? true : undefined,
  },
});
