module.exports = {
  apps: [
    {
      name: "lemon-api",
      cwd: "./services/api",
      script: "node",
      args: "dist/main.js",
      env: {
        NODE_ENV: "production",
        PORT: 3000
      }
    },
    {
      name: "lemon-fe",
      cwd: "./apps/fe",
      script: "pnpm",
      args: "start",
      env: {
        NODE_ENV: "production",
        PORT: 3001
      }
    },
    {
      name: "lemon-admin",
      cwd: "./apps/admin",
      script: "pnpm",
      args: "start",
      env: {
        NODE_ENV: "production",
        PORT: 3002
      }
    }
  ]
};
