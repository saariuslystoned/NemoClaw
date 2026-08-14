// SPDX-FileCopyrightText: Copyright (c) 2026 NVIDIA CORPORATION & AFFILIATES. All rights reserved.
// SPDX-License-Identifier: Apache-2.0

import type { SandboxInferenceSelection } from "../../../inference/sandbox-selection";
import type { RebuildBail, RebuildLog } from "../rebuild-credential-preflight";
import { printRebuildPreflightFailure } from "../rebuild-preflight-error";
import { captureRebuildOpenShellCommand } from "../rebuild-provider-preflight";

type CaptureResult = {
  status: number | null;
  output?: string;
  stdout?: string;
  stderr?: string;
};

export interface SandboxInferencePreflightDeps {
  capture(args: string[], options: { ignoreError: true; includeStderr: true }): CaptureResult;
}

function combinedOutput(result: CaptureResult): string {
  return [result.output, result.stdout, result.stderr].filter(Boolean).join("\n");
}

/**
 * Prove the selected OpenShell binary supports sandbox-local inference and the
 * target gateway already owns the required provider. This probe is read-only
 * and must complete before backup or deletion.
 */
export function preflightSandboxInferenceSelection(
  selection: SandboxInferenceSelection | null,
  log: RebuildLog,
  bail: RebuildBail,
  deps: SandboxInferencePreflightDeps = { capture: captureRebuildOpenShellCommand },
): boolean {
  if (!selection) return true;
  let help: CaptureResult;
  try {
    help = deps.capture(["sandbox", "create", "--help"], {
      ignoreError: true,
      includeStderr: true,
    });
  } catch {
    help = { status: 1 };
  }
  const helpOutput = combinedOutput(help);
  if (
    help.status !== 0 ||
    !helpOutput.includes("--inference-provider") ||
    !helpOutput.includes("--inference-model")
  ) {
    printRebuildPreflightFailure(
      "the selected OpenShell runtime does not support sandbox-local inference selection.",
      "Use the reviewed OpenShell fork build before retrying this rebuild.",
      "OpenShell sandbox-local inference flags are unavailable",
      bail,
    );
    return false;
  }

  let provider: CaptureResult;
  try {
    provider = deps.capture(["provider", "get", selection.provider], {
      ignoreError: true,
      includeStderr: true,
    });
  } catch {
    provider = { status: 1 };
  }
  if (provider.status !== 0) {
    printRebuildPreflightFailure(
      `required OpenShell provider '${selection.provider}' is not registered on the target gateway.`,
      "Register and validate the provider before retrying; the sandbox remains untouched.",
      "Sandbox-local inference provider is unavailable",
      bail,
    );
    return false;
  }
  log(
    `Validated sandbox-local inference target '${selection.provider}/${selection.model}' before backup`,
  );
  return true;
}
