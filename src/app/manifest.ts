import type { MetadataRoute } from "next";

/** Membuat BHAKTI bisa dipasang di layar utama HP. Wajib untuk notifikasi di iPhone. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "BHAKTI",
    short_name: "BHAKTI",
    description: "Dari kebiasaan menjadi karakter.",
    lang: "id",
    start_url: "/",
    display: "standalone",
    background_color: "#f8f5ee",
    theme_color: "#f8f5ee",
    icons: [
      { src: "/assets/brand/app-icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/assets/brand/app-icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
    ],
  };
}
