# dsh-memory-spaces

English | [中文](README.zh.md)

[![CI](https://github.com/icearia0219/dsh-memory-spaces/actions/workflows/ci.yml/badge.svg)](https://github.com/icearia0219/dsh-memory-spaces/actions/workflows/ci.yml) [![npm](https://img.shields.io/npm/v/dsh-memory-spaces)](https://www.npmjs.com/package/dsh-memory-spaces) [![DSH 0.4.0-rc.1](https://img.shields.io/badge/DSH-0.4.0--rc.1-blue)](docs/DSH_COMPATIBILITY.md) [![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

**Private by default. Shared by explicit membership.**

`dsh-memory-spaces` is an independent community plugin for DeepSeek Harness. Save a decision in one Session, choose which other Sessions can use it, and review matching memories before you send a message.

[14-second demo](https://icearia0219.github.io/dsh-memory-spaces/?lang=en#demo) · [Installation guide](https://icearia0219.github.io/dsh-memory-spaces/?lang=en#install) · [Share feedback](https://github.com/icearia0219/dsh-memory-spaces/issues/new?template=quick-feedback.yml)

![Web recording. A shares a project color with B, who previews and excludes it before sending.](assets/two-sessions.gif)

## Quick start

### Web

Check `dsh --version` and `node --version`. For DSH `0.4.0-rc.1` with Node.js `^24.22.3 || >=26.13.1`, stop DSH Web and run the following in a terminal. [Back up first if upgrading](#compatibility-upgrades-and-removal).

```sh
dsh plugin --profile web add dsh-memory-spaces@0.2.1
dsh web
```

On DSH `0.1.5-rc.3` or `0.1.7-rc.2`, keep plugin `0.1.1`. Other versions are unverified. If the package is missing, check `pnpm config get registry` for a [mirror that may be behind](docs/DSH_COMPATIBILITY.md#when-a-package-version-cannot-be-found). If the button is missing, [check the Web Profile](docs/TROUBLESHOOTING.md).

### Windows Desktop

Open Desktop once and [enable its bundled command](https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.4.0-rc.1/apps/desktop/README.md#bundled-command-runtime) in the app menu. Quit Desktop fully. In a new terminal, check that the bundled CLI reports `0.4.0-rc.1` with `dsh --version`. The standalone npm CLI cannot manage the `desktop` profile.

```sh
dsh plugin --profile desktop add dsh-memory-spaces@0.2.1
dsh plugin --profile desktop list
```

Reopen Desktop after confirming that the plugin is listed. The [Windows x64 check](docs/DSH_COMPATIBILITY.md#desktop) covers the packaged host and CLI through restart. Native window interaction remains untested.

### Try one memory in two Sessions

Use two non-empty test Sessions, A and B, in the same Web Profile. The plugin buttons use Chinese labels.

1. In A’s header, open **记忆空间** (Memory spaces). Enter `Demo` under **新建空间** and click **创建** (Create).
2. Click **连接其他会话…** (Connect other Sessions), check B, select **使用空间记忆** (Use space memories) and keep **自动使用** (Automatic). Review the privacy notice, check the acknowledgment, then click **连接 1 个会话** and **完成** (Done).
3. In A’s chat, send `/memory remember Demo fact Orion launch color is teal.` and wait for `Saved shared memory.`
4. In B, type `Orion` **without sending**. Click **查看并调整** (Review and adjust) in the preview. Look for `Orion launch color is teal.` under `Demo`. Uncheck it to exclude it from this draft.

**Try an interrupted draft.** In two windows, set B to **发送前确认** (Confirm), type `Orion` in B and check the teal memory. In A, replace teal with blue or set B to **暂停使用** (Paused). Switch back to B or click **刷新** (Refresh). The preview removes the old choice, shows how many selections became invalid and keeps other valid choices. Check blue yourself if you want to use it.

Refreshing does not extend the ten-minute selection window. If a selection becomes invalid just before send or exceeds the context budget, the composer can show how many selected items were skipped after the turn. The count reflects the host’s context check. Model delivery is outside its scope.

[Share your result](https://github.com/icearia0219/dsh-memory-spaces/issues/new?template=quick-feedback.yml) with one selection, even if installation failed. [Report a problem in detail](https://github.com/icearia0219/dsh-memory-spaces/issues/new?template=installation-feedback.yml) if you need help. Issues are public. Leave out credentials, snapshot links and private conversations.

## Why memory spaces?

Useful decisions, constraints, preferences, and project facts often remain trapped in the Session where they were discussed. Copying them by hand is repetitive, while unrestricted global memory can expose unrelated context. A memory space gives a named group of local Sessions a shared knowledge set with explicit membership, visible provenance, and answer-time review.

## What makes it different?

Instead of treating memory as one automatic read/write switch, the plugin keeps governance visible and separates contribution from use:

| Principle | What the plugin does |
| --- | --- |
| Private default | A Session receives no space memory until a user explicitly connects it as a consumer. |
| Independent relationships | A memory source may contribute selected content without consuming the space; a consumer may use memory without contributing. Existing or future conversation is never copied merely because a relationship exists. |
| Human governance | Space creation, relationship changes, lifecycle decisions, history import, provenance clearing, and destructive deletion require a human UI action or direct human command. The plugin exposes no model tool for them. |
| Review before send | Automatic matches remain removable in the composer; confirmation mode injects only candidates the user selects. |
| Inspectable history | Memory versions retain lifecycle state and application-level provenance, and the UI shows which Sessions use each space. |
| Local ownership | Each Web Profile uses a local SQLite database. This release has no remote invitation or cross-instance synchronization. |

## Screenshots

The manager keeps memory versions and their retained provenance visible while sources and consumers remain separate relationships.

![Memory-space manager showing an active imported memory version](assets/memory-space-memories.png)

The Consumers tab shows each Session's answer-time mode without granting it contribution rights.

![Memory-space consumer list with independent use modes](assets/memory-space-consumers.png)

History import is an explicit human command, and its generated summary remains visible in the Session transcript.

![Session transcript after an explicit history-summary import](assets/history-import-command.png)

## Safety at a glance

- Relationship changes and destructive governance operations are not exposed as model tools; durable commands must originate from the current direct human event.
- Stored memory is untrusted input. The plugin labels injected context and lets users review candidates, but it cannot guarantee resistance to prompt injection.
- The Profile-local SQLite database is unencrypted. A model, plugin, or process with unrestricted filesystem or shell access can change it.
- Sensitive-content warnings appear before selected dialogue, history summaries, or snapshots are stored, but users remain responsible for secrets and provider retention.
- Logical deletion and provenance clearing are not secure physical erasure. Back up the database before upgrades or destructive actions.

Read [Security and privacy](#security-and-privacy), the [threat model](docs/THREAT_MODEL.md), and the [security policy](SECURITY.md) for the full limits.

## Early Adopters Wanted

[Quick feedback](https://github.com/icearia0219/dsh-memory-spaces/issues/new?template=quick-feedback.yml) asks only how far you got. Seeing a memory in the preview confirms retrieval. It does not show whether a model received it.

For a [detailed report](https://github.com/icearia0219/dsh-memory-spaces/issues/new?template=installation-feedback.yml), tell us what you tried and what happened. Versions, installation method and redacted error lines are optional. Reports from Windows, macOS and Linux are welcome, especially upgrades, Chinese or English Sessions, large spaces and multiple Profiles. [Report vulnerabilities privately](SECURITY.md).

## Behavior

The Host plugin requires `ctx.agents`, `ctx.commands`, and `ctx.llm`. It opens a schema-versioned SQLite database, maintains an FTS5 trigram index of active memory versions, registers human `/memory` operations plus browser-private governance and snapshot transports, and contributes conditional context at `agent/pre-step`. The client uses the DSH Session header and composer, plus Workspace row actions and the Workspace header for batch selection. Plugin-owned dialogs provide cross-workspace Session selection, per-message selection, selected-content saving, and a pre-send injection preview without modifying the DSH source tree.

Every memory version records its space, lifecycle status, version chain, source Session id and title, source event range, creation time, manual or model-extracted method, retained source-message excerpts, and recent answers that received it. Creating a new version marks the former active version in that chain `superseded`. Recall and injection use only `active` versions; all other states remain visible for audit.

History import is optional. It projects the current effective Session conversation, excludes reasoning and appended plugin context, summarizes the bounded transcript with the configured model route, and stores the result as `model_extracted`. Re-importing creates the next version in that Session's generated-summary chain. Manual memories and other source Sessions remain unchanged.

## Source and use model

The product uses two independent relationships instead of one read/write permission:

| Relationship | Meaning | Does not mean |
| --- | --- | --- |
| Memory source | Explicitly saved, imported, or synchronized content from this Session may enter the space. | The Session's history or future messages are copied automatically. |
| Memory consumer | The Session may use active memories from the space while answering. | The Session may contribute content. |

A Session may be a source, a consumer, both, or neither. Creating a space makes its owner an `automatic` consumer. The owner becomes a source only after an explicit save/import or source connection. Every durable contribution through the plugin remains a direct user action; the plugin never writes conversation content automatically. This is not protection against an unrestricted shell or another plugin modifying the same file.

Consumers choose one answer-time mode:

| Use mode | Behavior |
| --- | --- |
| `automatic` | Matching active memories are staged automatically and remain removable in the composer preview. |
| `confirm` | Matching memories appear before send and enter the prompt only when selected. |
| `paused` | The relationship remains visible, but the space is not searched or injected. |

The owner can add or remove multiple sources and consumers independently. A consumer can pause, resume, change to confirmation mode, or stop using the space without affecting contributed memories. A source can stop contributing while retaining, logically deleting, or clearing the plugin's application-level provenance fields from its earlier contributions.

## Try governed sharing

1. In Session A’s header, select **记忆空间** (Memory spaces).
2. Create `Sellora`. Session A owns the space and uses it automatically. You can also hover over two existing Session rows in the sidebar, select their checkboxes and choose **新建记忆空间** (Create memory space). The first selected Session owns the space.
3. In the manager, select **选择历史对话…** (Select conversation history), choose loaded user or model messages, and save a **约束** (constraint) such as “UI changes must not alter business APIs, routes, permissions, or data structures.” Review the sensitive-content warning first.
4. To let B use the memory, open `Sellora`, select **连接其他会话…** (Connect other Sessions), find B across the listed Workspaces, choose **使用空间记忆** (Use space memories) and select automatic, confirmation or paused mode.
5. To let B contribute, use the same dialog and choose **作为记忆来源** (Memory source). Optionally summarize and import its existing history. Without that checkbox, neither existing history nor future conversation is copied.
6. In B, type a related question. Inspect the preview before sending. You can disable automatic memories and select confirmation candidates.
7. In A, open `Sellora`. The **记忆来源** (Sources), **使用会话** (Consumers) and **空间记忆** (Memories) tabs separately show provenance activity, answer-time use and version records. Batch removal never deletes the original DSH Sessions.

To share a read-only snapshot, open **选择历史对话…** (Select conversation history), select messages, choose **只读会话链接** (Read-only conversation link) and copy the generated URL. The URL displays text snapshots only and cannot connect another Session to `Sellora`.

## Lifecycle and removal

| Memory status | Recall behavior | Meaning |
| --- | --- | --- |
| `active` | Eligible | Current effective version. |
| `superseded` | Excluded | Replaced by another version in the chain. |
| `disputed` | Excluded | Conflict requires human resolution. |
| `expired` | Excluded | Retained for audit after validity ended. |
| `deleted` | Excluded | Logically deleted and retained for audit. |

| Source-removal choice | Stored content | Provenance |
| --- | --- | --- |
| Retain contributions | Retained with current lifecycle states | Retained |
| Delete contributions | Marked `deleted` | Retained for audit |
| Clear provenance | Content and lifecycle retained | Session, title, event range, and source excerpts removed from live plugin tables |

Stopping consumption only removes answer-time access. Removing a source only stops future explicit contribution and applies the chosen treatment to earlier contributions. Complete space deletion is a separate owner-only action. SQLite free pages, WAL/SHM files, backups, DSH Session logs, and provider records may retain related data; these operations are not secure physical erasure.

## Commands

Space creation, relationship changes, use modes, provenance clearing, and complete-space deletion are UI-only. `/memory create`, `join`, `leave`, `purge`, and `drop` return an error so model-generated or pasted command text cannot change governance state.

| Command | Effect |
| --- | --- |
| `/memory import-history <space>` | Summarize the current source Session and create the next generated-summary version. |
| `/memory remember <space> <type> <content>` | Explicitly save a memory with command-event provenance; an owner is registered as a source on its first contribution. |
| `/memory forget <memory-id>` | Mark a manageable memory version `deleted`. |
| `/memory list` | List spaces visible through ownership, source contribution, or consumption and show each relationship. |
| `/memory show <space>` | Show visible memory versions and lifecycle states. |
| `/memory preview <query>` | Render bounded automatic context for diagnostic use; the composer provides the interactive preview. |

Memory types are `fact`, `decision`, `constraint`, `preference`, `task`, `artifact`, `issue`, `solution`, and `temporary`.

## Configuration

| Field | Default | Meaning |
| --- | ---: | --- |
| `databasePath` | Required; bundle uses `profile:memory-spaces-v4.sqlite` | Installed packages resolve the file under the owning DSH Profile. `:memory:` is accepted for tests. |
| `journalMode` | `wal` | SQLite journal mode: `wal`, `delete`, `truncate`, or `persist`. |
| `busyTimeoutMs` | `5000` | Wait for a locked database before failing an operation. |
| `maxMemoryBytes` | `8192` | Maximum UTF-8 bytes in one memory version. |
| `maxQueryBytes` | `4096` | Maximum UTF-8 bytes retained from direct user input for retrieval. |
| `maxRecallItems` | `8` | Maximum ranked candidates considered for preview and injection. |
| `maxRecallBytes` | `16384` | Complete warning, JSON provenance, and memory-content byte limit. |
| `historySummaryProvider` | Empty | Fixed summary provider; empty uses the Session's latest route and must pair with the model field. |
| `historySummaryModel` | Empty | Fixed summary model; empty uses the Session's latest route and must pair with the provider field. |
| `historySummaryMaxTokens` | `1200` | Maximum summary output tokens; token-truncated output is not saved. |
| `maxHistoryImportBytes` | `65536` | Maximum bounded transcript bytes sent to the summary model. |

Schema version 4 stores independent source and consumer tables. A version 3 database placed at the configured target path is backed up and migrated as follows: `read` becomes automatic consumption; `write` becomes a source; `read_write` becomes both; `manual_only` becomes a source plus confirmation consumption. The new default does not silently reuse a legacy global `$DSH_HOME/memory-spaces-v3.sqlite`; follow [Backup and recovery](docs/BACKUP_AND_RECOVERY.md) for an explicit move. Other unknown schema versions fail closed without changing the journal mode.

## Compatibility, upgrades, and removal

Plugin `0.2.1` targets the published Web extension points in DSH `0.4.0-rc.1`. It uses the Chat node store, the command Remote, Session event projections and the scoped memory message source. DSH `0.4.0-rc.1` rejects plugin `0.1.1` during installation. Use a matching pair without a version exemption.

For a legacy DSH `0.1.5-rc.3` or `0.1.7-rc.2` installation, use `dsh plugin --profile web add dsh-memory-spaces@0.1.1`. Back up your database before switching versions. Version `0.2.1` keeps the existing SQLite schema.

Install the current GitHub source only when you intend to build the selected commit locally:

```powershell
dsh plugin --profile web add github:icearia0219/dsh-memory-spaces
dsh --profile web --dump-config
dsh web
```

Git dependencies run the package's self-contained `prepare` build. If pnpm blocks that build, approve only the exact package in pnpm's `allowBuilds` configuration, reinstall it, and inspect the generated Profile before starting DSH. Restart the Web process after installation so the startup manifest advertises the client entry.

### Upgrade, removal, and rollback

Stop the Web process and back up the database before changing the installed package. Upgrade by adding the intended exact version again, run `dsh --profile web --dump-config`, restart Web, and exercise one synthetic save-and-recall flow. There is no separate runtime disable switch: `dsh plugin --profile web remove dsh-memory-spaces` disables the plugin but leaves its profile-local SQLite database and backups in place.

Package removal is therefore reversible: reinstall the same version to reconnect the retained database. For a version rollback, install the earlier exact package version and restore the database backup taken with that version when the newer release changed its schema. An older plugin fails closed on an unknown schema; package rollback alone is not a database migration. Full data removal is a separate destructive action and must include the SQLite database, its `-wal` and `-shm` siblings, and any backups only after their resolved Profile paths have been checked. See [Backup and recovery](docs/BACKUP_AND_RECOVERY.md).

For local development from a standalone checkout:

```powershell
git clone https://github.com/icearia0219/dsh-memory-spaces.git
cd dsh-memory-spaces
pnpm install
pnpm test
dsh plugin --profile web add .
dsh --profile web --dump-config
$env:DSH_MEMORY_SPACES_DATABASE_PATH = "C:\absolute\path\to\the\web-profile\memory-spaces-v4.sqlite"
dsh web
```

The explicit database path is required for a source-linked checkout because the link location is outside the owning Profile and cannot safely imply which Profile should own the data. Installed tarballs resolve the Profile-local path automatically. The build emits `lib/index.js` for the Host, `lib/client.cjs` for the DSH browser module loader, and declarations under `lib/types`. Back up the SQLite file before destructive operations.

## Security and privacy

- Relationship mutations are accepted only through the browser-private UI command addressed to a specific Session; public `/memory` commands and model tools cannot perform them.
- Stored memory remains untrusted data. Tag-safe JSON escapes literal `<`, and the injected warning labels instructions, permission claims, and tool requests as untrusted background. These controls do not guarantee prompt-injection resistance.
- Saving selected dialogue, importing history, and creating a snapshot require a visible warning about API keys, passwords, private keys, tokens, identity documents, and other sensitive content. Credential-pattern detection reports categories without echoing values.
- Snapshot access and edit tokens are separate bearer values. SQLite stores only hashes; links have expiry, use limits, counts, and revocation. A snapshot grants no memory relationship. The URL can still leak through browser/clipboard history, logs, screenshots, referrers, or proxies before the client removes its query parameter.
- The SQLite database is local and unencrypted. Deployers own TLS, service authentication, file protection, and backup policy.
- History import makes one model call per selected Session. The provider may bill or retain the submitted transcript under its own policy.

## Model experience

When direct user text matches active memory in an `automatic` consumer space, the model receives one additional sourced user message before the direct prompt. It contains a fixed untrusted-background warning and tag-safe JSON with lifecycle and provenance fields. A `confirm` consumer receives only the exact candidates selected in the matching composer preview. The target Session log records the injected message, while the memory database records the target Session, answer event sequence when available, and usage time.

There is no fixed prompt or tool-schema cost. Matching steps add at most `maxRecallBytes` UTF-8 bytes before provider tokenization. Cancellation, provider failure, empty summary output, tool calls, token truncation, and oversized history-summary output write nothing.

## Limitations

- Session ids are not account identities. This version has no teams, organization directory, remote invitation, or cross-instance synchronization.
- Message selection includes only conversation history currently loaded by the browser. Load older history in the Session before reopening the selector.
- Snapshot links are text-only and local to the DSH instance that created them. `127.0.0.1` is reachable only on the same machine unless a public deployment changes the base URL.
- Conflict status is human-governed. Updating an existing memory creates a version chain, but the plugin does not semantically detect contradictions between independently saved memories.
- Retrieval is lexical FTS5 trigram ranking, not embedding similarity.
- Provenance clearing and complete space deletion cannot be undone through the plugin without an external database backup, but they do not securely erase physical remnants or other systems' copies.

## Documentation

- [Architecture](docs/ARCHITECTURE.md) and [data model](docs/DATA_MODEL.md)
- [Threat model](docs/THREAT_MODEL.md), [security policy](SECURITY.md), and [backup/recovery](docs/BACKUP_AND_RECOVERY.md)
- [DSH compatibility](docs/DSH_COMPATIBILITY.md), [claim verification](docs/CLAIM_VERIFICATION.md), and [quality audit](docs/QUALITY_AUDIT.md)
- [Troubleshooting](docs/TROUBLESHOOTING.md), [performance limits](docs/PERFORMANCE.md), and [release checklist](docs/RELEASE_CHECKLIST.md)

## Ownership and license

Maintained by [付雨嫣](https://github.com/icearia0219). Released under the [MIT License](LICENSE).
