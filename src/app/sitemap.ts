import type { MetadataRoute } from "next";

const SITE_URL = "https://personal-finance-dashboard-hazel-alpha.vercel.app";

const ROUTES = ["", "/transactions", "/budgets", "/reports", "/settings"];

export default function sitemap(): MetadataRoute.Sitemap {
  return ROUTES.map((route) => ({
    url: `${SITE_URL}${route}`,
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority: route === "" ? 1 : 0.8,
  }));
}
