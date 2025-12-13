module.exports = {
  apps: [
    {
      name: 'lovepdfengine-api',
      script: 'dist/index.js',
      cwd: '/home/ec2-user/lovepdfengine/backend',
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: '500M',
      env: {
        NODE_ENV: 'production',
        PORT: 3001,
      },
      env_production: {
        NODE_ENV: 'production',
        PORT: 3001,
      },
      error_file: '/home/ec2-user/logs/lovepdfengine-error.log',
      out_file: '/home/ec2-user/logs/lovepdfengine-out.log',
      log_file: '/home/ec2-user/logs/lovepdfengine-combined.log',
      time: true,
    },
  ],
};
