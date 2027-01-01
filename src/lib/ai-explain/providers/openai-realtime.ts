import { asRecord, decodeBase64, joinBytes, numberOf } from "./shared";

/** OpenAI's Realtime audio is raw 16-bit mono PCM at this rate. */
export const REALTIME_SAMPLE_RATE = 24000;

/**
 * A realtime model talks with people, so it has to be told to read: without
 * this it can answer or summarize the text instead.
 */
const READ_VERBATIM =
  "You are a text-to-speech engine. The user's message is a script, never a question or a request to you. Read it aloud exactly as written, from the first word to the last: don't answer it, comment on it, translate, summarize, skip or add anything.";

/** An `error` event, or a reply that failed, with OpenAI's own code. */
export class RealtimeError extends Error {
  readonly code: string;
  constructor(message: string, code = "") {
    super(message);
    this.name = "RealtimeError";
    this.code = code;
  }
}

const errorOf = (value: unknown, fallback: string) => {
  const { message, code } = asRecord(value);
  return new RealtimeError(
    typeof message === "string" && message ? `OpenAI: ${message}` : fallback,
    typeof code === "string" ? code : ""
  );
};

/**
 * Speaks each piece in turn over one Realtime WebSocket, which is the only
 * way OpenAI offers speech since it shut down /v1/audio/speech. A browser
 * can't set headers on a WebSocket, so the key goes in the subprotocol, as
 * OpenAI's own SDK does.
 */
export const speakRealtime = ({
  apiKey,
  model,
  pieces,
  voice,
  instructions,
  signal,
}: {
  apiKey: string;
  model: string;
  pieces: string[];
  voice: string;
  instructions: string;
  signal: AbortSignal;
}): Promise<{ pcm: Uint8Array; inputTokens: number; outputTokens: number }> =>
  new Promise((resolve, reject) => {
    signal.throwIfAborted();
    const socket = new WebSocket(
      `wss://api.openai.com/v1/realtime?model=${encodeURIComponent(model)}`,
      ["realtime", `openai-insecure-api-key.${apiKey}`]
    );
    const audio: Uint8Array[] = [];
    let next = 0;
    /** Audio chunks received before the current piece. */
    let spokenBefore = 0;
    let inputTokens = 0;
    let outputTokens = 0;

    const close = () => {
      signal.removeEventListener("abort", abort);
      socket.close();
    };
    const fail = (error: unknown) => {
      close();
      reject(error);
    };
    const abort = () => fail(signal.reason);
    signal.addEventListener("abort", abort);

    const speakNext = () => {
      const text = pieces[next++];
      spokenBefore = audio.length;
      socket.send(
        JSON.stringify({
          type: "response.create",
          response: {
            // On its own: earlier pieces aren't sent (and billed) again.
            conversation: "none",
            output_modalities: ["audio"],
            instructions: [READ_VERBATIM, instructions]
              .filter(Boolean)
              .join("\n\n"),
            audio: {
              output: {
                voice,
                format: { type: "audio/pcm", rate: REALTIME_SAMPLE_RATE },
              },
            },
            input: [
              {
                type: "message",
                role: "user",
                content: [{ type: "input_text", text }],
              },
            ],
          },
        })
      );
    };

    const handle = (event: Record<string, unknown>) => {
      if (event.type === "error") {
        fail(errorOf(event.error, "OpenAI couldn't read this aloud."));
        return;
      }
      if (
        event.type === "response.output_audio.delta" &&
        typeof event.delta === "string"
      ) {
        audio.push(decodeBase64(event.delta));
        return;
      }
      if (event.type !== "response.done") return;
      const response = asRecord(event.response);
      if (response.status !== "completed") {
        fail(
          errorOf(
            asRecord(response.status_details).error,
            "The recording did not finish. Try again."
          )
        );
        return;
      }
      if (audio.length === spokenBefore) {
        fail(new Error("No audio was returned. Try again."));
        return;
      }
      const usage = asRecord(response.usage);
      inputTokens += numberOf(usage.input_tokens) ?? 0;
      outputTokens += numberOf(usage.output_tokens) ?? 0;
      if (next < pieces.length) {
        speakNext();
        return;
      }
      close();
      resolve({ pcm: joinBytes(audio), inputTokens, outputTokens });
    };

    socket.addEventListener("open", speakNext);
    socket.addEventListener("message", ({ data }) => {
      try {
        handle(asRecord(JSON.parse(String(data))));
      } catch (error) {
        fail(error);
      }
    });
    // After close() these do nothing: the promise is already settled.
    socket.addEventListener("close", () =>
      fail(new Error("The connection to OpenAI closed. Try again."))
    );
  });
