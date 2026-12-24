/** @type {import('next').NextConfig} */
const storeDomain = (
  process.env.SHOPIFY_STORE_DOMAIN || "koreanskinlab.pk"
).replace(/^https?:\/\//, "").replace(/\/$/, "");
const accountUrl = process.env.SHOPIFY_ACCOUNT_URL || `https://${storeDomain}/account`;
const storefrontCartEnabled =
  process.env.SHOPIFY_STOREFRONT_ENABLED === "true" &&
  Boolean(process.env.SHOPIFY_STORE_DOMAIN) &&
  Boolean(process.env.SHOPIFY_STOREFRONT_ACCESS_TOKEN);

const nextConfig = {
  /** Exposed to client and server without exposing the Storefront token. */
  env: {
    SHOPIFY_ACCOUNT_URL: accountUrl,
    NEXT_PUBLIC_SHOPIFY_CART_ENABLED: String(storefrontCartEnabled),
  },
  reactStrictMode: true,
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
        ],
      },
    ];
  },
  images: {
    formats: ["image/avif", "image/webp"],
    deviceSizes: [640, 750, 828, 1080, 1200, 1440, 1920],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    /** Shopify CDN URLs are typically versioned — cache aggressively */
    minimumCacheTTL: 60 * 60 * 24 * 30,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.shopify.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "**.myshopify.com",
        pathname: "/cdn/shop/**",
      },
      {
        protocol: "https",
        hostname: "koreanskinlab.pk",
      },
    ],
  },
  experimental: {
    optimizePackageImports: ["lucide-react", "framer-motion"],
  },
  compiler: {
    removeConsole:
      process.env.NODE_ENV === "production"
        ? { exclude: ["error", "warn"] }
        : false,
  },
};

export default nextConfig;
