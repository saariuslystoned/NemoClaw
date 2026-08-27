// SPDX-FileCopyrightText: Copyright (c) 2026 NVIDIA CORPORATION & AFFILIATES. All rights reserved.
// SPDX-License-Identifier: Apache-2.0

import { describe, expect, it } from "vitest";

import {
  normalizeSandboxInferenceSelection,
  sandboxInferenceCreateArgs,
  sandboxInferenceOpenClawProfile,
} from "./index";

describe("sandbox-local inference selection", () => {
  it("normalizes a complete provider/model pair", () => {
    expect(
      normalizeSandboxInferenceSelection({
        provider: "grok-subscription",
        model: "grok-4.6",
      }),
    ).toEqual({
      provider: "grok-subscription",
      model: "grok-4.6",
    });
  });

  it.each([
    {},
    { provider: "grok-subscription" },
    { model: "grok-4.6" },
    { provider: "Grok Subscription", model: "grok-4.6" },
    { provider: "grok-subscription", model: "grok 4.6" },
  ])("rejects a partial or unsafe selection %#", (selection) => {
    expect(() => normalizeSandboxInferenceSelection(selection)).toThrow(
      /provider and model|invalid OpenShell provider|unsafe model/i,
    );
  });

  it("materializes paired OpenShell create flags without shell interpolation", () => {
    expect(
      sandboxInferenceCreateArgs({
        provider: "codex-subscription",
        model: "gpt-5.6-sol",
      }),
    ).toEqual(["--inference-provider", "codex-subscription", "--inference-model", "gpt-5.6-sol"]);
    expect(sandboxInferenceCreateArgs(null)).toEqual([]);
  });

  it("maps subscription providers to their exact OpenClaw protocol", () => {
    expect(
      sandboxInferenceOpenClawProfile({
        provider: "codex-subscription",
        model: "gpt-5.6-sol",
      }),
    ).toEqual({ preferredInferenceApi: "openai-responses", reasoning: true });
    expect(
      sandboxInferenceOpenClawProfile({
        provider: "grok-subscription",
        model: "grok-4.6",
      }),
    ).toEqual({ preferredInferenceApi: "openai-completions", reasoning: true });
  });
});
