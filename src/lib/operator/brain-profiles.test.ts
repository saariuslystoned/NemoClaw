// SPDX-FileCopyrightText: Copyright (c) 2026 NVIDIA CORPORATION & AFFILIATES. All rights reserved.
// SPDX-License-Identifier: Apache-2.0

import { describe, expect, it } from "vitest";

import { resolveBrainProfile, resolvePinnedBrainProfileForSandbox } from "./brain-profiles";

describe("local brain profiles", () => {
  it.each([
    ["forge", "codex-subscription", "gpt-5.6-sol"],
    ["ranger", "codex-subscription", "gpt-5.6-terra"],
    ["spark", "grok-subscription", "grok-4.6"],
  ])("maps %s to its reviewed provider/model pair", (name, provider, model) => {
    expect(resolveBrainProfile(name)).toEqual({ provider, model });
  });

  it("rejects unknown and empty aliases", () => {
    expect(() => resolveBrainProfile("nemotron")).toThrow(
      "Brain profile must be one of: forge, ranger, spark.",
    );
    expect(() => resolveBrainProfile("claude")).toThrow(
      "Brain profile must be one of: forge, ranger, spark.",
    );
    expect(() => resolveBrainProfile(" ")).toThrow(
      "Brain profile must be one of: forge, ranger, spark.",
    );
  });

  it("restores a missing maintained role route without consulting a gateway default", () => {
    expect(resolvePinnedBrainProfileForSandbox("FORGE", null)).toEqual({
      provider: "codex-subscription",
      model: "gpt-5.6-sol",
    });
  });

  it("rejects a mismatched maintained role route", () => {
    expect(() =>
      resolvePinnedBrainProfileForSandbox("forge", {
        provider: "codex-subscription",
        model: "gpt-5.6-terra",
      }),
    ).toThrow("Sandbox 'forge' is pinned to codex-subscription/gpt-5.6-sol");
  });

  it("leaves unrelated sandbox routes unchanged", () => {
    const recorded = { provider: "compatible-endpoint", model: "custom-model" };
    expect(resolvePinnedBrainProfileForSandbox("lab", recorded)).toBe(recorded);
    expect(resolvePinnedBrainProfileForSandbox("lab", null)).toBeNull();
  });
});
