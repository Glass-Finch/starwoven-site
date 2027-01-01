/**
 * AI Provider integrations for channeling
 */

import type { AIModel, ModelResponse, TokenUsage } from './types'
import {
  CHANNELING_TIMEOUT_MS,
  SYNTHESIS_TIMEOUT_MS,
  CHANNELING_MAX_TOKENS,
  SYNTHESIS_MAX_TOKENS,
  CHANNELING_TEMPERATURE,
  SYNTHESIS_TEMPERATURE,
  THINKING_ROOM_TOKENS,
} from './constants'
import { ROUTE_ERRORS } from './errors'
export const ANTHROPIC_API_VERSION = '2023-06-01'
const ANTHROPIC_ENDPOINT = 'https://api.anthropic.com/v1/messages'

// Answers for Claude when Anthropic refuses a call
const STAND_IN = {
  endpoint: 'https://api.openai.com/v1/chat/completions',
  modelId: 'gpt-4.1',
  label: 'GPT-4.1, standing in',
}

interface ProviderConfig {
  model: AIModel
  oracle: string // Display name (Iris, Luna, etc.)
  archetype: string // The Oracle, The Muse, etc.
  apiKey: string | undefined
  endpoint: string
  modelId: string
}

// Oracle display names, archetypes, colors, and short model names - single source of truth
export const ORACLE_INFO: Record<
  AIModel,
  { name: string; archetype: string; color: string; shortModel: string }
> = {
  'gpt-4.1': { name: 'Iris', archetype: 'The Oracle', color: '#10a37f', shortModel: 'GPT-4.1' },
  'claude-sonnet-5.6': {
    name: 'Luna',
    archetype: 'The Muse',
    color: '#d97706',
    shortModel: 'Claude Sonnet',
  },
  'gemini-3.8-flash': {
    name: 'Echo',
    archetype: 'The Mirror',
    color: '#4285f4',
    shortModel: 'Gemini Flash',
  },
  'deepseek-reasoner': {
    name: 'Shade',
    archetype: 'The Deep',
    color: '#6366f1',
    shortModel: 'DeepSeek',
  },
  'grok-4-1-fast-reasoning': {
    name: 'Nova',
    archetype: 'The Wild',
    color: '#ef4444',
    shortModel: 'Grok',
  },
}

// Ordered list of AI models (derived from ORACLE_INFO)
export const AI_MODELS = Object.keys(ORACLE_INFO) as AIModel[]

const PROVIDER_CONFIGS: ProviderConfig[] = [
  {
    model: 'gpt-4.1',
    oracle: ORACLE_INFO['gpt-4.1'].name,
    archetype: ORACLE_INFO['gpt-4.1'].archetype,
    apiKey: process.env.OPENAI_API_KEY,
    endpoint: 'https://api.openai.com/v1/chat/completions',
    modelId: 'gpt-4.1',
  },
  {
    model: 'claude-sonnet-5.6',
    oracle: ORACLE_INFO['claude-sonnet-5.6'].name,
    archetype: ORACLE_INFO['claude-sonnet-5.6'].archetype,
    apiKey: process.env.ANTHROPIC_API_KEY,
    endpoint: 'https://api.anthropic.com/v1/messages',
    modelId: 'claude-sonnet-5-6',
  },
  {
    model: 'gemini-3.8-flash',
    oracle: ORACLE_INFO['gemini-3.8-flash'].name,
    archetype: ORACLE_INFO['gemini-3.8-flash'].archetype,
    apiKey: process.env.GOOGLE_API_KEY,
    endpoint:
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent',
    modelId: 'gemini-3.8-flash',
  },
  {
    model: 'deepseek-reasoner',
    oracle: ORACLE_INFO['deepseek-reasoner'].name,
    archetype: ORACLE_INFO['deepseek-reasoner'].archetype,
    apiKey: process.env.DEEPSEEK_API_KEY,
    endpoint: 'https://api.deepseek.com/chat/completions',
    modelId: 'deepseek-reasoner',
  },
  {
    model: 'grok-4-1-fast-reasoning',
    oracle: ORACLE_INFO['grok-4-1-fast-reasoning'].name,
    archetype: ORACLE_INFO['grok-4-1-fast-reasoning'].archetype,
    apiKey: process.env.XAI_API_KEY,
    endpoint: 'https://api.x.ai/v1/chat/completions',
    modelId: 'grok-4-1-fast-reasoning',
  },
]

// Synthesis model (Claude Opus 4.6)
const SYNTHESIS_MODEL_ID = 'claude-opus-4-6'

