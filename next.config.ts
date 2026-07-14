import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  output: 'standalone',
  images: {
    unoptimized: true, // Pour Electron / local
  },
  // Désactiver le telemetry en local
  env: {
    NEXT_TELEMETRY_DISABLED: '1',
  },
};

export default nextConfig;
