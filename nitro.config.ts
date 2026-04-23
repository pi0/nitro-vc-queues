import { defineConfig } from "nitro";

export default defineConfig({
  preset: "vercel",
  plugins: ["./queue-handler.ts"],
  vercel: {
    queues: {
      triggers: [
        { topic: "orders", retryAfterSeconds: 60, initialDelaySeconds: 0 },
        { topic: "notifications" },
      ],
    },
  },
});