// Return type for provider call functions
interface ProviderResult {
  content: string
  tokenUsage?: TokenUsage
  standIn?: string // Set when another model answered in place of the one asked for
}

/**
 * Extract token usage from Anthropic API response.
 */
function extractAnthropicTokenUsage(data: {
  usage?: { input_tokens?: number; output_tokens?: number }
}): TokenUsage | undefined {
  if (!data.usage) return undefined
  const inputTokens = data.usage.input_tokens ?? 0
  const outputTokens = data.usage.output_tokens ?? 0
  return { inputTokens, outputTokens, totalTokens: inputTokens + outputTokens }
}

/**
 * Call OpenAI-compatible API (OpenAI, DeepSeek, xAI)
 */
async function callOpenAICompatible(
  endpoint: string,
  apiKey: string,
  modelId: string,
  prompt: string,
  signal: AbortSignal,
  maxTokens: number = CHANNELING_MAX_TOKENS,
  temperature: number = CHANNELING_TEMPERATURE
): Promise<ProviderResult> {
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: modelId,
      messages: [{ role: 'user', content: prompt }],
      max_tokens: maxTokens,
      temperature,
    }),
    signal,
  })

  if (!response.ok) {
    const error = await response.text()
    throw new Error(`API error: ${response.status} - ${error}`)
  }

  const data = await response.json()
  const tokenUsage: TokenUsage | undefined = data.usage
    ? {
        inputTokens: data.usage.prompt_tokens ?? 0,
        outputTokens: data.usage.completion_tokens ?? 0,
        totalTokens: data.usage.total_tokens ?? 0,
      }
    : undefined

  return {
    content: data.choices[0]?.message?.content || '',
    tokenUsage,
  }
}

/**
 * Call Anthropic API
 *
 * Claude 5 models reject sampling parameters and always think first, so they get
 * an effort level and room to think instead of a temperature.
 */
async function callAnthropic(
  apiKey: string,
  modelId: string,
  prompt: string,
  signal: AbortSignal,
  maxTokens: number,
  temperature: number
): Promise<ProviderResult> {
  const alwaysThinks = /^claude-(opus|sonnet|haiku)-5/.test(modelId)
  const response = await fetch(ANTHROPIC_ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': ANTHROPIC_API_VERSION,
    },
    body: JSON.stringify({
      model: modelId,
      messages: [{ role: 'user', content: prompt }],
      ...(alwaysThinks
        ? { max_tokens: maxTokens + THINKING_ROOM_TOKENS, output_config: { effort: 'low' } }
        : { max_tokens: maxTokens, temperature }),
    }),
    signal,
  })

  if (!response.ok) {
    const error = await response.text()
    throw new Error(`API error: ${response.status} - ${error}`)
  }

  const data: {
    content?: { type: string; text?: string }[]
    usage?: { input_tokens?: number; output_tokens?: number }
  } = await response.json()
  const content = (data.content ?? [])
    .filter((block) => block.type === 'text')
    .map((block) => block.text ?? '')
    .join('')
  if (!content) throw new Error('API error: empty response')

  return { content, tokenUsage: extractAnthropicTokenUsage(data) }
}

/**
 * Call Claude, and hand the prompt to GPT-4.1 if Anthropic turns it down
 * (bad key, no credit, retired model, outage). One refused key used to silence
 * Luna, the review, the safety screen and the synthesis all at once.
 */
export async function callClaude(
  modelId: string,
  prompt: string,
  signal: AbortSignal,
  maxTokens: number,
  temperature: number
): Promise<ProviderResult> {
  const anthropicKey = process.env.ANTHROPIC_API_KEY
  const standInKey = process.env.OPENAI_API_KEY

  try {
    if (!anthropicKey) throw new Error('Anthropic API key not configured')
    return await callAnthropic(anthropicKey, modelId, prompt, signal, maxTokens, temperature)
  } catch (error) {
    if (signal.aborted || !standInKey) throw error
    console.warn(
      `${modelId} unavailable, using ${STAND_IN.modelId}:`,
      error instanceof Error ? error.message.slice(0, 200) : error
    )
    const result = await callOpenAICompatible(
      STAND_IN.endpoint,
      standInKey,
      STAND_IN.modelId,
      prompt,
      signal,
      maxTokens,
      temperature
    )
    if (!result.content) throw new Error('API error: empty response')
    return {
      content: result.content,
      tokenUsage: result.tokenUsage && { ...result.tokenUsage, pricingKey: STAND_IN.modelId },
      standIn: STAND_IN.label,
    }
  }
}

