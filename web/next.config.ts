import withRspack from "next-rspack";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@workspace/ui"],
  
  // 生产环境优化
  productionBrowserSourceMaps: false,
  poweredByHeader: false,
  
  // 图片优化
  images: {
    formats: ['image/avif', 'image/webp'],
    minimumCacheTTL: 60,
  },
  
  // 自定义 Rspack 配置提升性能
  webpack: (config, { dev, isServer }) => {
    if (dev) {
      // 启用文件系统缓存（大幅提升二次启动速度）
      config.cache = {
        type: 'filesystem',
        compression: 'gzip',
        cacheDirectory: '.next/cache/webpack',
      };
      
      // 减少模块解析时间
      if (config.resolve) {
        config.resolve.symlinks = false;
        // 优先使用 ESM
        config.resolve.conditionNames = ['import', 'require', 'node'];
      }
      
      // 优化增量构建
      if (config.snapshot) {
        config.snapshot.managedPaths = [/^(.+?[\\/]node_modules[\\/])/];
        config.snapshot.immutablePaths = [];
      }
      
      // 优化 loader 配置
      config.module = {
        ...config.module,
        unsafeCache: true,
      };
    }
    
    // 代码分割优化
    if (!isServer) {
      config.optimization = {
        ...config.optimization,
        moduleIds: 'deterministic',
        runtimeChunk: 'single',
        splitChunks: {
          chunks: 'all',
          cacheGroups: {
            default: false,
            vendors: false,
            // 将 node_modules 中的代码单独打包
            vendor: {
              name: 'vendor',
              chunks: 'all',
              test: /node_modules/,
              priority: 20,
            },
            // 公共代码
            common: {
              name: 'common',
              minChunks: 2,
              chunks: 'all',
              priority: 10,
              reuseExistingChunk: true,
              enforce: true,
            },
          },
        },
      };
    }
    
    return config;
  },
};

export default withRspack(nextConfig);
