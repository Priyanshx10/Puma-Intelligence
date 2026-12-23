import { POST as runAssistant } from "../route";
import { NextRequest } from "next/server";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const clonedRequest = request.clone();
  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      controller.enqueue(encoder.encode('event: status\ndata: {"status":"searching"}\n\n'));
      void runAssistant(clonedRequest as NextRequest).then(async response => {
        const payload = await response.text();
        const event = response.ok ? "result" : "error";
        controller.enqueue(encoder.encode(`event: ${event}\ndata: ${payload}\n\n`));
        controller.enqueue(encoder.encode("event: done\ndata: {}\n\n"));
        controller.close();
      }).catch(() => {
        controller.enqueue(encoder.encode('event: error\ndata: {"error":"Assistant request failed."}\n\n'));
        controller.close();
      });
    },
  });
  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      "Connection": "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}
