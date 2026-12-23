import type { NextConfig } from "next";

// Allow next/image to load photos from Supabase Storage.
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL)
  : null;

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    // Only for a local Supabase (supabase start); production uses *.supabase.co.
    dangerouslyAllowLocalIP: ["127.0.0.1", "localhost"].includes(supabaseUrl?.hostname ?? ""),
    remotePatterns: [
      { protocol: "https", hostname: "*.supabase.co", pathname: "/storage/v1/object/public/**" },
      ...(supabaseUrl
        ? [
            {
              protocol: supabaseUrl.protocol.replace(":", "") as "http" | "https",
              hostname: supabaseUrl.hostname,
              port: supabaseUrl.port,
              pathname: "/storage/v1/object/public/**",
            },
          ]
        : []),
    ],
  },
  // Basic security headers for every page.
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), interest-cohort=()" },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
        ],
      },
    ];
  },
  // The Fame Models profiles were briefly published as "Fame Model 1-4".
  async redirects() {
    return [
      { source: "/models/fame-model-1", destination: "/models/desmond", permanent: true },
      { source: "/models/fame-model-2", destination: "/models/fynn", permanent: true },
      { source: "/models/fame-model-3", destination: "/models/michael", permanent: true },
      { source: "/models/fame-model-4", destination: "/models/richmond", permanent: true },
    ];
  },
  poweredByHeader: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
