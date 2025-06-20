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
  // target: 'serverless', // Required for SSR deployment in AWS Amplify
  // reactStrictMode: true,
  // webpack(config, { isServer }) {
  //   if (isServer) {
  //     require('./scripts/generate-sitemap'); // Optional: to generate a sitemap dynamically
  //   }
  //   return config;
  // },
}

export default nextConfig
