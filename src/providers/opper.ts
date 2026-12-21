/**
 * Opper LLM provider implementation.
 *
 * Opper is an OpenAI-compatible AI gateway; model ids are pool names such as
 * `glm-5.3`. Embeddings are not wired up for this provider in llmwiki, so
 * `embed()` fails closed.
 */

import { OpenAIProvider } from "./openai.js";
import { OPPER_BASE_URL } from "../utils/constants.js";

/** Opper-backed LLM provider using the OpenAI-compatible endpoint. */
export class OpperProvider extends OpenAIProvider {
  constructor(model: string, apiKey: string) {
    super(model, { baseURL: OPPER_BASE_URL, apiKey });
  }

  /** Embeddings are not wired up for Opper in llmwiki; fail closed instead of inheriting OpenAI semantics. */
  override async embed(_text: string): Promise<number[]> {
    throw new Error(
      "Opper provider does not support embeddings in llmwiki.\n" +
      "  For semantic search, route embeddings to another backend and keep this\n" +
      "  provider for chat: export LLMWIKI_EMBEDDING_PROVIDER=openai (or anthropic,\n" +
      "  claude-agent, ollama).",
    );
  }

  /** Opper batch embeddings are unsupported for the same reason as single embeddings. */
  override async embedBatch(_texts: string[]): Promise<number[][]> {
    await this.embed("");
    return [];
  }
}
