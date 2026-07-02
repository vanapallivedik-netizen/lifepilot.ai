import type { AIProvider } from './types';
import { OpenAIProvider } from './openai';
import { AnthropicProvider } from './anthropic';
import { GeminiProvider } from './gemini';

export type ProviderName = 'openai' | 'anthropic' | 'gemini';

const PROVIDER_ENV_MAP: Record<ProviderName, string> = {
  openai: 'OPENAI_API_KEY',
  anthropic: 'ANTHROPIC_API_KEY',
  gemini: 'GEMINI_API_KEY',
};

const PROVIDER_MODEL_ENV_MAP: Record<ProviderName, string> = {
  openai: 'OPENAI_MODEL',
  anthropic: 'ANTHROPIC_MODEL',
  gemini: 'GEMINI_MODEL',
};

function normalizeProvider(value: string | undefined): ProviderName {
  const v = (value || '').toLowerCase().trim();
  if (v === 'anthropic' || v === 'claude') return 'anthropic';
  if (v === 'gemini' || v === 'google') return 'gemini';
  return 'openai';
}

export function getProvider(): AIProvider {
  const providerName = normalizeProvider(process.env.AI_PROVIDER);
  const apiKey = process.env[PROVIDER_ENV_MAP[providerName]];
  const model = process.env[PROVIDER_MODEL_ENV_MAP[providerName]];

  if (!apiKey) {
    throw new Error(
      `AI provider is set to "${providerName}" but no API key found. ` +
      `Set ${PROVIDER_ENV_MAP[providerName]} in your environment variables.`
    );
  }

  switch (providerName) {
    case 'anthropic':
      return new AnthropicProvider(apiKey, model);
    case 'gemini':
      return new GeminiProvider(apiKey, model);
    default:
      return new OpenAIProvider(apiKey, model);
  }
}

export function hasProviderConfig(): boolean {
  const providerName = normalizeProvider(process.env.AI_PROVIDER);
  return Boolean(process.env[PROVIDER_ENV_MAP[providerName]]);
}