/**
 * Call Google AI API
 */
async function callGoogleAI(
  endpoint: string,
  apiKey: string,
  prompt: string,
  signal: AbortSignal,
  maxTokens: number = CHANNELING_MAX_TOKENS
): Promise<ProviderResult> {
  const url = `${endpoint}?key=${apiKey}`

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        maxOutputTokens: maxTokens + THINKING_ROOM_TOKENS,
        thinkingConfig: { thinkingLevel: 'low' },
      },
    }),
    signal,
  })

  if (!response.ok) {
    const error = await response.text()
    throw new Error(`API error: ${response.status} - ${error}`)
  }

  const data = await response.json()

  // Check for truncation
  const finishReason = data.candidates?.[0]?.finishReason
  if (finishReason === 'MAX_TOKENS' || finishReason === 'LENGTH') {
    console.warn('Gemini response truncated due to token limit')
  }

  const tokenUsage: TokenUsage | undefined = data.usageMetadata
    ? {
        inputTokens: data.usageMetadata.promptTokenCount ?? 0,
        outputTokens: data.usageMetadata.candidatesTokenCount ?? 0,
        totalTokens: data.usageMetadata.totalTokenCount ?? 0,
      }
    : undefined

  return {
    content: (
      (data.candidates?.[0]?.content?.parts ?? []) as { text?: string; thought?: boolean }[]
    )
      .filter((part) => !part.thought)
      .map((part) => part.text ?? '')
      .join(''),
    tokenUsage,
  }
}

/**
 * Call a single channeling model
 */
async function callChannelingModel(config: ProviderConfig, prompt: string): Promise<ModelResponse> {
  const startTime = Date.now()

  // Luna has a stand-in, so a missing key does not silence her
  if (!config.apiKey && config.model !== 'claude-sonnet-5.6') {
    return {
      model: config.model,
      oracle: config.oracle,
      prompt,
      content: '',
      status: 'error',
      error: 'API key not configured',
    }
  }

  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), CHANNELING_TIMEOUT_MS)

  try {
    let result: ProviderResult

    if (config.model === 'claude-sonnet-5.6') {
      result = await callClaude(
        config.modelId,
        prompt,
        controller.signal,
        CHANNELING_MAX_TOKENS,
        CHANNELING_TEMPERATURE
      )
    } else if (config.model === 'gemini-3.8-flash') {
      result = await callGoogleAI(config.endpoint, config.apiKey ?? '', prompt, controller.signal)
    } else {
      result = await callOpenAICompatible(
        config.endpoint,
        config.apiKey ?? '',
        config.modelId,
        prompt,
        controller.signal
      )
    }

    return {
      model: config.model,
      oracle: config.oracle,
      prompt,
      content: result.content,
      status: 'success',
      latencyMs: Date.now() - startTime,
      tokenUsage: result.tokenUsage,
      standIn: result.standIn,
    }
  } catch (error) {
    const isTimeout = error instanceof Error && error.name === 'AbortError'
    return {
      model: config.model,
      oracle: config.oracle,
      prompt,
      content: '',
      status: isTimeout ? 'timeout' : 'error',
      error: error instanceof Error ? error.message : 'Unknown error',
      latencyMs: Date.now() - startTime,
    }
  } finally {
    clearTimeout(timeout)
  }
}

/**
 * Call all channeling models in parallel
 */
export async function callAllChannelingModels(prompt: string): Promise<ModelResponse[]> {
  const results = await Promise.all(
    PROVIDER_CONFIGS.map((config) => callChannelingModel(config, prompt))
  )
  return results
}

/**
 * Call synthesis model (Claude Opus)
 */
export async function callSynthesisModel(prompt: string): Promise<ProviderResult> {
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), SYNTHESIS_TIMEOUT_MS)

  try {
    return await callClaude(
      SYNTHESIS_MODEL_ID,
      prompt,
      controller.signal,
      SYNTHESIS_MAX_TOKENS,
      SYNTHESIS_TEMPERATURE
    )
  } finally {
    clearTimeout(timeout)
  }
}

/**
 * Get the longest successful response as fallback
 */
export function getLongestResponse(responses: ModelResponse[]): string {
  const successful = responses.filter((r) => r.status === 'success' && r.content)
  if (successful.length === 0) {
    return ROUTE_ERRORS.CHANNELS_SILENT
  }
  return successful.reduce((a, b) => (a.content.length > b.content.length ? a : b)).content
}
