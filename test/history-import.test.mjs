import assert from 'node:assert/strict'
import test from 'node:test'
import {
  createAssistantMessage, createDeveloperMessage, createSystemMessage, createToolResultMessage, createUserMessage,
} from '@deepseek-ai/dsh-llm'
import { deriveEventMessage } from '@deepseek-ai/dsh-session'
import { collectConversationShare, collectSessionHistory, importSessionHistory } from '../lib/index.js'

test('a partial, cancelled or tool-producing summary never reaches the memory store', async () => {
  const event = {
    seq: 0, type: 'user/message', surfaceOp: 'append',
    data: createUserMessage({ source: { kind: 'user' }, content: [{ type: 'text', text: 'Keep UI local.' }] }),
  }
  const session = { id: 'source', eventAt: () => event, deriveEventMessage, surface: { nodes: [0] } }
  const config = {
    historySummaryProvider: 'test', historySummaryModel: 'summary', historySummaryMaxTokens: 64,
    maxHistoryImportBytes: 1024, maxMemoryBytes: 1024,
  }
  const agent = { id: 'source', session }
  const stop = { type: 'finish', reason: { kind: 'stop' } }
  const tool = { type: 'tool-call-delta', index: 1, id: 'call-1', name: 'test', argumentsDelta: '{}' }
  for (const [scenario, tail, expected] of [
    ['interrupted', [], /finish/u],
    ['cancelled', [stop], /cancel/u],
    ['truncated', [{ type: 'finish', reason: { kind: 'max-tokens' } }], /token limit/u],
    ['tool-call', [tool, stop], /tool call/u],
  ]) {
    const controller = new AbortController()
    let writes = 0
    const store = { assertContributionAccess() {}, replaceHistorySummary() { writes += 1 } }
    const ctx = { llm: {
      async *stream() {
        yield { type: 'text-delta', index: 0, text: 'incomplete summary' }
        yield* tail
        if (scenario === 'cancelled') controller.abort()
      },
    } }
    await assert.rejects(importSessionHistory(ctx, store, config, agent, 'test', controller.signal), expected, scenario)
    assert.equal(writes, 0, scenario)
  }
})

test('DSH 0.4 projections exclude non-dialogue producers and keep tool results opt-in for sharing', () => {
  const input = (kind, text) => createUserMessage({ source: { kind }, content: [{ type: 'text', text }] })
  const system = createSystemMessage('private system prompt')
  const developer = createDeveloperMessage({
    source: { kind: 'tool-update' }, content: [{ type: 'tool-removal', toolName: 'private-tool' }],
  })
  const tool = createToolResultMessage({
    callId: 'call-1', isError: true, content: [{ type: 'text', text: 'failed lookup' }],
  })
  const events = [
    { type: 'system/message', data: { message: system } },
    { type: 'developer/message', data: { message: developer } },
    { type: 'user/message', data: input('user', 'unprojected input') },
    { type: 'user/message', data: input('model-selection', 'private model notice') },
    { type: 'user/message', data: input('other-plugin', 'private context') },
    { type: 'tool/result', data: { message: tool } },
  ].map((event, seq) => ({ ...event, seq, surfaceOp: 'append' }))
  const projected = new Map([[2, { ...events[2].data, content: [{ type: 'text', text: 'current input' }] }]])
  const session = {
    eventAt: seq => events[seq],
    deriveEventMessage: event => deriveEventMessage(event, projected),
    surface: { nodes: events.map(event => event.seq) },
  }
  const transcript = collectSessionHistory(session, 1024)
  assert.deepEqual(transcript.sourceMessages.map(entry => entry.seq), [2, 5])
  assert.match(transcript.text, /current input/u)
  assert.match(transcript.text, /tool result error\]\nfailed lookup/u)
  assert.doesNotMatch(transcript.text, /private|unprojected/u)

  const share = includeToolResults => collectConversationShare(session, { includeToolResults, maxBytes: 1024 })
  assert.deepEqual(share(false).sourceMessages, [{ seq: 2, role: 'user', excerpt: 'current input' }])
  assert.deepEqual(share(true).sourceMessages.map(entry => entry.role), ['user', 'tool'])
  assert.match(share(true).text, /工具结果 · 错误\]\nfailed lookup/u)
})

test('history keeps landed checkpoint summaries but skips appended checkpoint context', () => {
  const input = text => createUserMessage({
    source: { kind: 'compact-checkpoint' }, content: [{ type: 'text', text }],
  })
  const events = [
    { seq: 0, type: 'user/message', data: input('shadowed'), surfaceOp: 'append' },
    { seq: 1, type: 'user/message', data: input('landed'), surfaceOp: { op: 'replace', startSeq: 0, endSeq: 0 } },
    { seq: 2, type: 'user/message', data: input('unrelated'), surfaceOp: 'append' },
  ]
  const session = { eventAt: seq => events[seq], deriveEventMessage, surface: { nodes: [1, 2] } }
  assert.deepEqual(collectSessionHistory(session, 1024).sourceMessages, [{ seq: 1, role: 'summary', excerpt: 'landed' }])
})

test('history selection excludes recalled context and reasoning while retaining the recent tail', () => {
  const events = [
    {
      seq: 0,
      type: 'user/message',
      data: createUserMessage({
        source: { kind: 'user' },
        content: [{ type: 'text', text: `Initial goal ${'甲'.repeat(1_000)}` }],
      }),
      surfaceOp: 'append',
    },
    {
      seq: 1,
      type: 'user/message',
      data: createUserMessage({
        source: { kind: 'memory-spaces', form: 'recall' },
        content: [{ type: 'text', text: 'RECALLED MEMORY MUST NOT LOOP BACK' }],
      }),
      surfaceOp: 'append',
    },
    {
      seq: 2,
      type: 'assistant/message',
      data: {
        turn: 1,
        step: 1,
        message: createAssistantMessage({
          source: { provider: 'test', model: 'test' },
          content: [
            { type: 'reasoning', text: 'PRIVATE REASONING MUST NOT BE IMPORTED' },
            { type: 'text', text: 'Confirmed tail fact: one Cordis record was found.' },
          ],
        }),
      },
      surfaceOp: 'append',
    },
  ]
  const session = { eventAt: seq => events[seq], deriveEventMessage, surface: { nodes: [0, 1, 2] } }

  const transcript = collectSessionHistory(session, 1_024)

  assert.equal(transcript.sourceSeqStart, 0)
  assert.equal(transcript.sourceSeqEnd, 2)
  assert.equal(transcript.includedEntries, 2)
  assert.equal(transcript.omittedEntries, 0)
  assert.equal(transcript.truncated, true)
  assert.match(transcript.text, /first transcript entry truncated/u)
  assert.match(transcript.text, /Confirmed tail fact/u)
  assert.doesNotMatch(transcript.text, /RECALLED MEMORY/u)
  assert.doesNotMatch(transcript.text, /PRIVATE REASONING/u)
  assert.ok(Buffer.byteLength(transcript.text, 'utf8') <= 1_024)
})
