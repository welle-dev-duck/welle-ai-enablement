import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const nextConfig: NextConfig = {
  env: {
    WELLE_EXAMPLE_ROUTES: String(
      process.env.WELLE_EXAMPLES !== "false" &&
        ((process.env.NODE_ENV === "development" &&
          process.env.WELLE_PILOT !== "true") ||
          (process.env.E2E_BUILD === "1" &&
            process.env.WELLE_EXAMPLES === "true")),
    ),
  },
  distDir: process.env.E2E_BUILD === "1" ? ".next-e2e" : ".next",
  reactCompiler: true,
  experimental: { proxyTimeout: 180_000 },
  async redirects() {
    return [
      ...["sign-up", "forgot-password", "reset-password", "verify-email"].map(
        (flow) => ({
          source: `/auth/${flow}`,
          destination: "/auth/sign-in",
          permanent: false,
        }),
      ),
      {
        source: "/app/org/settings/:path*",
        destination: "/app/organization/:path*",
        permanent: true,
      },
    ];
  },
  rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${process.env.BACKEND_URL ?? "http://localhost:3000/api"}/:path*`,
      },
    ];
  },
};

export default createNextIntlPlugin()(nextConfig);
