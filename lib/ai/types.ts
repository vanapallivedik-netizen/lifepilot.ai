export type Role = 'user' | 'assistant' | 'system';

export interface ChatMessage {
  role: Role;
  content: string;
}

export interface AIResponse {
  content: string;
  usage?: {
    promptTokens?: number;
    completionTokens?: number;
    totalTokens?: number;
  };
}

export interface AIProvider {
  name: string;
  chat(messages: ChatMessage[], options?: ChatOptions): Promise<AIResponse>;
}

export interface ChatOptions {
  model?: string;
  temperature?: number;
  maxTokens?: number;
  systemPrompt?: string;
}

export const SYSTEM_PROMPT = `You are LifePilot AI, a personal productivity assistant integrated into a life-management app.
You help users plan their day, create study schedules, organize homework, prepare for exams, and build workout plans.
You have access to the user's tasks, calendar events, habits, and notes.
Be concise, friendly, and actionable. Use markdown formatting (bold, lists) when helpful.
When the user mentions an upcoming exam, test, or quiz with a specific day, respond with exactly: "I found an upcoming exam. Here's what I can do."
Keep responses focused and under 200 words unless the user asks for detail.`;
