// SPDX-FileCopyrightText: Copyright (c) 2026 NVIDIA CORPORATION & AFFILIATES. All rights reserved.
// SPDX-License-Identifier: Apache-2.0

import { describe, expect, it, vi } from "vitest";

import { preflightSandboxInferenceSelection } from "./index";

const selection = {
  provider: "grok-subscription",
  model: "grok-4.6",
};

describe("sandbox-local inference rebuild preflight", () => {
  it("requires both create-time flags and the registered provider", () => {
    const capture = vi
      .fn()
      .mockReturnValueOnce({
        status: 0,
        output: "--inference-provider <PROVIDER>\n--inference-model <MODEL>",
      })
      .mockReturnValueOnce({ status: 0, output: "Name: grok-subscription" });
    const log = vi.fn();

    expect(preflightSandboxInferenceSelection(selection, log, vi.fn(), { capture })).toBe(true);
    expect(capture.mock.calls.map(([args]) => args)).toEqual([
      ["sandbox", "create", "--help"],
      ["provider", "get", "grok-subscription"],
    ]);
    expect(log).toHaveBeenCalledWith(expect.stringContaining("before backup"));
  });

  it("fails closed when the runtime flags are absent", () => {
    const bail = vi.fn((message: string): never => {
      throw new Error(message);
    });
    const capture = vi.fn(() => ({ status: 0, output: "Usage: openshell sandbox create" }));

    expect(() => preflightSandboxInferenceSelection(selection, vi.fn(), bail, { capture })).toThrow(
      "OpenShell sandbox-local inference flags are unavailable",
    );
    expect(capture).toHaveBeenCalledOnce();
  });

  it("fails closed when the provider is unavailable", () => {
    const bail = vi.fn((message: string): never => {
      throw new Error(message);
    });
    const capture = vi
      .fn()
      .mockReturnValueOnce({
        status: 0,
        output: "--inference-provider <PROVIDER>\n--inference-model <MODEL>",
      })
      .mockReturnValueOnce({ status: 1, output: "not found" });

    expect(() => preflightSandboxInferenceSelection(selection, vi.fn(), bail, { capture })).toThrow(
      "Sandbox-local inference provider is unavailable",
    );
  });
});
