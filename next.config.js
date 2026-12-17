/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
      {
        protocol: 'https',
        hostname: 'staticmap.openstreetmap.de',
      },
      {
        protocol: 'https',
        hostname: 'helte.jp',
      },
      {
        protocol: 'https',
        hostname: 'www.helte.jp',
      },
      {
        protocol: 'https',
        hostname: 'www.facebook.com',
      },
      {
        protocol: 'https',
        hostname: 'facebook.com',
      },
      {
        protocol: 'https',
        hostname: 'upload.wikimedia.org',
      },
    ],
  },
  // 开启 gzip 压缩
  compress: true,
  // 隐藏 X-Powered-By: Next.js 头
  poweredByHeader: false,
  // 强制同步在 <head> 内输出 <title>、<meta>、<link rel="canonical"> 与 hreflang，
  // 避免 Next.js 16 流式 Metadata 将 canonical 输出到 <body> 导致 Googlebot 忽略规范标签
  htmlLimitedBots: /.*/,
  // React 严格模式
  reactStrictMode: true,
  // Turbopack 配置：明确项目根目录，避免多 lockfile 时误判
  turbopack: { root: __dirname },
  // Webpack 配置
  webpack: (config, { isServer }) => {
    return config
  },
  // ⚠ 不再自定义 webpack cache，全部交给 Next 自己处理
}

module.exports = nextConfig
