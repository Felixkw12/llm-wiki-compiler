/**
 * Tests for the Opper LLM provider.
 * Covers the default base URL, provider selection, and the embed() fail-closed stubs.
 */

import { afterEach, describe, it, expect } from "bun:test";
import { OpperProvider } from "../src/providers/opper.js";
import { PROVIDER_MODELS, OPPER_BASE_URL } from "../src/utils/constants.js";
import { getProvider, resolveActiveModelId } from "../src/utils/provider.js";
import { createEnvSnapshot } from "./fixtures/env-snapshot.js";

describe("OpperProvider", () => {
  it("uses the Opper OpenAI-compatible base URL", () => {
    const provider = new OpperProvider(PROVIDER_MODELS.opper, "opper-test-key");
    expect(Reflect.get(Reflect.get(provider, "client"), "baseURL")).toBe(OPPER_BASE_URL);
    expect(OPPER_BASE_URL).toBe("https://api.opper.ai/v3/compat");
  });

  it("throws on embed() and embedBatch() with a helpful message", async () => {
    const provider = new OpperProvider(PROVIDER_MODELS.opper, "opper-test-key");
    await expect(provider.embed("hello")).rejects.toThrow("Opper provider does not support embeddings");
    await expect(provider.embedBatch(["a", "b"])).rejects.toThrow("Opper provider does not support embeddings");
  });
});

describe("Opper provider selection", () => {
  const env = createEnvSnapshot(["LLMWIKI_PROVIDER", "LLMWIKI_MODEL", "OPPER_API_KEY"]);
  afterEach(() => env.restore());

  it("selects the Opper endpoint and default model", () => {
    env.setEnv({ LLMWIKI_PROVIDER: "opper", OPPER_API_KEY: "opper-test-key" });
    const provider = getProvider();
    expect(provider).toBeInstanceOf(OpperProvider);
    expect(Reflect.get(provider, "model")).toBe("glm-5.3");
    expect(resolveActiveModelId()).toBe("glm-5.3");
  });

  it("honors LLMWIKI_MODEL", () => {
    env.setEnv({ LLMWIKI_PROVIDER: "opper", OPPER_API_KEY: "opper-test-key", LLMWIKI_MODEL: "claude-sonnet-4-6" });
    expect(Reflect.get(getProvider(), "model")).toBe("claude-sonnet-4-6");
  });

  it.each([undefined, "", " "])("rejects an absent or blank OPPER_API_KEY: %j", (apiKey) => {
    env.setEnv({ LLMWIKI_PROVIDER: "opper", OPPER_API_KEY: apiKey });
    expect(() => getProvider()).toThrow("OPPER_API_KEY");
  });
});
