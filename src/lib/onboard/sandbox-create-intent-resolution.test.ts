// SPDX-FileCopyrightText: Copyright (c) 2026 NVIDIA CORPORATION & AFFILIATES. All rights reserved.
// SPDX-License-Identifier: Apache-2.0

import { describe, expect, it } from "vitest";

import { createSandboxCreateIntentResolver } from "./sandbox-create-intent-resolution";
import type { SandboxMessagingPreflightDeps } from "./sandbox-messaging-preflight";

describe("sandbox create intent resolution", () => {
  it.each([
    { provider: "codex-subscription", model: "gpt-5.6-sol" },
    { provider: "grok-subscription", model: "grok-4.6" },
  ])("preserves $provider/$model for sandbox creation", async (sandboxInference) => {
    const messagingPreflightDeps = {
      readMessagingPlanFromEnv: () => null,
      resolveDisabledChannels: () => [],
      prepareCreateSandboxMessaging: () => ({
        disabledChannelNames: new Set<string>(),
        messagingTokenDefs: [],
        extraPlaceholderKeys: [],
        hasMessagingTokens: false,
        reusableMessagingProviders: [],
        reusableMessagingChannels: [],
        missingBridgeChannels: [],
        missingWebSearchCredentialEnv: null,
      }),
    } as unknown as SandboxMessagingPreflightDeps;
    const resolver = createSandboxCreateIntentResolver<null, null>({
      channels: [],
      messagingPreflightDeps,
      filterEnabledChannelsByAgent: (channels) => (channels ? [...channels] : null),
      defaultPolicyPath: "/repo/policy.yaml",
      getAgentPolicyPath: () => null,
      resolveGpuPlan: () => ({ gpuRoutePlan: "none", logMessage: null }),
      appendResourceCreateArgs: () => undefined,
    });

    const intent = await resolver.resolve({
      sandboxName: "subscription-agent",
      inferenceProvider: "compatible-endpoint",
      sandboxInference,
      enabledChannels: [],
      webSearchConfig: null,
      agent: null,
      sandboxGpuConfig: { sandboxGpuEnabled: false },
      resourceProfile: null,
      hermesToolGateways: [],
      extraProviders: [],
      staleExtraProviders: [],
    });

    expect(intent.sandboxInference).toEqual(sandboxInference);
  });
});
