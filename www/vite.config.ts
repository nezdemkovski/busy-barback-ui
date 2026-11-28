import { fileURLToPath, URL } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const at = (p: string) => fileURLToPath(new URL(p, import.meta.url));

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@/": at("./src/"),
      "@ui/": at("../src/ui/"),
      "@kit/": at("../src/kit/"),
      "@anims/": at("../tools/anims/"),
      "node:zlib": at("./src/lib/zlib-stub.ts"),
    },
  },
  server: { fs: { allow: [".."] } },
  base: "./",
});
