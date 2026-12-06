import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date("2026-01-01");

  return [
    {
      url: SITE.url,
      lastModified,
      changeFrequency: "monthly",
      priority: 1,
    },
    {
      url: `${SITE.url}/demo`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${SITE.url}/proyecto`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    // /acceso y /panel no entran: una pantalla de sesión y un espacio privado
    // no tienen nada que indexar, y su metadata ya lleva robots: noindex.
  ];
}
