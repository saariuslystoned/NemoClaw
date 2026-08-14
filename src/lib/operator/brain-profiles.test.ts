// SPDX-FileCopyrightText: Copyright (c) 2026 NVIDIA CORPORATION & AFFILIATES. All rights reserved.
// SPDX-License-Identifier: Apache-2.0

import { describe, expect, it } from "vitest";

import { resolveBrainProfile } from "./brain-profiles";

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
});
