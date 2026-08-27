// SPDX-FileCopyrightText: Copyright (c) 2026 NVIDIA CORPORATION & AFFILIATES. All rights reserved.
// SPDX-License-Identifier: Apache-2.0

import { describe, expect, it } from "vitest";

import { handleProviderInferenceState } from "./provider-inference";
import { baseOptions, createDeps } from "./provider-inference.test-support";

describe("sandbox-local inference provider phase", () => {
  it("advances an authoritative rebuild without reading or writing gateway inference", async () => {
    const { calls, deps } = createDeps();
    const result = await handleProviderInferenceState({
      ...baseOptions(deps),
      resume: true,
      authoritativeResumeConfig: true,
      sandboxName: "spark02-forge",
      sandboxInferenceSelection: {
        provider: "codex-subscription",
        model: "gpt-5.6-sol",
      },
    });

    expect(result).toMatchObject({
      sandboxName: "spark02-forge",
      provider: "codex-subscription",
      model: "gpt-5.6-sol",
      preferredInferenceApi: "openai-responses",
    });
    expect(result.stateResults.map((transition) => transition.next)).toEqual([
      "inference",
      "sandbox",
    ]);
    expect(calls.setupNim).not.toHaveBeenCalled();
    expect(calls.setupInference).not.toHaveBeenCalled();
    expect(calls.checkGatewayRouteCompatibility).not.toHaveBeenCalled();
    expect(calls.routeReady).not.toHaveBeenCalled();
    expect(calls.recordSkip).toHaveBeenCalledTimes(2);
  });

  it("rejects the bypass outside an authoritative rebuild", async () => {
    const { deps } = createDeps();

    await expect(
      handleProviderInferenceState({
        ...baseOptions(deps),
        sandboxInferenceSelection: {
          provider: "grok-subscription",
          model: "grok-4.6",
        },
      }),
    ).rejects.toThrow("requires authoritative rebuild state");
  });
});
