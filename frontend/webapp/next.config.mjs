/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  // Ensure Next.js works from the frontend subdirectory
  distDir: '.next',
  experimental: {
    // Enable app directory features
    appDir: true,
  },
  output: 'standalone'
}

export default nextConfig
