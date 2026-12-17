import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  site: "https://arthurmousinho.github.io",
  base: "/mockment",
  vite: {
    plugins: [tailwindcss()],
  },
});
