import { NextRequest, NextResponse } from 'next/server';
import { getProvider, hasProviderConfig } from '@/lib/ai/provider';
import { SYSTEM_PROMPT, type ChatMessage } from '@/lib/ai/types';

export const runtime = 'nodejs';
export const maxDuration = 30;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { messages, context } = body as {
      messages: ChatMessage[];
      context?: { tasks?: number; events?: number; habits?: number; notes?: number };
    };

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json({ error: 'Messages array is required' }, { status: 400 });
    }

    if (!hasProviderConfig()) {
      return NextResponse.json(
        { error: 'AI provider not configured. Set AI_PROVIDER and the corresponding API key in your environment variables.' },
        { status: 503 },
      );
    }

    let systemPrompt = SYSTEM_PROMPT;
    if (context) {
      const contextLines: string[] = ['\n\nCurrent user context:'];
      if (context.tasks !== undefined) contextLines.push(`- ${context.tasks} tasks in their task board`);
      if (context.events !== undefined) contextLines.push(`- ${context.events} calendar events scheduled`);
      if (context.habits !== undefined) contextLines.push(`- ${context.habits} habits being tracked`);
      if (context.notes !== undefined) contextLines.push(`- ${context.notes} notes saved`);
      systemPrompt += contextLines.join('\n');
    }

    const provider = getProvider();
    const response = await provider.chat(messages, {
      systemPrompt,
      temperature: 0.7,
      maxTokens: 500,
    });

    return NextResponse.json({
      content: response.content,
      usage: response.usage,
      provider: provider.name,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error occurred';
    console.error('[AI Chat API]', message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
