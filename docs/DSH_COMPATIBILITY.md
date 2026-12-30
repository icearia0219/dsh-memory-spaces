# DSH compatibility

Use the matching host and plugin versions. Check the host with `dsh --version` before installing. The build of plugin `0.2.1` and the stock DSH Web host require Node.js `^24.22.3 || >=26.13.1`.

| Stock DSH | Plugin | Local verification date |
| --- | --- | --- |
| `0.4.0-rc.1` | `0.2.1` | 2026-12-30 |
| `0.1.7-rc.2` | `0.1.1` | 2026-09-26 |
| `0.1.5-rc.3` | `0.1.1` | 2026-09-26 |

These are exact pairs. The two older rows document historical tests for [v0.1.1](https://github.com/icearia0219/dsh-memory-spaces/releases/tag/v0.1.1). Recheck the host contracts, fresh install and real browser flow before changing the supported versions.

## Desktop

On 2026-12-30, the signed Windows x64 Desktop 0.4.0-rc.1 package was checked in an isolated home using the [packaged host smoke-test approach](https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.4.0-rc.1/apps/desktop/scripts/smoke-runtime.ts). The host used Node 24.22.3 and Electron 44.11.5. Before installation the boot manifest did not contain this plugin. With the host stopped, the bundled CLI installed and listed the published `dsh-memory-spaces@0.2.0`. pnpm reported a peer dependency warning. After restart the host returned HTTP 200, advertised the client entry and created the profile database. This check did not drive the native window.

The 0.2.1 tarball also passed an isolated install with the bundled CLI and two starts of the same signed Windows Desktop host. Both starts served the client entry and loaded the profile database. pnpm issued a peer dependency warning. This checks host startup only.

If you see `profile "desktop" is managed exclusively by the Electron application` during installation, check which `dsh` is on your PATH with `Get-Command dsh -All` in PowerShell. Use the [Desktop command](https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.4.0-rc.1/apps/desktop/README.md#bundled-command-runtime) for Desktop. Installing into Web will not change Desktop.

## When a package version cannot be found

If `npm view dsh-memory-spaces@0.2.1 version` succeeds but DSH reports `ERR_PNPM_NO_MATCHING_VERSION`, check the registry named in the error. npm and pnpm can use different registries. Compare `pnpm config get registry` with `npm config get registry`. A mirror can lag behind [the public registry](https://registry.npmjs.org/dsh-memory-spaces/0.2.1). Wait for it to synchronize or use the matching release from an approved registry. Keep the host and plugin versions paired.

## What changed for DSH 0.4

An unmodified `0.1.1` tarball was rejected and rolled back by DSH `0.4.0-rc.1` during installation. The session surface subpath and client runtime used by the old package are no longer available. For an existing Profile, stop Web and [back up the database](BACKUP_AND_RECOVERY.md) before upgrading. Install the matching package without a version exemption. The SQLite schema is unchanged.

Plugin `0.2.1` reads committed Session projections, identifies recalls using its own message source, and dispatches each command once with the required attachments argument. The client uses the public Chat node store and the `uiConversation.events` registry. The Session header, composer, sidebar row actions and Workspace header provide the controls. Blank Sessions do not expose row actions.

## Verification

A local 0.2.1 tarball passed eight two-window tests on stock Web 0.4.0-rc.1 with Chrome, Node 26.15.1 and a loopback Messages fixture. We compared the visible choices with the request received by the fixture. Replacing teal or pausing B removed the old selection. A separate click on **刷新** caught a replacement without a focus event. June stayed selected when only the color changed. The replacement reached the fixture only after a new check. An unchanged selection reached it as before. Advancing the test clock by eleven minutes cleared the old selection. Sending directly after a replacement, without a window focus event, produced a skipped-count notice. These checks used synthetic data on Windows x64. Mobile clients and real model responses were outside the test.

On 2026-12-30 a fresh npm install of `dsh-memory-spaces@0.2.0` on stock Web 0.4.0-rc.1 (Node 26.15.1, Windows x64) was tested with two synthetic Sessions and a local Messages fixture. The README example appeared in B’s preview. The fixture saw no color when B unchecked it and saw the color in the next matching request with the memory enabled.

The Windows check used Node.js 24.22.3, pnpm 11.22.0, the published `@deepseek-ai/dsh@0.4.0-rc.1` host and headless Chromium. A fresh local tarball was added to an isolated Web Profile. The check ran `dsh --profile web --dump-config`, launched Web, and verified that the boot manifest and client bundle loaded. The browser workflow created a space, saved a constraint, staged a matching draft, checked the positive token estimate, suppressed the memory and deleted the test space.

A separate local test used two synthetic Sessions and a loopback Messages API fixture. Session B started without a relationship. Session A granted B consumer access and saved a unique marker. Suppressing B's preview kept that marker out of the next model request. Accepting the next preview included the marker. After A revoked access, B's next matching draft found zero new memories. Revocation does not remove prior messages from the model history. No live provider account was used.

For a reproducible package check, run `pnpm install --frozen-lockfile`, `pnpm test` and `pnpm package:check`. The [CI real-mount job](../.github/workflows/ci.yml) includes the exact installation commands, synthetic workspace setup, browser workflow, restart, removal and linked-source check. Its placeholder provider settings are only for UI testing. The two-Session provider probe above is separate from CI.

A linked checkout needs an absolute `DSH_MEMORY_SPACES_DATABASE_PATH` under the intended Profile. Tarball installations resolve the owning Profile automatically. Keep authenticated URLs, test databases and local transcripts out of source control.
