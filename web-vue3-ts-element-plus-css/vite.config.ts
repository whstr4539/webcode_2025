import path from "path";
import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import Components from "unplugin-vue-components/vite";
import { ElementPlusResolver } from "unplugin-vue-components/resolvers";
import Unocss from "unocss/vite";
import { presetAttributify, presetIcons, presetUno, transformerDirectives, transformerVariantGroup } from "unocss";

const pathSrc = path.resolve(__dirname, "src");

export default defineConfig({
  resolve: {
    alias: {
      "~/": `${pathSrc}/`,
    },
  },
  build: {
    outDir: "D:/teach-2025/java-server-submit/src/main/resources/public",
  },
  css: {
    preprocessorOptions: {
      scss: {
        additionalData: `@use "~/styles/element/index.scss" as *;`,
      },
    },
  },
  plugins: [
    vue(),
    Components({
      extensions: ["vue", "md"],
      include: [/\.vue$/, /\.vue\?vue/, /\.md$/],
      resolvers: [
        ElementPlusResolver({
          importStyle: "sass",
        }),
      ],
      dts: "src/components.d.ts",
    }),
    Unocss({
      presets: [presetUno(), presetAttributify(), presetIcons({ scale: 1.2, warn: true })],
      transformers: [transformerDirectives(), transformerVariantGroup()],
    }),
  ],
  server: {
    port: 3000,
    proxy: {
      "/api": {
        target: 'http://localhost:22222', // backend service address (match java-server.application.yml server.port)
        changeOrigin: true,
        secure: false,
      },
      "/auth": {
        target: 'http://localhost:22222',
        changeOrigin: true,
        secure: false,
      },
    },
  },
});