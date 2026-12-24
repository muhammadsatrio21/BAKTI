import type { NextConfig } from "next";

// Header keamanan dasar untuk semua halaman.
const securityHeaders = [
  // Melarang situs lain menampilkan BAKTI di dalam iframe (mencegah clickjacking).
  { key: "X-Frame-Options", value: "DENY" },
  {
    key: "Content-Security-Policy",
    value: "frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'",
  },
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Mencegah alamat halaman (yang bisa berisi token) bocor ke situs lain.
  { key: "Referrer-Policy", value: "same-origin" },
  // Mikrofon hanya untuk merekam di Ruang Kenangan, dan browser tetap bertanya dulu.
  { key: "Permissions-Policy", value: "camera=(), microphone=(self), geolocation=()" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
