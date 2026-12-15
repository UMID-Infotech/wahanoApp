import { defineConfig } from "nitro";

export default defineConfig({
  renderer: false,
  publicAssets: [{ dir: "apps/web/public", baseURL: "/" }],
});
