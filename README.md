# Nitro + Vercel Queues

A minimal [Nitro](https://nitro.build/) example showing how to send messages to [Vercel Queues](https://nitro.build/deploy/providers/vercel#queues) from a [Hono](https://hono.dev/) server entry, and process them via the `vercel:queue` hook registered from a Nitro plugin.

## What's in here

- [nitro.config.ts](nitro.config.ts) — declares two queue triggers (`orders`, `notifications`) under `vercel.queues.triggers`, and registers [queue-handler.ts](queue-handler.ts) as a Nitro plugin.
- [server.ts](server.ts) — the server entry, a Hono app exposing `POST /api/enqueue`. It accepts `{ topic, message }` and calls `send(topic, message)` from `@vercel/queue`.
- [queue-handler.ts](queue-handler.ts) — a Nitro plugin that hooks `vercel:queue` and dispatches incoming messages to a per-topic handler via `metadata.topicName`.

## Run locally

```bash
pnpm install
pnpm dev
```

Note: `vercel:queue` only fires when deployed to Vercel. Locally you can still hit `POST /api/enqueue`, but `send()` requires Vercel credentials and the consumer function won't run.

## Deploy

1. Push this repo to GitHub and import it on Vercel (zero config — Nitro detects the preset).
2. In the Vercel dashboard, enable **Queues** for the project and create the `orders` and `notifications` topics (matching the names in [nitro.config.ts](nitro.config.ts)).
3. Redeploy. Nitro emits a `_vercel/queues/consumer` function with the `experimentalTriggers` Vercel needs to wire the topics to your consumer.
4. Open the deployed URL and `POST /api/enqueue` with `{ "topic": "orders", "message": { ... } }`. Messages land in the consumer function, which logs via the `vercel:queue` hook — visible under **Logs** in the dashboard.

Or with the Vercel CLI:

```bash
pnpm build
npx vercel deploy --prebuilt
```

## How the hook dispatch works

[queue-handler.ts](queue-handler.ts) is a Nitro plugin that registers a single `vercel:queue` hook and looks up a handler by `metadata.topicName`:

```ts
export default definePlugin((nitro) => {
  nitro.hooks.hook("vercel:queue", async ({ message, metadata }) => {
    const handler = handlers[metadata.topicName];
    await handler?.(message, metadata);
  });
});
```

Add a new topic by adding an entry to `vercel.queues.triggers` in [nitro.config.ts](nitro.config.ts) and a matching key in the `handlers` map.
