import { useNitroApp } from "nitro/app";
import { definePlugin } from "nitro";

type QueueHandler = (message: any, metadata: any) => Promise<void> | void;

const handlers: Record<string, QueueHandler> = {
  async orders(message: { id?: string; items?: unknown[] }) {
    console.log(`[orders] fulfilling ${message.id ?? "?"}`);
    await new Promise((r) => setTimeout(r, 250));
  },
  async notifications(message: { to?: string; subject?: string }) {
    console.log(`[notifications] to=${message.to} subject=${message.subject}`);
    await new Promise((r) => setTimeout(r, 100));
  },
};

export default definePlugin((nitro) => {
  nitro.hooks.hook("vercel:queue", async ({ message, metadata }) => {
    const topic = metadata.topicName;
    console.log("[queue] received message for topic", topic, "with metadata", metadata);

    const handler = handlers[topic];
    if (!handler) {
      console.warn(`[queue] no handler registered for topic "${topic}"`);
      return;
    }
    await handler(message, metadata);
  });
});
