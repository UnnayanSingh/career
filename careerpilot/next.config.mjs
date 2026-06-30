import { imageHosts } from './image-hosts.config.mjs';

/** @type {import('next').NextConfig} */
const nextConfig = {
  productionBrowserSourceMaps: true,
  distDir: process.env.DIST_DIR || '.next',

  transpilePackages: [
    'lucide-react',
    'react-markdown',
    'remark-parse',
    'remark-rehype',
    'rehype-stringify',
    'unified',
    'bail',
    'is-plain-obj',
    'trough',
    'vfile',
    'vfile-message',
    'unist-util-stringify-position',
    'mdast-util-from-markdown',
    'mdast-util-to-hast',
    'mdast-util-to-string',
    'micromark',
    'decode-named-character-reference',
    'character-entities',
    'hast-util-to-jsx-runtime',
    'hast-util-whitespace',
    'property-information',
    'space-separated-tokens',
    'comma-separated-tokens',
    'unist-util-visit',
    'unist-util-is',
    'unist-util-position',
    'estree-util-is-identifier-name',
    'html-url-attributes',
    'zwitch',
    'longest-streak',
    'mdast-util-phrasing-content',
    'ccount',
    'escape-string-regexp',
    'markdown-table',
  ],

  typescript: {
    ignoreBuildErrors: true,
  },

  eslint: {
    ignoreDuringBuilds: true,
  },

  images: {
    remotePatterns: imageHosts,
    minimumCacheTTL: 60,
    qualities: [75, 85, 100],
  }
};
export default nextConfig;