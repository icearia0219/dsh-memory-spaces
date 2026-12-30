# Changelog

All notable changes to this project are documented here. The format follows Keep a Changelog and the project uses Semantic Versioning.

## [0.2.1] - 2026-12-30

### Fixed

- Recheck shared memories when you return to a draft or click **刷新**. When a selected version is replaced, expires or loses access, the preview clears the stale selection and keeps the others. In `confirm` mode a replacement needs a fresh check.
- Keep the original ten-minute deadline on refresh. A delayed refresh cannot restore a consumed selection or overwrite another tab’s choices.
- Report how many selected memories the host skipped at send time, including those outside the context budget. The notice contains no memory text. It does not confirm model delivery.

Thanks to [@joinwell52-AI](https://github.com/deepseek-ai/deepseek-harness/discussions/4625#discussioncomment-20906343) for suggesting the interrupted Orion draft scenario. See [#1](https://github.com/icearia0219/dsh-memory-spaces/issues/1).

### Upgrade notes

For DSH `0.4.0-rc.1`, stop the host, back up your profile and database, install `dsh-memory-spaces@0.2.1` in the same profile, then restart and reload any open tabs. Review pending selections again. No database migration is required. The SQLite schema stays at version 4. For DSH `0.1.5-rc.3` or `0.1.7-rc.2`, keep plugin `0.1.1`.

## [0.2.0] - 2026-12-29

### Changed

- Target DeepSeek Harness `0.4.0-rc.1` and its published Web UI, command, Session and message APIs. Use Node.js `^24.22.3` or `>=26.13.1`.
- Distinguish recalled context from direct human messages when reading a conversation. Keep memory injection out of the source material for future memories.
- Test the packaged plugin against a fresh Web profile on this exact DSH release.

### Upgrade notes

This release changes host compatibility. If you run DSH `0.1.5-rc.3` or `0.1.7-rc.2`, keep `dsh-memory-spaces@0.1.1`. Before upgrading, stop DSH and back up your profile and memory database. The plugin keeps SQLite schema version 4. Verify your existing spaces and sharing settings after restarting.

## [0.1.1] - 2026-09-26

### Fixed

- Restored Web-client startup on current DSH releases by supporting both the legacy `conversationEvents` service and the current `uiConversation.events` registry.
- Adapted command execution and Session event reads to both legacy and current DSH APIs without replaying requests after dispatch.
- Removed dependencies on DSH UI primitives that were renamed or removed in current releases.
- Updated the real-mount verifier and CI readiness probe for authenticated DSH Web URLs while redacting bearer query tokens from retained evidence.

### Changed

- Replaced the stale rc.6/rc.7 stock-DSH gate with reproducible fresh-install coverage for `0.1.5-rc.3` and `0.1.7-rc.2`.
- Switched the release workflow from the retired bootstrap secret to npm Trusted Publishing through GitHub OIDC.

### Migration warning

This release does not change the SQLite schema or migrate stored memory. Stop DSH, back up the Profile database, install `dsh-memory-spaces@0.1.1`, and restart the Web Profile.

## [0.1.0] - 2026-08-25

### Added

- Independent stock-DSH Host and Web client plugin with owner-governed source and consumer relationships.
- Automatic, confirmation, and paused answer-time memory use.
- Provenance, version chains, lifecycle states, usage auditing, optional history summarization, and selected-message snapshots.
- Profile-local schema version 4 SQLite storage, active-only FTS5 recall, v3 backup and migration, and an FTS integrity command.
- Contract, migration, security, browser-component, packaging, stock DSH mount, benchmark, and cross-platform CI coverage.
- Reproducible 1,000, 10,000, and 100,000-memory benchmarks plus an FTS doctor command.
- GitHub Actions matrices for Node 22/24 on Ubuntu, Windows, and macOS, stock DSH rc.6/rc.7 mount tests, and OIDC npm publication with provenance.

### Changed

- Added a narrow client transport adapter for the published rc.6 and rc.7 `commands/execute` signatures.
- Applied the governance memory limit globally across visible spaces instead of once per space.
- Aligned browser and Host source/consumer batch operations at 1,000 Sessions.
- Added stable browser-test semantics, alert roles, and Session-keyed governance dialogs.
- Added a progressive-enhancement sidebar Session selector for DSH builds that publish Workspace-row leading and overlay slots.
- Applied governance mutation responses directly, added explicit creation feedback, bounded long dialog content with a scrollport, and hid successful private command rows while retaining working and error states.
- Made the CI workflow reusable as a release gate, added tag/package/changelog validation, required a trusted-publishing-capable npm CLI, and created GitHub Release notes from the matching changelog section after npm publication.

### Security

- Governance and durable writes require a current direct human event and are not exposed as model tools.
- Snapshot access and append tokens are independent, hashed at rest, expiring, revocable, and use-limited atomically.
- Snapshot creation accepts only explicitly selected conversation messages.
- Stored memory remains labeled as untrusted background; the project makes no prompt-injection-prevention or secure-erasure claim.

### Migration warning

Schema 3 databases are backed up and migrated transactionally. Version 4 defaults to a profile-local `memory-spaces-v4.sqlite`; it does not silently reuse a legacy global database. Follow [Backup and recovery](docs/BACKUP_AND_RECOVERY.md) before manually moving old data.
