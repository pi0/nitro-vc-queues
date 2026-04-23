import { Hono } from "hono";
import { HTTPException } from "hono/http-exception";
import { send } from "@vercel/queue";

type EnqueueBody = { topic?: string; message?: unknown };

const app = new Hono();

app.post("/api/enqueue", async (c) => {
  const body = (await c.req.json().catch(() => null)) as EnqueueBody | null;
  if (!body?.topic || body.message === undefined) {
    throw new HTTPException(400, {
      message: "Expected JSON body: { topic: string, message: unknown }",
    });
  }
  const { messageId } = await send(body.topic, body.message);
  return c.json({ messageId, topic: body.topic });
});

export default app;
