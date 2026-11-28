import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    {
      url: "https://bookback.nr525859.workers.dev/",
      lastModified: now,
      changeFrequency: "daily",
      priority: 1.0,
    },
    {
      url: "https://bookback.nr525859.workers.dev/privacy",
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.4,
    },
    {
      url: "https://bookback.nr525859.workers.dev/terms",
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.4,
    },
  ];
}
