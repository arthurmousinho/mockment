import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";

export default defineConfig({
  site: "https://arthurmousinho.github.io",
  base: "/mockment",
  integrations: [
    starlight({
      title: "Mockment",
      sidebar: [{ label: "Getting started", slug: "docs" }],
    }),
  ],
});
