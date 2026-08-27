// SPDX-FileCopyrightText: Copyright (c) 2026 NVIDIA CORPORATION & AFFILIATES. All rights reserved.
// SPDX-License-Identifier: Apache-2.0

const PROVIDER_NAME_PATTERN = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;
const MODEL_ID_PATTERN = /^[A-Za-z0-9._:/-]+$/;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * OpenShell create-time inference route selected for one sandbox.
 *
 * This is separate from NemoClaw's gateway-wide inference route. OpenShell
 * attaches the named provider to the sandbox and makes this provider/model the
 * route visible inside that sandbox.
 */
export interface SandboxInferenceSelection {
  readonly provider: string;
  readonly model: string;
}

export interface SandboxInferenceOpenClawProfile {
  readonly preferredInferenceApi: "openai-completions" | "openai-responses" | null;
  readonly reasoning: boolean | undefined;
}

/**
 * OpenClaw protocol/capability metadata for the subscription providers shipped
 * by the Saari OpenShell fork. Keep this mapping beside the sandbox-local route
 * contract so rebuild, status, and post-restore config cannot disagree.
 */
export function sandboxInferenceOpenClawProfile(
  selection: SandboxInferenceSelection,
): SandboxInferenceOpenClawProfile {
  if (selection.provider === "codex-subscription") {
    return { preferredInferenceApi: "openai-responses", reasoning: true };
  }
  if (selection.provider === "grok-subscription") {
    return { preferredInferenceApi: "openai-completions", reasoning: true };
  }
  return { preferredInferenceApi: null, reasoning: undefined };
}

export class SandboxInferenceSelectionError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "SandboxInferenceSelectionError";
  }
}

/**
 * Normalize a persisted or requested sandbox-local inference selection.
 *
 * Missing state is a valid legacy value. Present state is atomic: a partial or
 * unsafe provider/model pair is rejected so rebuild cannot silently fall back
 * to the gateway-wide route.
 */
export function normalizeSandboxInferenceSelection(
  value: unknown,
  label = "sandbox-local inference selection",
): SandboxInferenceSelection | null {
  if (value === undefined || value === null) return null;
  if (!isRecord(value)) {
    throw new SandboxInferenceSelectionError(`${label} must contain a provider and model`);
  }
  const provider = typeof value.provider === "string" ? value.provider.trim() : "";
  const model = typeof value.model === "string" ? value.model.trim() : "";
  if (!provider || !model) {
    throw new SandboxInferenceSelectionError(`${label} must contain a provider and model`);
  }
  if (!PROVIDER_NAME_PATTERN.test(provider)) {
    throw new SandboxInferenceSelectionError(
      `${label} has an invalid OpenShell provider name '${provider}'`,
    );
  }
  if (!MODEL_ID_PATTERN.test(model)) {
    throw new SandboxInferenceSelectionError(`${label} has an unsafe model id '${model}'`);
  }
  return { provider, model };
}

/** Materialize the OpenShell sandbox-create flags for a validated selection. */
export function sandboxInferenceCreateArgs(
  selection: SandboxInferenceSelection | null | undefined,
): string[] {
  if (!selection) return [];
  return ["--inference-provider", selection.provider, "--inference-model", selection.model];
}
