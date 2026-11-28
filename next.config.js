// On Render the public URL is provided as RENDER_EXTERNAL_URL. Use it as the
// NextAuth/site URL when NEXTAUTH_URL isn't set, so the first deploy works
// without knowing the URL in advance. Set NEXTAUTH_URL explicitly when using
// a custom domain.
if (!process.env.NEXTAUTH_URL && process.env.RENDER_EXTERNAL_URL) {
  process.env.NEXTAUTH_URL = process.env.RENDER_EXTERNAL_URL;
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  // The ID shop was removed; send old links somewhere useful.
  async redirects() {
    return [
      { source: "/accounts", destination: "/sort", permanent: true },
      { source: "/accounts/:path*", destination: "/sort", permanent: true },
      { source: "/policy", destination: "/terms", permanent: true },
      { source: "/admin/accounts/:path*", destination: "/admin", permanent: true },
      { source: "/admin/accounts", destination: "/admin", permanent: true },
    ];
  },
  // The name reader's engine (~7 MB): kept by the browser so it loads once, not per use.
  async headers() {
    return [{ source: "/ocr/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=604800" }] }];
  },
  experimental: {
    serverActions: {
      // Default is 1 MB, which rejects most phone screenshots of payment
      // slips. Single images are capped at 4 MB (MAX_IMAGE_SIZE); 6 MB
      // leaves room for form overhead and a couple of images per request.
      bodySizeLimit: "25mb",
    },
  },
};

module.exports = nextConfig;
