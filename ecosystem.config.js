module.exports = {
  apps: [
    {
      name: "Web-NextJS",
      exec_mode: "cluster",
      instances: "max", // Or a number of instances
      script: "node_modules/next/dist/bin/next",
      error_file: "logs/err.log",
      merge_logs: true,
      args: "start",
      env: {
        PORT: 4002,
      },
      max_memory_restart: "900M",
    },
    {
      name: "Mobile",
      exec_mode: "cluster",
      instances: "max", // Or a number of instances
      script: "node_modules/next/dist/bin/next",
      out_file: "/dev/null",
      error_file: "logs/err.log",
      time: true,
      merge_logs: true,
      args: "start",
      env: {
        PORT: 4001,
        UV_THREADPOOL_SIZE: "16",
      },
      max_memory_restart: "900M",
    },
    {
      name: "MB-Design",
      exec_mode: "cluster",
      instances: "max", // Or a number of instances
      script: "node_modules/next/dist/bin/next",
      out_file: "/dev/null",
      error_file: "logs/err.log",
      time: true,
      merge_logs: true,
      args: "start",
      env: {
        PORT: 4002,
      },
      max_memory_restart: "900M",
    },
    {
      name: "MB-Test",
      exec_mode: "cluster",
      instances: "max", // Or a number of instances
      script: "node_modules/next/dist/bin/next",
      out_file: "/dev/null",
      error_file: "logs/err.log",
      time: true,
      merge_logs: true,
      args: "start",
      env: {
        PORT: 4003,
      },
      max_memory_restart: "900M",
    },
  ],
}
