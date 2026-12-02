interface StreamEvent {
  content?: string;
  done?: boolean;
  error?: string;
}

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL ?? "http://localhost:9834"
).replace(/\/+$/, "");

export async function streamChatResponse(
  question: string,
  onContent: (content: string) => void,
  signal: AbortSignal,
): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/api/chat-response`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "text/event-stream",
    },
    body: JSON.stringify({ question }),
    signal,
  });

  if (!response.ok) {
    const responseText = await response.text();
    let message = responseText || `Request failed (${response.status})`;

    try {
      const errorBody: { message?: string; error?: string } =
        JSON.parse(responseText);
      message = errorBody.message ?? errorBody.error ?? message;
    } catch {
      // The response may be plain text rather than JSON.
    }

    throw new Error(message);
  }

  if (!response.body) {
    throw new Error("The chat response stream is unavailable.");
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let isDone = false;

  function processEvent(event: string) {
    const data = event
      .split(/\r?\n/)
      .filter((line) => line.startsWith("data:"))
      .map((line) => line.slice(5).trimStart())
      .join("\n");

    if (!data) return;

    let payload: StreamEvent;
    try {
      payload = JSON.parse(data) as StreamEvent;
    } catch {
      throw new Error("The chat service returned an invalid response.");
    }

    if (payload.error) {
      throw new Error(payload.error);
    }

    if (payload.content) {
      onContent(payload.content);
    }

    if (payload.done) {
      isDone = true;
    }
  }

  try {
    while (!isDone) {
      const { value, done } = await reader.read();
      buffer += decoder.decode(value, { stream: !done });

      const events = buffer.split(/\r?\n\r?\n/);
      buffer = events.pop() ?? "";
      for (const event of events) {
        processEvent(event);
      }

      if (done) {
        if (buffer.trim()) processEvent(buffer);
        break;
      }
    }
  } finally {
    if (!isDone) {
      await reader.cancel().catch(() => undefined);
    }
    reader.releaseLock();
  }
}
