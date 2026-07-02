import type { ChatMessage } from './types';

export interface ChatContext {
  tasks?: number;
  events?: number;
  habits?: number;
  notes?: number;
}

export interface ChatApiResponse {
  content: string;
  usage?: {
    promptTokens?: number;
    completionTokens?: number;
    totalTokens?: number;
  };
  provider?: string;
}

export async function sendChatMessage(
  messages: ChatMessage[],
  context?: ChatContext,
): Promise<ChatApiResponse> {
  const res = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages, context }),
  });

  if (!res.ok) {
    const data = await res.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(data.error || `Request failed with status ${res.status}`);
  }

  return res.json();
}
