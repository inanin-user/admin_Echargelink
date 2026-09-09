const path = require("path");

const appRoot = __dirname;
const standaloneDir = path.join(appRoot, ".next/standalone");

module.exports = {
  apps: [
    {
      name: "eshopadmin2024",
      script: "server.js",
      cwd: standaloneDir,
      instances: 1,
      exec_mode: "fork",
      autorestart: true,
      watch: false,
      max_memory_restart: "1G",
      env: {
        NODE_ENV: "production",
        PORT: 3009,
        HOSTNAME: "127.0.0.1",
      },
      // Loads .env.local from project root (PM2 5.2+). Create .env.local on the server.
      env_file: path.join(appRoot, ".env.local"),
      error_file: path.join(appRoot, "logs/pm2-error.log"),
      out_file: path.join(appRoot, "logs/pm2-out.log"),
      merge_logs: true,
      time: true,
    },
  ],
};
