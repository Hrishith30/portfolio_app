import type { MetadataRoute } from "next";
import { PROFILE } from "@/data/portfolio";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: PROFILE.siteUrl,
      lastModified: "2026-12-03",
      changeFrequency: "monthly",
      priority: 1,
    },
  ];
}
