import { fileURLToPath, URL } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// 注：这里曾配置 build.rollupOptions.output.manualChunks 做 vendor 分包，现已移除。
// 保留记录以免重复试错：
// 1. 拆成 6 组（react / router / query / radix / markdown / viewer）时主包降到 83 kB，
//    但 Rollup 报出 3 条 circular chunk 警告——这些库深度互依（refractor 依赖 hast/micromark，
//    而它们又共享 @babel/runtime / tslib 等helper），硬拆必然产生循环依赖，
//    可能引发运行时初始化顺序问题。
// 2. 收敛成 2 组（vendor-core / vendor-lazy）仍有 circular chunk 警告，且 vendor-core
//    本身 654 kB，**依然超过 Vite 的 500 kB 提示阈值**——警告并未消除，只是换了文件。
//
// 真正的大头已由代码修复解决：ResourceCodeViewer 的模块顶层副作用曾把整套代码查看器
// 依赖（约 216 kB）拽进首屏，改成惰性注册语言后主包从 824 kB 降到 608 kB（详见该组件注释）。
// 剩余体积是react-dom + router + query + radix + zod 等真实首屏必需依赖，不是配置能消除的；
// 如需继续压缩应从业务侧入手（路由级拆包、radix 按需替换）。
// 超过 500 kB 只是 Rollup 的体积提示，不阻断构建。

export default defineConfig({
  base: "/",
  build: { outDir: "dist/client", sourcemap: true },
  optimizeDeps: { include: ["react", "react-dom/client", "react-router-dom"] },
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  server: {
    host: "0.0.0.0",
    allowedHosts: ["terminal.local"],
    proxy: {
      // 本地开发：身份与门户同域 /internal/*、预留 /v1/* 均转发到本机后端 3001（与 Console 代理一致）。
      "/internal": "http://127.0.0.1:3001",
      "/v1": "http://127.0.0.1:3001",
    },
    warmup: { clientFiles: ["./src/main.tsx"] },
    port: 4173
  },
  test: {
    environment: "jsdom",
    setupFiles: ["./tests/setup.ts"],
    css: true,
    exclude: ["tests/e2e/**", "tests/e2e-real/**", "tests/sites-worker.test.mjs", "node_modules/**", "dist/**"],
  },
});