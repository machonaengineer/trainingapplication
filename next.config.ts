import type { NextConfig } from 'next';

const isGithubPages = process.env.DEPLOY_TARGET === 'github-pages';
const repoBasePath = '/trainingapplication';

const nextConfig: NextConfig = {
  output: 'export',
  reactStrictMode: true,
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
  basePath: isGithubPages ? repoBasePath : '',
  assetPrefix: isGithubPages ? `${repoBasePath}/` : '',
  env: {
    NEXT_PUBLIC_BASE_PATH: isGithubPages ? repoBasePath : '',
  },
};

export default nextConfig;
