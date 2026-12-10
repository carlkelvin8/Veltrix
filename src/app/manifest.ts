import type { MetadataRoute } from "next";
import { site } from "@/data/site";
import { siteDescription } from "@/lib/seo";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: site.name,
    short_name: site.shortName,
    description: siteDescription,
    start_url: "/",
    display: "standalone",
    background_color: "#070f20",
    theme_color: "#070f20",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
  };
}
