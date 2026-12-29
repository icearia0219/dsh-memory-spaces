/** Read committed Session projections and command events. */

import type { Message } from '@deepseek-ai/dsh-llm'
import { isSurfaceEvent, type Session, type SessionEvent, type SessionSeq } from '@deepseek-ai/dsh-session'

interface CompatibleSessionEvents {
  readonly events?: readonly SessionEvent[]
  snapshotEvents?: () => readonly SessionEvent[]
}

/**
 * Read the projected message, excluding system prompts, developer updates and
 * synthetic inputs from any producer. A landed compaction summary is eligible
 * only when it actually replaces earlier messages.
 */
export function readConversationMessage(session: Session, seq: SessionSeq): {
  role: 'user' | 'assistant' | 'tool' | 'summary'
  message: Message
} | undefined {
  const event = session.eventAt(seq)
  if (event === undefined || !isSurfaceEvent(event)) {
    throw new Error(`memory-spaces: surface node ${seq} does not resolve to a surface event`)
  }
  const message = session.deriveEventMessage(event)
  if (message === null) return
  if (message.role === 'assistant' || message.role === 'tool') return { role: message.role, message }
  if (message.role !== 'user') return
  // Producer kinds are open to extension by optional DSH packages.
  const producer: string = message.source.kind
  if (producer === 'user') return { role: 'user', message }
  if (producer === 'compact-checkpoint' && event.surfaceOp !== 'append') return { role: 'summary', message }
}

/**
 * Read a stable snapshot of the complete durable event log.
 * @param session - DSH Session from a supported release.
 * @returns current immutable events, or an empty snapshot when the release exposes neither supported API.
 */
export function snapshotSessionEvents(session: Session): readonly SessionEvent[] {
  const compatible = session as unknown as CompatibleSessionEvents
  return typeof compatible.snapshotEvents === 'function'
    ? compatible.snapshotEvents()
    : compatible.events ?? []
}
