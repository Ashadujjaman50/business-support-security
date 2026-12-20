import type { MetadataRoute } from "next";
import {
  getPublishedPages,
  getPublishedPosts,
  getPublishedServices,
} from "@/lib/cms";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = (
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
  ).replace(/\/$/, "");

  const staticRoutes = [
    "",
    "/services",
    "/process",
    "/about",
    "/blog",
    "/book",
    "/contact",
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: route === "" ? 1.0 : 0.8,
  }));

  try {
    const [services, posts, pages] = await Promise.all([
      getPublishedServices(),
      getPublishedPosts(),
      getPublishedPages(),
    ]);

    const serviceRoutes = services.map((s) => ({
      url: `${baseUrl}/services#${s.slug}`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    }));

    const postRoutes = posts.map((p) => ({
      url: `${baseUrl}/blog/${p.slug}`,
      lastModified: p.published_at ? new Date(p.published_at) : new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    }));

    const pageRoutes = pages.map((pg) => ({
      url: `${baseUrl}/p/${pg.slug}`,
      lastModified: new Date(),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    }));

    return [...staticRoutes, ...serviceRoutes, ...postRoutes, ...pageRoutes];
  } catch {
    return staticRoutes;
  }
}
