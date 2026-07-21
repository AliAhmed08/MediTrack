import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    host: true, // bind to 0.0.0.0 so the dev server is reachable from outside the container
    watch: {
      usePolling: true, // reliable file-change detection when the source is a Docker bind mount
    },
  },
});
