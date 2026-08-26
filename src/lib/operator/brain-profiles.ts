// SPDX-FileCopyrightText: Copyright (c) 2026 NVIDIA CORPORATION & AFFILIATES. All rights reserved.
// SPDX-License-Identifier: Apache-2.0

import {
  normalizeSandboxInferenceSelection,
  type SandboxInferenceSelection,
} from "../inference/sandbox-selection";

export const BRAIN_PROFILE_NAMES = ["forge", "ranger", "spark"] as const;
export type BrainProfileName = (typeof BRAIN_PROFILE_NAMES)[number];

/**
 * Downstream operator aliases. The rebuild and persistence mechanism consumes
 * only the provider-neutral SandboxInferenceSelection returned here.
 */
const BRAIN_PROFILES = {
  forge: {
    provider: "codex-subscription",
    model: "gpt-5.6-sol",
  },
  ranger: {
    provider: "codex-subscription",
    model: "gpt-5.6-terra",
  },
  spark: {
    provider: "grok-subscription",
    model: "grok-4.6",
  },
} as const satisfies Record<BrainProfileName, SandboxInferenceSelection>;

export function resolveBrainProfile(value: string): SandboxInferenceSelection {
  const name = value.trim().toLowerCase();
  if (!BRAIN_PROFILE_NAMES.includes(name as BrainProfileName)) {
    throw new Error(`Brain profile must be one of: ${BRAIN_PROFILE_NAMES.join(", ")}.`);
  }
  return normalizeSandboxInferenceSelection(
    BRAIN_PROFILES[name as BrainProfileName],
    `brain profile '${name}'`,
  ) as SandboxInferenceSelection;
}

/** Keep the three maintained sandbox roles pinned even when legacy registry state is absent. */
export function resolvePinnedBrainProfileForSandbox(
  sandboxName: string,
  recorded: SandboxInferenceSelection | null,
): SandboxInferenceSelection | null {
  const role = sandboxName.trim().toLowerCase();
  if (!BRAIN_PROFILE_NAMES.includes(role as BrainProfileName)) return recorded;
  const required = resolveBrainProfile(role);
  if (recorded && (recorded.provider !== required.provider || recorded.model !== required.model)) {
    throw new Error(
      `Sandbox '${sandboxName}' is pinned to ${required.provider}/${required.model}; ` +
        `${recorded.provider}/${recorded.model} is not an allowed role route`,
    );
  }
  return required;
}
