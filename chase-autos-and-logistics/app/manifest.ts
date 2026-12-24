import type { MetadataRoute } from "next";
import { SITE_NAME, DEFAULT_DESCRIPTION, LOGO } from "@/lib/seo";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE_NAME,
    short_name: "Chase Autos",
    description: DEFAULT_DESCRIPTION,
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#071B3A",
    categories: ["shopping", "business", "automotive"],
    icons: [
      { src: LOGO, sizes: "any", type: "image/svg+xml", purpose: "any" },
    ],
  };
}
