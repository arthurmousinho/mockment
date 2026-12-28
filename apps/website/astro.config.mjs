import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";

export default defineConfig({
  site: "https://arthurmousinho.github.io",
  base: "/mockment",
  integrations: [
    starlight({
      title: "Mockment",
      customCss: ["./src/styles/custom.css"],
      social: [
        {
          icon: "github",
          label: "GitHub",
          href: "https://github.com/arthurmousinho/mockment",
        },
      ],
      sidebar: [
        {
          label: "Getting started",
          items: [
            { label: "Introduction", slug: "docs" },
            { label: "Installation", slug: "docs/installation" },
            { label: "Quickstart", slug: "docs/quickstart" },
            { label: "Configuration", slug: "docs/configuration" },
          ],
        },
        {
          label: "Core features",
          items: [
            { label: "Payments", slug: "docs/payments" },
            { label: "Customers", slug: "docs/customers" },
            { label: "Invoices", slug: "docs/invoices" },
            { label: "Subscriptions", slug: "docs/subscriptions" },
            { label: "Checkouts", slug: "docs/checkouts" },
            { label: "Products", slug: "docs/products" },
          ],
        },
        { label: "Simulation", items: [] },
        {
          label: "Developer tools",
          items: [
            { label: "Webhooks", slug: "docs/webhooks" },
            { label: "Events", slug: "docs/events" },
            { label: "Mockboard", slug: "docs/mockboard" },
            {
              label: "Testing integrations",
              slug: "docs/testing-integrations",
            },
          ],
        },
        { label: "Project", items: [] },
      ],
    }),
  ],
});
