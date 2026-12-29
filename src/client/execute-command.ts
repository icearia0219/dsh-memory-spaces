/** Execute each private operation exactly once through the public DSH 0.4 Remote. */

import type { ClientRemote, SessionId } from '@deepseek-ai/dsh-api-remotes/client'

export function executeCommand(remote: ClientRemote, sessionId: SessionId, line: string) {
  return remote.commands.execute(sessionId, line, [])
}
