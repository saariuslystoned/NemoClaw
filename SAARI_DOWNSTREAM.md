<!--
  SPDX-FileCopyrightText: Copyright (c) 2026 NVIDIA CORPORATION & AFFILIATES. All rights reserved.
  SPDX-License-Identifier: Apache-2.0
-->

# Saariusly Stoned Downstream

This fork preserves the subscription-backed OpenClaw runtime used by the
Saariusly Stoned sandbox fleet while continuing to take upstream NemoClaw and
OpenShell releases. It is maintained independently and is not an NVIDIA support
channel.

## Pinned Release Pair

Use these two immutable tags together:

- `saariuslystoned/NemoClaw` at `v0.0.114-saari.7`
- `saariuslystoned/OpenShell` at `v0.0.106-saari.1`

Do not install this downstream from a moving `main`, `latest`, or feature
branch. A release update is complete only after both repositories have a
reviewed tag and the live sandbox has been verified against that exact pair.

## Maintained Sandbox Roles

| Role | Live sandbox | Provider | Model | OpenClaw thinking |
|------|--------------|----------|-------|-------------------|
| FORGE | `spark02-forge` | `codex-subscription` | `gpt-5.6-sol` | `high` |
| RANGER | `spark02-ranger` | `codex-subscription` | `gpt-5.6-terra` | `high` |
| SPARK | `spark02-assistant` | `grok-subscription` | `grok-4.6` | sandbox default |

These are sandbox-local routes. The `nemoclaw` OpenShell gateway must have no
gateway-wide inference selection. NemoClaw stores each sandbox-local provider
and model in the host registry and rebuild journal, validates the provider
before backup or deletion, and restores the exact sandbox route without reading
or writing a gateway default. A conflicting role selection fails before rebuild
mutation.

Use the reviewed profile during a rebuild:

```bash
nemoclaw spark02-forge rebuild --brain forge --yes
nemoclaw spark02-ranger rebuild --brain ranger --yes
nemoclaw spark02-assistant rebuild --brain spark --yes
```

Rebuild one sandbox at a time. Take a named snapshot first, then verify the
registry route, runtime model, OpenClaw chat, and required messaging surface
before moving to the next sandbox.

## Adding An Agent Or Model

Treat permissions as a property of the sandbox, not the model:

1. Define the new agent's job and the minimum permissions it needs.
2. Check whether an existing sandbox already has a reviewed permission set that
   is sufficient for that complete job.
3. If it does, use that sandbox and assign one sandbox-local provider/model
   route. Do not create a gateway-wide fallback.
4. If no existing sandbox is sufficient, create a new sandbox with reviewed
   custom permissions that allow the agent to do its job, then attach its
   provider and model to that sandbox only.

Do not broaden an existing sandbox merely to fit a new agent when its current
permissions are insufficient. Create the new least-privilege sandbox instead.

## Upstream Update Contract

For each new upstream release:

1. Fetch the immutable upstream NemoClaw and OpenShell release tags.
2. Create one isolated downstream worktree per repository from those tags.
3. Port the downstream subscription-provider and sandbox-route commits.
4. Reconcile the new upstream lifecycle semantics instead of bypassing them.
5. Run repository checks, focused route/rebuild tests, and the supported build.
6. Publish new `-saari.N` tags for both repositories and record their exact
   commits in the release notes.
7. Install only the paired tags, then migrate and verify one live sandbox at a
   time with rollback snapshots available.

Upstream remains the source for general NemoClaw and OpenShell behavior. This
downstream owns the subscription routing, named role pins, compatibility port,
and proof needed to keep those additions working across upstream upgrades.
