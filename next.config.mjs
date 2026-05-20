/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  async redirects() {
    return [
      {
        source: '/wp-content/uploads/2021/08/PM204R-line-card-revisions12-7-20.pdf',
        destination: '/line-card-pdf',
        permanent: true,
      },
    ]
  },
}

export default nextConfig
