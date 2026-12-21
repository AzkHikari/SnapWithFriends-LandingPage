import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    {
      url: "https://www.snapwithfriends.com",
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: "https://www.snapwithfriends.com/guideline",
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.6,
    },
  ];
}
