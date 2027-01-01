import {
  REALTIME_SAMPLE_RATE,
  RealtimeError,
  speakRealtime,
} from "./openai-realtime";
import { pcmToMp3 } from "./pcm-to-mp3";
import { streamResponses } from "./responses-api";
import {
  arrayOf,
  asRecord,
  decodeBase64,
  imageBlob,
  numberOf,
  readErrorBody,
  splitForSpeech,
} from "./shared";
import {
  AiKeyRejectedError,
  type AiModelKind,
  type AiProviderClient,
  type AiUsageRecord,
} from "./types";

/** OpenAI. Its API allows browser calls with the key in the header. */
const BASE_URL = "https://api.openai.com/v1";

const authHeaders = (apiKey: string) => ({
  Authorization: `Bearer ${apiKey}`,
});

const responseError = async (res: Response): Promise<Error> => {
  if (res.status === 401) return new AiKeyRejectedError("openai", "OpenAI");
  const { message } = await readErrorBody(res);
  if (res.status === 429)
    return new Error(
      `OpenAI: rate limited or out of credits. Check billing at platform.openai.com.${message ? ` (${message})` : ""}`
    );
  if (res.status === 403)
    return new Error(
      `OpenAI denied access${message ? `: ${message}` : ". Check the key's permissions and your organization's verification."}`
    );
  return new Error(message || `OpenAI request failed (${res.status}).`);
};

/** Which model ids each picker lists. */
const KIND_FILTERS: Record<AiModelKind, (id: string) => boolean> = {
  text: (id) =>
    /^(gpt-|o\d|chatgpt-)/.test(id) &&
    !/(audio|realtime|tts|transcribe|image|search|embedding|instruct|codex|moderation|dall-e)/.test(
      id
    ),
  image: (id) => /^gpt-image/.test(id),
  speech: (id) =>
    /^gpt-realtime/.test(id) && !/(transcribe|translate|whisper)/.test(id),
};

const listAllModels = async (apiKey: string): Promise<string[]> => {
  const res = await fetch(`${BASE_URL}/models`, {
    headers: authHeaders(apiKey),
  });
  if (!res.ok) throw await responseError(res);
  return arrayOf(asRecord(await res.json()).data)
    .map((model) => asRecord(model).id)
    .filter((id): id is string => typeof id === "string")
    .sort();
};

/**
 * One Realtime reply holds at most 4,096 tokens, roughly three minutes of
 * speech (slow, kanji-heavy Japanese runs about 5 characters a second), so
 * long text is spoken in pieces well under that.
 */
const SPEECH_PIECE = 700;

export const openaiClient: AiProviderClient = {
  listModels: async (apiKey, kind) =>
    (await listAllModels(apiKey)).filter(KIND_FILTERS[kind]),
  checkKey: async (apiKey) => {
    try {
      await listAllModels(apiKey);
      return "valid";
    } catch (error) {
      if (error instanceof AiKeyRejectedError) return "rejected";
      throw error;
    }
  },
  streamText: (request) =>
    streamResponses({
      url: `${BASE_URL}/responses`,
      headers: authHeaders(request.apiKey),
      request,
      searchTool: { type: "web_search" },
      fail: responseError,
      usageOf: (response): AiUsageRecord => {
        const usage = asRecord(response.usage);
        return {
          provider: "openai",
          inputTokens: numberOf(usage.input_tokens),
          outputTokens: numberOf(usage.output_tokens),
          totalTokens: numberOf(usage.total_tokens),
          // Each search is its own output item.
          searches: request.search
            ? arrayOf(response.output).filter(
                (item) => asRecord(item).type === "web_search_call"
              ).length
            : undefined,
        };
      },
    }),
  generateImage: async ({ apiKey, model, prompt, quality, signal }) => {
    const res = await fetch(`${BASE_URL}/images/generations`, {
      method: "POST",
      headers: { ...authHeaders(apiKey), "Content-Type": "application/json" },
      body: JSON.stringify({
        model,
        prompt,
        n: 1,
        size: "1024x1024",
        quality,
        // PNG by default, often near 1 MB; WebP is a fraction of that.
        output_format: "webp",
        output_compression: 85,
      }),
      signal,
    });
    if (!res.ok) throw await responseError(res);
    const body = asRecord(await res.json());
    const image = asRecord(arrayOf(body.data)[0]);
    if (typeof image.b64_json !== "string" || !image.b64_json)
      throw new Error(
        "No image was returned. The previous image is unchanged."
      );
    const usage = asRecord(body.usage);
    return {
      blob: imageBlob(decodeBase64(image.b64_json)),
      usage: {
        provider: "openai",
        images: 1,
        inputTokens: numberOf(usage.input_tokens),
        outputTokens: numberOf(usage.output_tokens),
        totalTokens: numberOf(usage.total_tokens),
      },
    };
  },
  generateSpeech: async ({
    apiKey,
    model,
    text,
    voice,
    instructions,
    bitRate,
    signal,
  }) => {
    if (!text.trim()) throw new Error("There is no text to read aloud.");
    // Saved before OpenAI shut down its text-to-speech models.
    if (!KIND_FILTERS.speech(model))
      throw new Error(
        `${model} can't read aloud any more. Pick another Read Aloud model in AI Study Tools.`
      );
    const { pcm, inputTokens, outputTokens } = await speakRealtime({
      apiKey,
      model,
      pieces: splitForSpeech(text, SPEECH_PIECE),
      voice,
      instructions,
      signal,
    }).catch(async (error: unknown) => {
      if (signal.aborted) throw error;
      if (error instanceof RealtimeError && error.code !== "invalid_api_key")
        throw error;
      // A browser isn't told why a WebSocket was refused: a plain request
      // finds out whether it was the key.
      await listAllModels(apiKey);
      throw error;
    });
    return {
      blob: await pcmToMp3(pcm, REALTIME_SAMPLE_RATE, bitRate),
      usage: {
        provider: "openai",
        inputTokens,
        outputTokens,
        characters: text.length,
      },
    };
  },
};
