import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Jataka: kundli and daily panchang",
    short_name: "Jataka",
    description: "Your birth chart, daily panchang and good and bad times, calculated on your own device.",
    start_url: "/",
    display: "standalone",
    background_color: "#0d2733",
    theme_color: "#10303d",
    categories: ["lifestyle"],
    icons: [
      { src: "/icons/192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/maskable.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
