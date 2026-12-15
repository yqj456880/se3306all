/**
 * pm2 进程配置：云服务器全栈部署（Node + pm2）
 *
 * 用法：
 *   pm2 start ecosystem.config.js
 *   pm2 reload ecosystem.config.js   # 重新部署（零停机）
 *   pm2 save && pm2 startup           # 开机自启
 *
 * 注意：instances 设为 1。多 worker 虽然能提高吞吐，
 * 但 Next 的缓存（"use cache"）按进程隔离，多 worker 之间
 * 缓存不一致会出现「刚发布的文章另一个 worker 看不到」。
 * 需要横向扩展时应把 data 目录换成共享存储 + 统一缓存层。
 */
module.exports = {
  apps: [
    {
      name: "lab3-blog",
      script: ".next/standalone/server.js",
      env: {
        NODE_ENV: "production",
        PORT: 3000,
        HOSTNAME: "0.0.0.0",
        // 数据落盘目录（必须在 .next/standalone 之外，否则重建产物会丢数据）
        DATA_DIR: "/var/www/lab3-blog/data",
      },
      instances: 1,
      exec_mode: "fork",
      autorestart: true,
      max_memory_restart: "512M",
      watch: false,
      time: true,
    },
  ],
};
