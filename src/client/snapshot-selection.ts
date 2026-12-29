import type { ChatNode, ChatSnapshot } from '@deepseek-ai/dsh-client-ui-chat/client'

interface SelectableConversationMessage { readonly seq: number; readonly time: number; readonly role: 'user' | 'assistant'; readonly text: string }
/** Project only visible and settled dialogue from the current tab, preserving display order. */
export function projectSelectableMessages(chat: ChatSnapshot): SelectableConversationMessage[] {
  const projected: SelectableConversationMessage[] = []
  for (const key of chat.order) {
    const row = chat.nodes.get(key) as ChatNode | undefined
    if (row?.visibility !== 'visible') continue
    const node = row.kind === 'assistant-step' ? row.data.finalNode
      : row.kind === 'user' || row.kind === 'steering' ? row.data : undefined
    if (node === undefined) continue
    if (node.kind === 'user' || node.kind === 'steering') {
      const text = node.content.flatMap(block => block.type === 'text' ? [block.text] : []).join('\n').trim()
      if (text !== '') projected.push({ seq: node.seq, time: node.time, role: 'user', text })
      continue
    }
    if (node.kind !== 'assistant' || node.messageId === undefined) continue
    const text = node.blocks.flatMap(block => block.kind === 'text' ? [block.text] : []).join('\n').trim()
    if (text !== '') projected.push({ seq: node.seq, time: node.time, role: 'assistant', text })
  }
  return projected
}
